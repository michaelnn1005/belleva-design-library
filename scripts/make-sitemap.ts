// Writes public/sitemap.xml: every page of the site, plus the photos on each page
// (so the nail sets can show up in Google Images).
//
// Pages come from the route files in src/routes, so a new page is never forgotten.
// Photos and dates come from the pages themselves, rendered by the running site:
//
//   cd scripts && bun make-sitemap.ts                 # uses the dev server on :8080
//   cd scripts && bun make-sitemap.ts https://bellevanail.com
//
// Run it after adding a page or changing photos, then commit public/sitemap.xml.
// check-urls.ts fails if a page is missing from the sitemap.
import { readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const SITE = "https://bellevanail.com";
const base = (process.argv[2] ?? "http://localhost:8080").replace(/\/$/, "");

/** "/" for index.tsx, "/services" for services.tsx; layout, private and dynamic routes are skipped. */
export function sitePages(): string[] {
  return readdirSync(join(ROOT, "src/routes"))
    .filter((f) => f.endsWith(".tsx") && !f.startsWith("_") && !f.includes("$") && !f.includes("["))
    .map((f) => f.replace(/\.tsx$/, "").replace(/\./g, "/"))
    .map((p) => (p === "index" ? "/" : `/${p}`))
    .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));
}

function lastChanged(page: string): string {
  const file = page === "/" ? "src/routes/index.tsx" : `src/routes${page}.tsx`;
  const out = Bun.spawnSync(["git", "log", "-1", "--format=%cs", "--", file], { cwd: ROOT });
  return out.stdout.toString().trim() || new Date().toISOString().slice(0, 10);
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Photos on a page: described ones only (empty alt = decoration), largest size, each once. */
function photos(html: string): string[] {
  const seen = new Set<string>();
  for (const tag of html.match(/<img\b[^>]*>/g) ?? []) {
    const alt = unesc(tag.match(/\balt="([^"]*)"/)?.[1] ?? "").trim();
    if (!alt || /aria-hidden="true"/.test(tag)) continue;
    const srcset = tag.match(/\bsrcSet="([^"]*)"|\bsrcset="([^"]*)"/i);
    const candidates = (srcset?.[1] ?? srcset?.[2] ?? "")
      .split(",")
      .map((c) => c.trim().split(/\s+/))
      .filter((c) => c[0])
      .map(([url, w]) => ({ url: url!, w: parseInt(w ?? "0") || 0 }));
    const best = candidates.sort((a, b) => b.w - a.w)[0]?.url ?? tag.match(/\bsrc="([^"]*)"/)?.[1];
    if (!best || !best.startsWith("/img/")) continue;
    seen.add(best);
  }
  return [...seen];
}

if (import.meta.main) {
  const pages = sitePages();
  const blocks: string[] = [];
  let imageCount = 0;
  for (const page of pages) {
    const res = await fetch(base + page);
    if (res.status !== 200) throw new Error(`${page} answered ${res.status}; is the site running at ${base}?`);
    const imgs = photos(await res.text());
    imageCount += imgs.length;
    blocks.push(
      [
        "  <url>",
        `    <loc>${SITE}${page}</loc>`,
        `    <lastmod>${lastChanged(page)}</lastmod>`,
        ...imgs.map((src) => `    <image:image><image:loc>${esc(SITE + src)}</image:loc></image:image>`),
        "  </url>",
      ].join("\n"),
    );
    console.log(`${page.padEnd(10)} ${imgs.length} photos`);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${blocks.join("\n")}
</urlset>
`;
  await Bun.write(join(ROOT, "public/sitemap.xml"), xml);
  console.log(`\npublic/sitemap.xml: ${pages.length} pages, ${imageCount} photos`);
}
