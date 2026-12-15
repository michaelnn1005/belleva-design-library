import { canonicalLink, canonicalUrl } from "@/lib/marketing";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { useFadeUp } from "@/hooks/use-fade-up";
import { Img } from "@/components/Img";
import { IMAGES, type OptimizedImage } from "@/lib/images";

const STD_BOOKING_URL =
  "https://bellevanail.com/booking?utm_source=web&utm_medium=site&utm_campaign=WEB26STD";

const TITLE = "The Belleva Standard · Nail Salon in Denton, TX";
const DESCRIPTION =
  "A 14-day guarantee, hospital-grade tool cleaning, single-use files and lab-tested CBD: what to expect at Belleva Nails, a nail salon in Denton, TX.";

export const Route = createFileRoute("/standard")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl("/standard") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [canonicalLink("/standard")],
  }),
  component: StandardPage,
});

const PAD = "px-6 md:px-10 lg:px-16";
const EYEBROW = "text-[12px] uppercase tracking-[0.14em]";
const H2 = "font-display text-[32px] leading-[1.1] md:text-[48px]";

function FadeUp({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, visible } = useFadeUp(0.15);
  return (
    <div ref={ref} className={`fade-up ${visible ? "fade-in-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

/* ---------- Hero numbers ---------- */

const STATS = [
  { n: "14", unit: "days", note: "Repair guarantee. The usual is 7." },
  { n: "1", unit: "use", note: "Files, buffers and wipes. Then the bin." },
  { n: "0", unit: "MMA", note: "Not in our acrylic. Ever." },
  { n: "$0", unit: "deposit", note: "Book without paying ahead." },
];

/* ---------- The promises ---------- */

type PromiseItem = {
  n: string;
  title: string;
  short: string;
  detail: React.ReactNode;
  image: OptimizedImage;
  alt: string;
};

const PROMISES: PromiseItem[] = [
  {
    n: "02",
    title: "Clean tools. Fresh files.",
    short: "Disinfected between every client. Files and liners are never reused.",
    detail:
      "Metal tools are washed, soaked in EPA-registered, hospital-grade disinfectant and kept in a UV cabinet. Files, buffers and wipes are used once and thrown away. Every pedicure gets a new liner.",
    image: IMAGES["standard-tray"],
    alt: "A sealed tool pouch with a single-use file and buffer on a steel tray",
  },
  {
    n: "03",
    title: "Products you can check.",
    short: "Every CBD bottle has a QR code. Scan it and read the lab report.",
    detail:
      "Our pedicure products come from FarmHouse Fresh, a plant-based skincare brand from a Texas farm a few hours away. Everything else is chosen the same way: we’d use it on our own hands.",
    image: IMAGES["faq-hygiene-products"],
    alt: "A dropper bottle of oil on a brass tray beside folded towels",
  },
  {
    n: "04",
    title: "The right tech for you.",
    short: "What you write in your Note decides who does your nails.",
    detail:
      "Detailed art goes to a design specialist. Short on time? A tech who is quick and careful. Asked for someone by name? We book them, offer a tech with the same skills, or find another day.",
    image: IMAGES["careers-craft"],
    alt: "A Belleva technician painting a client’s nails at the table",
  },
  {
    n: "05",
    title: "No rush. No surprises.",
    short: "You know the price before we start. No upsell at the chair.",
    detail: (
      <>
        Design appointments are booked with the time built in. No hidden fees, no deposits.{" "}
        <Link to="/services" className="whitespace-nowrap underline decoration-forest/30 underline-offset-4">
          See prices
        </Link>
      </>
    ),
    image: IMAGES["faq-coffee"],
    alt: "Iced coffee and an appointment card at the front desk",
  },
];

/** Phone: a compact row that opens for the details. Tablet and up: a card with everything shown. */
function PromiseCard({ p }: { p: PromiseItem }) {
  const [open, setOpen] = useState(false);
  const id = `promise-${p.n}`;
  return (
    <article className="flex gap-4 border-b border-forest/12 py-5 md:flex-col md:gap-0 md:border-b-0 md:bg-cream md:py-0">
      <div className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[6px] md:aspect-[16/10] md:h-auto md:w-full md:rounded-none">
        <Img
          image={p.image}
          alt={p.alt}
          sizes="(min-width: 1024px) 380px, (min-width: 768px) 45vw, 84px"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1 md:p-7 lg:p-8">
        <p className="font-display text-[15px] text-gold lining-nums md:text-[17px]">{p.n}</p>
        <h3 className="mt-0.5 font-display text-[22px] leading-[1.15] text-forest md:mt-1 md:text-[28px]">
          {p.title}
        </h3>
        <p className="mt-1.5 text-[15px] leading-[1.55] text-forest/80 md:mt-3 md:text-[16px]">{p.short}</p>
        <p
          id={id}
          className={`${open ? "block" : "hidden"} mt-3 text-[15px] leading-[1.6] text-forest/65 md:block`}
        >
          {p.detail}
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="mt-2 flex min-h-[44px] items-center gap-2 text-[13px] uppercase tracking-[0.12em] text-gold md:hidden"
        >
          {open ? "Less" : "How it works"}
          <span aria-hidden="true" className={`text-[16px] transition-transform ${open ? "rotate-45" : ""}`}>
            +
          </span>
        </button>
      </div>
    </article>
  );
}

function GuaranteeCard() {
  return (
    <article className="relative overflow-hidden bg-forest px-6 py-9 text-cream md:col-span-2 md:p-10 lg:col-span-1 lg:row-span-2 lg:flex lg:flex-col lg:p-10">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-[200px] leading-none text-cream/[0.07] lining-nums md:text-[260px] lg:hidden"
      >
        14
      </span>
      <p className="relative font-display text-[15px] text-gold-light lining-nums md:text-[17px]">01</p>
      <h3 className="relative mt-1 font-display text-[30px] leading-[1.1] md:text-[38px]">
        Fourteen days.
        <br />
        Not seven.
      </h3>
      <p className="relative mt-4 max-w-[440px] text-[16px] leading-[1.6] text-cream/85">
        If your set chips, lifts or breaks within 14 days, we fix it. No charge. Car door? Bring it in
        anyway and we’ll take a look.
      </p>
      {/* Desktop: the card spans two rows, so the number itself fills the middle. */}
      <p
        aria-hidden="true"
        className="hidden flex-1 items-center py-6 font-display leading-none text-gold-light lining-nums lg:flex"
      >
        <span className="flex items-end gap-3">
          <span className="text-[220px] leading-[0.8]">14</span>
          <span className="pb-2 font-sans text-[13px] uppercase tracking-[0.14em] text-cream/60">days</span>
        </span>
      </p>
      <div className="relative mt-8 border-t border-cream/15 pt-6 lg:mt-0">
        <p className="text-[11px] uppercase tracking-[0.14em] text-gold-light">How to claim</p>
        <ul className="mt-4 space-y-3 text-[15px] leading-[1.55] text-cream/90">
          <li>
            <a
              href={STD_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-cream/40 underline-offset-4"
            >
              Book as usual
            </a>{" "}
            and write “Repair” in the Note.
          </li>
          <li>
            Or call{" "}
            <a href="tel:+19405141808" className="whitespace-nowrap underline decoration-cream/40 underline-offset-4">
              (940) 514-1808
            </a>
            .
          </li>
          <li className="text-cream/65">Weekdays are the fastest. Weekends fill up.</li>
        </ul>
      </div>
    </article>
  );
}

/* ---------- Proof ---------- */

const PROOF = [
  { label: "Day 1", alt: "Gel-X set on day 1", image: IMAGES["proof-day1"] },
  { label: "Day 7", alt: "The same Gel-X set on day 7", image: IMAGES["proof-day7"] },
  { label: "Day 14", alt: "The same Gel-X set on day 14", image: IMAGES["proof-day14"] },
];

/* ---------- Ask ---------- */

const ASKS = [
  { q: "Can I see the lab report?", a: "Yes. Scan the QR code on the bottle." },
  { q: "Can you open the tool pouch in front of me?", a: "Yes. Every time you ask." },
  { q: "Who’s doing my nails, and why them?", a: "We’ll tell you, and why we chose them." },
  { q: "It chipped on day 12. Is that still covered?", a: "Yes. Fourteen days means fourteen." },
];

/* ---------- Visit ---------- */

const STEPS = [
  { n: "01", title: "Check-in", text: "We’ve read your Note before you sit down. Coffee, tea or something bubbly is on us." },
  { n: "02", title: "Tell us", text: "What you want, what you don’t. The more we know, the better it goes." },
  { n: "03", title: "The match", text: "Your tech is the one whose strengths fit your request." },
  { n: "04", title: "Your say", text: "Drop a card in the box at the desk. Each month we draw a few and send a small gift." },
  { n: "05", title: "Next visit", text: "Held at the desk three to four weeks out, with the same tech when possible." },
];

function StandardPage() {
  const [showBar, setShowBar] = useState(false);
  const [heroPassed, setHeroPassed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero");
      const threshold = hero ? hero.offsetHeight - 20 : window.innerHeight - 20;
      setHeroPassed(window.scrollY > threshold);
      setShowBar(window.scrollY > 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader heroPassed={heroPassed} />

      <main>
        {/* HERO: a real photo of the pedicure row, the promise in one line, four numbers */}
        <section id="hero" className="relative overflow-hidden bg-forest text-cream">
          <div className="relative h-[52vh] min-h-[380px] md:h-[58vh] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:min-h-0 lg:w-[46%]">
            <Img
              image={IMAGES["salon-pedicure-row"]}
              alt="Clean pedicure chairs in a row at Belleva Nails in Denton"
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="absolute inset-0 h-full w-full object-cover object-[center_60%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-forest/40 lg:bg-gradient-to-r lg:from-forest lg:via-forest/10 lg:to-transparent" />
            {/* Keeps the white menu readable over the bright salon photo. */}
            <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-forest/85 via-forest/45 to-transparent" />
          </div>

          <div className={`relative mx-auto max-w-[1200px] ${PAD} -mt-28 pb-12 md:-mt-36 md:pb-16 lg:mt-0 lg:flex lg:min-h-[720px] lg:items-center lg:py-0`}>
            <FadeUp className="lg:w-[52%] lg:pb-16 lg:pt-32">
              <p className={`${EYEBROW} text-cream/75`}>The Belleva Standard</p>
              <h1 className="mt-3 font-display text-[40px] leading-[1.05] md:text-[60px]">
                The bare minimum.
                <br />
                <em className="text-gold-light">Done properly.</em>
              </h1>
              <p className="mt-5 max-w-[440px] text-[16px] leading-[1.6] text-cream/80 md:text-[17px]">
                Everything on this page should be normal in a nail salon. It usually isn’t. Here is what
                you can hold us to.
              </p>

              <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-cream/15 pt-7 md:grid-cols-4 md:gap-x-8">
                {STATS.map((s) => (
                  <div key={s.unit}>
                    <dt className="flex items-baseline gap-1.5">
                      <span className="font-display text-[44px] leading-none text-cream lining-nums md:text-[52px]">
                        {s.n}
                      </span>
                      <span className="text-[12px] uppercase tracking-[0.12em] text-gold-light">{s.unit}</span>
                    </dt>
                    <dd className="mt-2 text-[13px] leading-[1.45] text-cream/70">{s.note}</dd>
                  </div>
                ))}
              </dl>
            </FadeUp>
          </div>
        </section>

        {/* THE PROMISES: the guarantee as the big card, four more beside it */}
        <section className={`bg-background ${PAD} py-16 md:py-20 lg:py-28`}>
          <div className="mx-auto max-w-[1200px]">
            <FadeUp>
              <p className={`${EYEBROW} text-gold`}>The promises</p>
              <h2 className={`mt-3 ${H2} text-forest`}>Five things, every chair, every time.</h2>
              <p className="mt-4 max-w-[520px] text-[16px] leading-[1.6] text-forest/75 md:text-[17px]">
                If we miss one, tell us. We’d rather know.
              </p>
            </FadeUp>

            <FadeUp className="mt-10 grid grid-cols-1 md:mt-14 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
              <GuaranteeCard />
              <div className="mt-4 md:contents">
                {PROMISES.map((p) => (
                  <PromiseCard key={p.n} p={p} />
                ))}
              </div>
            </FadeUp>
          </div>
        </section>

        {/* THE PROOF: the same set on day 1, 7 and 14 */}
        <section className={`bg-cream py-16 md:py-20 lg:py-28`}>
          <div className={`mx-auto max-w-[1200px] ${PAD}`}>
            <FadeUp className="md:flex md:items-end md:justify-between md:gap-10">
              <div>
                <p className={`${EYEBROW} text-gold`}>The proof</p>
                <h2 className={`mt-3 max-w-[620px] ${H2} text-forest`}>One set. Two weeks. No retouching.</h2>
              </div>
              <p className="mt-4 max-w-[340px] text-[15px] leading-[1.6] text-forest/70 md:mt-0 md:text-right">
                Photographed by us, on a client, with her permission.
              </p>
            </FadeUp>
          </div>

          <div className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 [scrollbar-width:none] md:mx-auto md:grid md:max-w-[1200px] md:grid-cols-3 md:gap-6 md:overflow-visible md:px-10 lg:gap-8 lg:px-16 [&::-webkit-scrollbar]:hidden">
            {PROOF.map((p) => (
              <figure key={p.label} className="w-[72%] shrink-0 snap-start md:w-auto">
                <div className="aspect-[4/5] overflow-hidden bg-background">
                  <Img
                    image={p.image}
                    alt={p.alt}
                    sizes="(min-width: 768px) 33vw, 72vw"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 flex items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-gold">
                  <span className="h-px w-6 bg-gold/60" aria-hidden="true" />
                  {p.label}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className={`mt-4 ${PAD} text-[13px] text-forest/55 md:hidden`}>Swipe to day 14 →</p>
        </section>

        {/* THINGS YOU'RE ALLOWED TO ASK — linked from the home page as /standard#ask */}
        <section id="ask" className={`scroll-mt-20 bg-background ${PAD} py-16 md:py-20 lg:py-28`}>
          <div className="mx-auto max-w-[1200px]">
            <FadeUp>
              <p className={`${EYEBROW} text-gold`}>Things you’re allowed to ask</p>
              <h2 className={`mt-3 ${H2} text-forest`}>Ask. We’d rather you did.</h2>
            </FadeUp>

            <FadeUp className="mt-10 grid grid-cols-1 border-t border-forest/12 md:mt-12 md:grid-cols-2 md:gap-x-16">
              {ASKS.map((item) => (
                <div key={item.q} className="border-b border-forest/12 py-6 md:py-8">
                  <p className="font-display text-[22px] italic leading-[1.3] text-forest md:text-[27px]">
                    “{item.q}”
                  </p>
                  <p className="mt-2 text-[15px] font-medium text-gold md:text-[16px]">{item.a}</p>
                </div>
              ))}
            </FadeUp>
          </div>
        </section>

        {/* YOUR APPOINTMENT: five steps in a row */}
        <section className={`bg-cream ${PAD} py-16 md:py-20 lg:py-28`}>
          <div className="mx-auto max-w-[1200px]">
            <FadeUp className="lg:flex lg:items-end lg:justify-between lg:gap-10">
              <div>
                <p className={`${EYEBROW} text-gold`}>Your appointment</p>
                <h2 className={`mt-3 ${H2} text-forest`}>An hour here, step by step.</h2>
              </div>
              <p className="mt-4 max-w-[380px] text-[14px] italic leading-[1.6] text-gold lg:mt-0 lg:text-right">
                Booked visits get the most careful match. Walk-ins are welcome; we just have less time to plan.
              </p>
            </FadeUp>

            <FadeUp className="mt-10 md:mt-14">
              <ol className="grid grid-cols-1 md:grid-cols-5 md:gap-6 lg:gap-8">
                {STEPS.map((s) => (
                  <li
                    key={s.n}
                    className="flex gap-5 border-t border-forest/15 py-5 md:block md:border-forest/25 md:py-0 md:pt-6"
                  >
                    <span className="w-9 shrink-0 font-display text-[24px] leading-none text-gold lining-nums md:block md:text-[34px]">
                      {s.n}
                    </span>
                    <div>
                      <p className="text-[17px] font-medium text-forest md:mt-4">{s.title}</p>
                      <p className="mt-1.5 text-[15px] leading-[1.6] text-forest/75">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </FadeUp>
          </div>
        </section>

        {/* FOUNDER NOTE + BOOK */}
        <section className={`bg-forest ${PAD} py-20 lg:py-28`}>
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[6fr_5fr] lg:gap-20">
            <FadeUp>
              <p className={`${EYEBROW} text-gold-light`}>A note from the founder</p>
              <blockquote className="mt-6 font-display text-[32px] italic leading-[1.2] text-cream md:text-[44px]">
                “Quality over volume. It costs us money, and we keep it anyway.”
              </blockquote>
            </FadeUp>

            <FadeUp className="mt-10 lg:mt-12">
              <div className="space-y-5 text-[16px] leading-[1.7] text-cream/85 md:text-[17px]">
                <p>
                  I spent six years at the chair, then ran the floor as a manager before I owned a salon. I
                  know what a rushed set feels like from both sides of the table. So we stay small on
                  purpose, hire slowly, and would rather you wait for the right tech than get the wrong one.
                </p>
                <p>
                  We’re not a perfect salon. What we promise is simpler: we show up with everything we have,
                  and try to be a little better than the day before. To everyone who has trusted us with
                  their hands: thank you.
                </p>
              </div>
              <div className="mt-8 h-px w-[140px] bg-gold-light/70" aria-hidden="true" />
              <p className="mt-3 text-[12px] uppercase tracking-[0.14em] text-gold-light">
                Michael Nguyen · Founder
              </p>

              <a
                href={STD_BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-12 inline-flex min-h-[48px] items-center rounded-full bg-cream px-8 py-3 text-[14px] uppercase tracking-[0.12em] text-forest transition-colors duration-300 hover:bg-background"
              >
                Book an appointment
              </a>
              <p className="mt-4 text-[15px] text-cream/65">Write your occasion in the Note. We’ll take care of it.</p>
            </FadeUp>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyBottomBar show={showBar} />
    </div>
  );
}
