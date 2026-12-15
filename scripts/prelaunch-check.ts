// Pre-launch check: opens every page in a real Chrome at phone, tablet and desktop sizes and
// reports anything wrong — script errors, failed requests, broken images, sideways scrolling,
// missing image descriptions, duplicate ids, broken links and anchors, page titles/descriptions.
//
//   cd scripts && bun prelaunch-check.ts http://localhost:8080
//   cd scripts && bun prelaunch-check.ts https://….workers.dev      (before switching the domain)
//   add --quick to check only phone, tablet and desktop (about 4 minutes instead of 12)
//
// Exit code 1 if anything fails. Needs Google Chrome installed.
import { sitePages } from "./make-sitemap";

const base = (process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "http://localhost:8080").replace(/\/$/, "");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9371;
// Small phone → big monitor, including short laptop screens (768/720 tall) where full-height
// sections are most likely to cut things off. "--quick" checks only phone, tablet and desktop.
const ALL_VIEWPORTS = [
  { name: "phone 360", width: 360, height: 740, mobile: true },
  { name: "phone 390", width: 390, height: 844, mobile: true },
  { name: "phone 430", width: 430, height: 932, mobile: true },
  { name: "tablet 768", width: 768, height: 1024, mobile: true },
  { name: "tablet 820", width: 820, height: 1180, mobile: true },
  { name: "tablet landscape 1180", width: 1180, height: 820, mobile: true },
  { name: "laptop 1280", width: 1280, height: 720, mobile: false },
  { name: "laptop 1366", width: 1366, height: 768, mobile: false },
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "desktop 1920", width: 1920, height: 1080, mobile: false },
];
const QUICK = new Set(["phone 390", "tablet 820", "desktop"]);
const VIEWPORTS = process.argv.includes("--quick") ? ALL_VIEWPORTS.filter((v) => QUICK.has(v.name)) : ALL_VIEWPORTS;
// Third-party trackers that a headless browser is expected to be refused by; not site errors.
const IGNORE_REQUEST = /facebook\.com\/tr|google-analytics\.com\/g\/collect|doubleclick\.net/;

const problems: string[] = [];
const warn = (where: string, what: string) => problems.push(`${where}: ${what}`);

// ---- Chrome over the DevTools protocol ----
const proc = Bun.spawn(
  [CHROME, "--headless=new", "--hide-scrollbars", "--no-first-run", "--disable-gpu",
    `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/belleva-prelaunch-${PORT}`, "about:blank"],
  { stdout: "ignore", stderr: "ignore" },
);
let wsUrl = "";
for (let i = 0; i < 50 && !wsUrl; i++) {
  await Bun.sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
    wsUrl = list.find((t: { type: string }) => t.type === "page")?.webSocketDebuggerUrl ?? "";
  } catch {}
}
if (!wsUrl) throw new Error("Chrome did not start");
const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map<number, (v: any) => void>();
type Evt = { method: string; params: any };
let events: Evt[] = [];
ws.onmessage = (m) => {
  const d = JSON.parse(String(m.data));
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)!(d.result ?? d.error);
    pending.delete(d.id);
  } else if (d.method) events.push(d);
};
const send = (method: string, params: object = {}) =>
  new Promise<any>((r) => {
    const i = ++id;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const evalJs = async (expr: string) =>
  (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }))?.result?.value;

await send("Runtime.enable");
await send("Log.enable");
await send("Network.enable");
await send("Page.enable");

// ---- visit every page at every size ----
const PAGES = sitePages();
const idsByPage = new Map<string, Set<string>>();
const internalLinks = new Map<string, Set<string>>(); // absolute URL -> pages it appears on
const externalLinks = new Map<string, Set<string>>();

for (const vp of VIEWPORTS) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile,
  });
  for (const page of PAGES) {
    const where = `${page} [${vp.name}]`;
    events = [];
    const statuses = new Map<string, number>();
    await send("Page.navigate", { url: base + page });
    await Bun.sleep(4000);
    // scroll through so lazy images and on-scroll effects run
    const height: number = await evalJs("document.documentElement.scrollHeight");
    for (let y = 0; y < height; y += Math.round(vp.height * 0.7)) {
      await evalJs(`scrollTo(0, ${y})`);
      await Bun.sleep(220);
    }
    await Bun.sleep(1500);

    for (const e of events) {
      if (e.method === "Runtime.exceptionThrown") {
        const d = e.params.exceptionDetails;
        warn(where, `script error: ${d.exception?.description?.split("\n")[0] ?? d.text}`);
      } else if (e.method === "Runtime.consoleAPICalled" && ["error", "assert"].includes(e.params.type)) {
        const text = e.params.args.map((a: any) => a.value ?? a.description ?? "").join(" ").slice(0, 200);
        warn(where, `console error: ${text}`);
      } else if (e.method === "Log.entryAdded" && e.params.entry.level === "error") {
        const { text, url } = e.params.entry;
        if (!IGNORE_REQUEST.test(url ?? "")) warn(where, `browser error: ${text} ${url ?? ""}`.trim());
      } else if (e.method === "Network.responseReceived") {
        statuses.set(e.params.requestId, e.params.response.status);
        const { url, status } = e.params.response;
        if (status >= 400 && !IGNORE_REQUEST.test(url)) warn(where, `request ${status}: ${url}`);
      } else if (e.method === "Network.loadingFailed" && !e.params.canceled) {
        const req = events.find((x) => x.method === "Network.requestWillBeSent" && x.params.requestId === e.params.requestId);
        const url = req?.params.request.url ?? e.params.requestId;
        if (!IGNORE_REQUEST.test(url) && e.params.errorText !== "net::ERR_ABORTED")
          warn(where, `request failed (${e.params.errorText}): ${url}`);
      }
    }

    const dom = await evalJs(`(() => {
      const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
      const imgs = [...document.images];
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      const dupIds = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
      const overflow = document.documentElement.scrollWidth - innerWidth;
      const wide = overflow > 1 ? [...document.querySelectorAll("body *")].filter((el) => {
        const r = el.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && visible(el)
          && !el.closest("[class*='overflow-x-auto'],[class*='overflow-hidden'],[class*='overflow-x-hidden']");
      }).slice(0, 3).map((el) => el.tagName.toLowerCase() + "." + String(el.className).split(" ").slice(0, 3).join(".")) : [];
      // text a reader can't fully see: cut off by a box with overflow hidden, or drawn on top of other text
      const inFixed = (el) => { for (let e = el; e; e = e.parentElement) { const p = getComputedStyle(e).position;
        if (p === "fixed" || p === "sticky") return true; } return false; };
      const faded = (el) => { for (let e = el; e; e = e.parentElement) if (+getComputedStyle(e).opacity < 0.05) return true; return false; };
      const label = (el) => el.tagName.toLowerCase() + ' "' + el.textContent.trim().replace(/\\s+/g, " ").slice(0, 40) + '"';
      const texts = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !el || el.closest("script,style,noscript,[aria-hidden='true'],.sr-only,svg")) continue;
        if (!visible(el) || faded(el)) continue;
        const range = document.createRange(); range.selectNodeContents(n);
        const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
        if (rects.length) texts.push({ el, rects, fixed: inFixed(el) });
      }
      // How much of each line of text the visitor can actually see, after every box with overflow
      // hidden around it. Fully hidden text (a closed answer, a photo caption scrolled off a strip)
      // is on purpose; half-hidden text on a box that is not moving is a real cut-off.
      const clipped = [];
      for (const t of texts) {
        let boxes = t.rects.map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom }));
        // Text that moves itself (a word rising out of its mask on scroll) is mid-animation, not cut.
        const own = getComputedStyle(t.el);
        let moving = own.transform !== "none" || t.el.getAnimations().length > 0, cutBy = null;
        for (let a = t.el.parentElement; a && a !== document.body; a = a.parentElement) {
          const cs = getComputedStyle(a);
          if (cs.transform !== "none" || a.getAnimations().length) moving = true;
          // a swipeable strip lets the next card peek in on purpose
          if (/auto|scroll/.test(cs.overflowX) && a.scrollWidth > a.clientWidth + 1) moving = true;
          const hx = /hidden|clip/.test(cs.overflowX), hy = /hidden|clip/.test(cs.overflowY);
          if (!hx && !hy) continue;
          const c = a.getBoundingClientRect();
          const next = boxes.map((x) => ({ l: hx ? Math.max(x.l, c.left) : x.l, r: hx ? Math.min(x.r, c.right) : x.r,
            t: hy ? Math.max(x.t, c.top) : x.t, b: hy ? Math.min(x.b, c.bottom) : x.b }));
          if (!cutBy && next.some((x, i) => Math.abs(x.l - boxes[i].l) + Math.abs(x.r - boxes[i].r) + Math.abs(x.t - boxes[i].t) + Math.abs(x.b - boxes[i].b) > 3))
            cutBy = moving ? "moving" : a;
          boxes = next;
        }
        const seen = boxes.reduce((n, x) => n + Math.max(0, x.r - x.l) * Math.max(0, x.b - x.t), 0);
        t.hidden = seen < 4;
        if (!t.hidden && cutBy && cutBy !== "moving")
          clipped.push(label(t.el) + " in " + cutBy.tagName.toLowerCase() + "." + String(cutBy.className).split(" ").slice(0, 2).join("."));
      }
      const overlaps = [];
      for (let i = 0; i < texts.length && overlaps.length < 5; i++) for (let j = i + 1; j < texts.length; j++) {
        const A = texts[i], B = texts[j];
        if (A.fixed || B.fixed || A.hidden || B.hidden || A.el === B.el) continue;
        for (const r of A.rects) for (const q of B.rects) {
          const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
          if (w > 2 && h > 2 && w * h > 0.3 * Math.min(r.width * r.height, q.width * q.height)) { overlaps.push(label(A.el) + " × " + label(B.el)); break; }
        }
      }
      return {
        clipped: [...new Set(clipped)].slice(0, 6), overlaps: [...new Set(overlaps)],
        overflow, wide,
        broken: imgs.filter((i) => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src)).map((i) => i.currentSrc || i.src),
        noAlt: imgs.filter((i) => !i.hasAttribute("alt")).map((i) => i.currentSrc || i.src),
        dupIds,
        h1: [...document.querySelectorAll("h1")].filter(visible).length,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content ?? "",
        canonicals: document.querySelectorAll('link[rel="canonical"]').length,
        emptyLinks: [...document.querySelectorAll("a")].filter((a) => visible(a) && !(a.getAttribute("href") || "").replace("#", "")).length,
        unnamed: [...document.querySelectorAll("a,button")].filter((el) => visible(el)
          && !(el.innerText || "").trim() && !el.getAttribute("aria-label") && !el.querySelector("img[alt]:not([alt=''])")).length,
        ids,
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
      };
    })()`);

    if (dom.overflow > 1) warn(where, `page scrolls sideways by ${dom.overflow}px (${dom.wide.join(", ") || "element not found"})`);
    for (const c of dom.clipped) warn(where, `text cut off: ${c}`);
    for (const o of dom.overlaps) warn(where, `text on top of other text: ${o}`);
    for (const src of dom.broken) warn(where, `broken image: ${src}`);
    for (const src of dom.noAlt) warn(where, `image without alt text: ${src}`);
    if (dom.dupIds.length) warn(where, `duplicate ids: ${dom.dupIds.join(", ")}`);
    if (dom.h1 !== 1) warn(where, `${dom.h1} visible main headings (h1), expected 1`);
    if (dom.emptyLinks) warn(where, `${dom.emptyLinks} links that go nowhere`);
    if (dom.unnamed) warn(where, `${dom.unnamed} buttons/links with no text or label`);
    if (vp === VIEWPORTS[VIEWPORTS.length - 1]) {
      if (!dom.title || dom.title.length > 65) warn(page, `title length ${dom.title.length}: "${dom.title}"`);
      if (dom.description.length < 50 || dom.description.length > 160)
        warn(page, `description length ${dom.description.length} (aim for 50–160)`);
      if (dom.canonicals !== 1) warn(page, `${dom.canonicals} canonical tags`);
    }
    const ids = idsByPage.get(page) ?? new Set<string>();
    dom.ids.forEach((x: string) => ids.add(x));
    idsByPage.set(page, ids);
    for (const href of dom.links as string[]) {
      if (/^(tel|sms|mailto):/.test(href)) {
        if (/^(tel|sms):/.test(href) && !/^(tel|sms):\+1\d{10}$/.test(href)) warn(page, `odd phone link ${href}`);
        continue;
      }
      const external = /^https?:/.test(href) && !href.startsWith(base);
      // "#lashes" and "services" are relative to the page they sit on
      const key = external ? href : new URL(href, base + page).toString();
      const map = external ? externalLinks : internalLinks;
      const set = map.get(key) ?? new Set<string>();
      set.add(page);
      map.set(key, set);
    }
    process.stdout.write(".");
  }
}
console.log("");

// ---- links ----
for (const [href, on] of internalLinks) {
  const url = new URL(href);
  const path = url.pathname.replace(/\/$/, "") || "/";
  const res = await fetch(base + path + url.search, { redirect: "follow" });
  if (res.status !== 200) warn([...on].join(" "), `link ${href} → ${res.status}`);
  if (url.hash) {
    const target = idsByPage.get(path);
    if (target && !target.has(decodeURIComponent(url.hash.slice(1))))
      warn([...on].join(" "), `link ${href} points to a section that does not exist`);
  }
}
for (const [href, on] of externalLinks) {
  try {
    const res = await fetch(href, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" },
    });
    // social sites sometimes refuse scripts with 403/429 even though the page works for people
    const refusesScripts = [403, 429].includes(res.status) || (res.status === 400 && /facebook\.com/.test(href));
    if (res.status >= 400 && !refusesScripts) warn([...on].join(" "), `external link ${href} → ${res.status}`);
  } catch (e) {
    warn([...on].join(" "), `external link ${href} failed: ${(e as Error).message}`);
  }
}

proc.kill();
console.log(`\nChecked ${PAGES.length} pages × ${VIEWPORTS.length} sizes, ${internalLinks.size} internal and ${externalLinks.size} external links on ${base}`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of [...new Set(problems)]) console.log(`✗ ${p}`);
  process.exit(1);
}
console.log("\nNo problems found.");
process.exit(0);
