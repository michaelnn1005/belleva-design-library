import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { useFadeUp } from "@/hooks/use-fade-up";
import { BOOKING_URL } from "@/lib/designs";
import { Img } from "@/components/Img";
import { IMAGES } from "@/lib/images";
import { canonicalLink, shareMeta } from "@/lib/marketing";
import { jsonLd, priceListSchema } from "@/lib/schema";
import { GOOGLE_PROFILE_URL } from "@/lib/designs";
import { REVIEW_TALLY, TOPIC_QUOTES } from "@/lib/reviews";
import {
  A_LA_CARTE,
  LASHES,
  MANICURES,
  NAIL_SYSTEMS,
  PEDICURES,
  WAXING,
  type MenuItem,
} from "@/lib/menu";

// Section photos: full width on phones/tablet, the 5/12 column on desktop.
const SECTION_PHOTO_SIZES = "(min-width: 1024px) 480px, 100vw";

const TITLE = "Nail Services & Prices · Belleva Nails, Denton TX";
const DESCRIPTION =
  "Real prices: pedicures with organic lotion, manicures, Gel-X, builder gel, dip powder, acrylic, waxing and lashes at Belleva Nails in Denton, TX.";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareMeta("services", "/services"),
    ],
    links: [canonicalLink("/services")],
    scripts: [jsonLd(priceListSchema(priceGroups()))],
  }),
  component: ServicesPage,
});

function FadeUpSection({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const { ref, visible } = useFadeUp(0.2);
  return (
    <div id={id} ref={ref} className={`fade-up ${visible ? "fade-in-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

// Each menu group links to its own page (src/lib/service-pages.ts).
const GROUP_PAGE: Record<string, { to: string; label: string }> = {
  "Gel-X": { to: "/gel-x", label: "All about Gel-X" },
  "Builder gel": { to: "/builder-gel", label: "All about builder gel" },
  "Dip powder": { to: "/dip-powder", label: "All about dip powder" },
  Acrylic: { to: "/acrylic-nails", label: "All about acrylic" },
  "Gel / Shellac": { to: "/manicure", label: "All about gel manicures" },
};

function PageLink({ to, label, dark }: { to: string; label: string; dark?: boolean }) {
  return (
    <Link
      to={to}
      className={`mt-5 inline-block border-b pb-0.5 text-[12px] uppercase tracking-[0.16em] transition-colors hover:border-gold ${
        dark ? "border-cream/40 text-cream" : "border-forest/40 text-forest"
      }`}
    >
      {label} →
    </Link>
  );
}

function MenuIndex({ items, variant }: { items: MenuItem[]; variant: "dark" | "light" }) {
  const titleColor = variant === "dark" ? "text-cream" : "text-forest";
  const priceColor = variant === "dark" ? "text-cream/70" : "text-forest/70";
  const descColor = variant === "dark" ? "text-cream/80" : "text-forest/80";
  const ruleColor = variant === "dark" ? "border-gold/40" : "border-[#E5DFD3]";

  return (
    <div>
      {items.map((item, i) => (
        <div
          key={item.number}
          className={`flex gap-4 py-6 ${i !== 0 ? `border-t ${ruleColor}` : ""}`}
        >
          <span className="w-12 flex-shrink-0 font-display text-[24px] leading-none text-gold lining-nums md:w-14 md:text-[28px]">
            {item.number}
          </span>
          <div>
            <p
              className={`font-display text-[20px] font-medium leading-[1.3] md:text-[22px] ${titleColor}`}
            >
              {item.title}{" "}
              <span
                className={`inline-block whitespace-nowrap font-body text-[14px] ${priceColor} lining-nums`}
              >
                · {item.price}
              </span>
            </p>
            <p className={`mt-1.5 text-[15px] leading-[1.6] ${descColor}`}>{item.description}</p>
            {item.note && <p className="mt-2 text-[13px] leading-[1.6] text-gold">{item.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function PriceList({
  entries,
  variant,
}: {
  entries: [string, string][];
  variant: "dark" | "light";
}) {
  const textColor = variant === "dark" ? "text-cream" : "text-forest";
  return (
    <ul className="grid grid-cols-1 gap-x-10 gap-y-2 sm:grid-cols-2">
      {entries.map(([name, price]) => (
        <li
          key={name}
          className={`flex items-baseline justify-between gap-4 text-[14px] ${textColor}`}
        >
          <span>{name}</span>
          <span className="lining-nums">{price}</span>
        </li>
      ))}
    </ul>
  );
}

/** The menu above, grouped for Google's price list (src/lib/schema.ts). */
function priceGroups() {
  const menu = (items: MenuItem[], kind: string): [string, string][] =>
    items.map((i) => [`${i.title} ${kind}`, i.price]);
  return [
    { name: "Pedicures", items: menu(PEDICURES, "pedicure") },
    { name: "Manicures", items: menu(MANICURES, "manicure") },
    ...NAIL_SYSTEMS.map((s) => ({
      name: s.name,
      items: s.rows.map(([n, p]): [string, string] => [`${s.name} ${n.toLowerCase()}`, p]),
    })),
    { name: "A la carte", items: A_LA_CARTE },
    {
      name: "Waxing",
      items: WAXING.flatMap((w) => w.entries.map(([n, p]): [string, string] => [`${n} wax`, p])),
    },
    {
      name: "Lashes",
      items: LASHES.flatMap((l) =>
        l.rows.map(([n, p]): [string, string] => [`${l.label} lashes ${n.toLowerCase()}`, p]),
      ),
    },
  ];
}

function ServicesPage() {
  const [heroPassed, setHeroPassed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero");
      const threshold = hero ? hero.offsetHeight - 20 : window.innerHeight - 20;
      setHeroPassed(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader heroPassed={heroPassed} />

      <main>
        {/* OPENING */}
        <section
          id="hero"
          className="relative h-[80vh] min-h-[520px] w-full md:h-[70vh] md:min-h-[520px]"
        >
          <Img
            image={IMAGES["services-hero-desktop"]}
            mobile={IMAGES["services-hero-mobile"]}
            alt=""
            decorative
            priority
            className="absolute inset-0 h-full w-full object-cover object-[center_top] md:object-[62%_center] lg:object-[center_right] rounded-none"
          />
          <div className="absolute inset-0 bg-forest/35" />
          <div className="relative mx-auto flex h-full max-w-[1248px] md:max-w-[1280px] lg:max-w-[1328px] items-end px-6 pb-14 md:items-center md:px-10 lg:px-16 md:pb-16">
            <FadeUpSection className="w-full md:max-w-[55%]">
              <p className="text-[12px] font-normal uppercase tracking-[0.14em] text-[#FAF8F5]/80">
                Services
              </p>
              <h1 className="mt-3 max-w-[640px] font-display text-[36px] font-medium leading-[1.1] text-[#FAF8F5] md:text-[56px]">
                The menu.
              </h1>
              <p className="mt-5 max-w-[560px] font-sans text-[16px] leading-[1.6] text-[#FAF8F5]/75">
                Real prices, real times.{" "}
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FAF8F5] underline decoration-gold-light underline-offset-4"
                >
                  Book online
                </a>{" "}
                and tell us your occasion in the Note box –
                we&apos;ll have everything ready.
              </p>
              <nav className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {[
                  ["Nail systems", "#nail-systems"],
                  ["Manicures", "#manicures"],
                  ["Pedicures", "#pedicures"],
                  ["Extras", "#extras"],
                  ["Waxing", "#waxing"],
                  ["Lashes", "#lashes"],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    className="font-sans text-[12px] uppercase tracking-[0.12em] text-[#FAF8F5]/80 no-underline transition-colors hover:text-[#FAF8F5] hover:underline underline-offset-4"
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </FadeUpSection>
          </div>
        </section>

        {/* NAIL SYSTEMS */}
        <section
          id="nail-systems"
          className="bg-cream px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28"
        >
          {/* Desktop: intro + photo stay left, price groups scroll on the right */}
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
            <FadeUpSection className="lg:sticky lg:top-[104px]">
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Nail systems</p>
              <h2 className="mt-3 font-display text-[32px] font-medium leading-[1.1] text-forest md:text-[48px]">
                The build.
              </h2>
              <Img
                image={IMAGES["services-nails"]}
                alt="Powder, brush and tools on a cream towel"
                sizes={SECTION_PHOTO_SIZES}
                className="mt-8 block aspect-[3/2] w-full object-cover mb-10 md:mb-12 lg:mb-8"
              />
              <p className="max-w-[560px] font-sans text-[17px] leading-[1.55] text-forest/75">
                Every set below is guaranteed for 14 days. Designs go in the Note when you book.
              </p>
            </FadeUpSection>
            <FadeUpSection className="mt-0 md:mt-4 lg:-mt-10">
              <div>
                {NAIL_SYSTEMS.map((group, i) => (
                  <div
                    key={group.name}
                    className={`py-10 ${i !== 0 ? "border-t border-forest/12" : ""}`}
                  >
                    <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                      {group.name}
                    </p>
                    <p className="mt-2 max-w-[560px] font-sans text-[15px] leading-[1.55] text-forest/70">
                      {group.descriptor}
                    </p>
                    <div className="mt-4">
                      {group.rows.map(([variant, price]) => (
                        <div
                          key={variant}
                          className="flex h-10 items-center justify-between font-display text-[22px] leading-none text-forest lining-nums"
                        >
                          <span>{variant}</span>
                          <span>{price}</span>
                        </div>
                      ))}
                    </div>
                    {GROUP_PAGE[group.name] && (
                      <PageLink to={GROUP_PAGE[group.name]!.to} label={GROUP_PAGE[group.name]!.label} />
                    )}
                  </div>
                ))}
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* IN THEIR WORDS: Google reviews about Gel-X, designs and how clean the salon is */}
        <section
          aria-label="What clients say"
          className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold">From our clients</p>
              <h2 className="mt-3 font-display text-[32px] font-medium leading-[1.1] text-forest md:text-[48px]">
                In their words.
              </h2>
            </FadeUpSection>
            <FadeUpSection className="mt-10 grid grid-cols-1 gap-12 md:mt-14 md:grid-cols-3 md:gap-8 lg:gap-12">
              {TOPIC_QUOTES.map((group) => (
                <div key={group.topic} className="border-t border-forest/15 pt-6">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                    {group.topic}
                  </p>
                  <div className="mt-5 flex flex-col gap-9">
                    {group.quotes.map((q) => (
                      <figure key={q.name} className="m-0">
                        <blockquote className="font-display text-[21px] italic leading-[1.4] text-forest md:text-[22px]">
                          “{q.text}”
                        </blockquote>
                        <figcaption className="mt-3 text-[11px] uppercase tracking-[0.14em] text-forest/60">
                          <span className="text-gold" aria-hidden="true">
                            ★★★★★
                          </span>{" "}
                          {q.name} · Google review
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              ))}
            </FadeUpSection>
            <FadeUpSection className="mt-12">
              <a
                href={GOOGLE_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[14px] text-forest underline decoration-gold-light decoration-1 underline-offset-4 lining-nums"
              >
                Read all {REVIEW_TALLY.total.toLocaleString("en-US")} reviews on Google{" "}
                <span className="text-gold">→</span>
              </a>
            </FadeUpSection>
          </div>
        </section>

        {/* MANICURES */}
        <section
          id="manicures"
          className="bg-forest px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
            <FadeUpSection className="lg:sticky lg:top-[104px]">
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Manicures</p>
              <h2 className="mt-3 font-display text-[32px] font-medium leading-[1.1] text-cream md:text-[48px]">
                Hands, three ways.
              </h2>
              <Img
                image={IMAGES["services-manicures"]}
                alt="Paraffin and a folded towel on a dark tray"
                sizes={SECTION_PHOTO_SIZES}
                className="mt-8 block aspect-[3/2] w-full object-cover mb-10 md:mb-12 lg:mb-0"
              />
            </FadeUpSection>
            <FadeUpSection className="mt-10 lg:mt-0">
              <MenuIndex items={MANICURES} variant="dark" />
              <PageLink to="/manicure" label="All about manicures" dark />
            </FadeUpSection>
          </div>
        </section>

        {/* PEDICURES */}
        <section
          id="pedicures"
          className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
            <FadeUpSection className="lg:sticky lg:top-[104px]">
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Pedicures</p>
              <h2 className="mt-3 font-display text-[32px] font-medium leading-[1.1] text-forest md:text-[48px]">
                Six ways to sit back.
              </h2>
              <p className="mt-4 max-w-[460px] text-[15px] leading-[1.6] text-forest/75">
                Every pedicure finishes with a massage in organic lotion. Our specialty products
                are lab-tested: scan the QR code on any bottle to read its lab report.
              </p>
              <Img
                image={IMAGES["services-pedicures"]}
                alt="Pedicure basin with water and petals at Belleva Nails in Denton"
                sizes={SECTION_PHOTO_SIZES}
                className="mt-8 block aspect-[3/2] w-full object-cover mb-10 md:mb-12 lg:mb-0"
              />
            </FadeUpSection>
            <FadeUpSection className="mt-10 lg:mt-0">
              <MenuIndex items={PEDICURES} variant="light" />
              <p className="mt-6 text-[13px] leading-[1.6] text-gold">
                For every Special or Premium, we donate $1 to United Way of Denton County.
              </p>
              <PageLink to="/pedicure" label="All about pedicures" />
            </FadeUpSection>
          </div>
        </section>

        {/* A LA CARTE */}
        <section id="extras" className="bg-cream px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold font-medium">
                A la carte
              </p>
              <h2 className="mt-3 font-display text-[32px] font-medium leading-[1.1] text-forest md:text-[48px]">
                Little extras.
              </h2>
            </FadeUpSection>
            <FadeUpSection className="mt-10">
              <ul className="grid grid-cols-1 gap-x-12 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {A_LA_CARTE.map(([name, price]) => (
                  <li
                    key={name}
                    className="flex items-baseline justify-between gap-4 border-b border-forest/10 pb-2 text-[14px] text-forest"
                  >
                    <span>{name}</span>
                    <span className="font-medium lining-nums text-gold">{price}</span>
                  </li>
                ))}
              </ul>
            </FadeUpSection>
          </div>
        </section>

        {/* WAXING */}
        <section id="waxing" className="bg-forest px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold font-medium">
                Waxing
              </p>
              <h2 className="mb-10 mt-3 font-display text-[30px] font-medium leading-[1.1] text-cream lining-nums md:text-[40px]">
                Smooth, top to toe.
              </h2>
            </FadeUpSection>
            <FadeUpSection className="mt-8">
              <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
                {WAXING.map((group) => (
                  <div key={group.label}>
                    <p className="border-b border-gold/30 pb-2 text-[12px] uppercase tracking-[0.14em] text-gold font-medium">
                      {group.label}
                    </p>
                    <div className="mt-4">
                      <PriceList entries={group.entries} variant="dark" />
                    </div>
                  </div>
                ))}
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* LASHES */}
        <section id="lashes" className="bg-cream px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Lashes</p>
              <h2 className="mb-10 mt-3 font-display text-[30px] font-medium leading-[1.1] text-forest lining-nums md:text-[40px]">
                Lashes, three ways.
              </h2>
            </FadeUpSection>
            <FadeUpSection className="mt-0">
              {/* Tablet/desktop: the three lash tiers sit side by side */}
              <div className="md:grid md:grid-cols-3 md:gap-10 lg:max-w-[960px] lg:gap-16">
                {LASHES.map((lash, i) => (
                  <div key={lash.label} className={i !== 0 ? "mt-8 md:mt-0" : ""}>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-gold/70">
                      {lash.label}
                    </p>
                    <div className="mt-3">
                      {lash.rows.map(([variant, price]) => (
                        <div
                          key={variant}
                          className="flex h-9 items-center justify-between font-sans text-[17px] leading-none text-forest lining-nums"
                        >
                          <span>{variant}</span>
                          <span>{price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* GOOD TO KNOW */}
        <section className="bg-forest px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[11px] uppercase tracking-[0.14em] text-gold lg:font-display lg:text-[48px] lg:font-medium lg:normal-case lg:leading-[1.1] lg:tracking-normal lg:text-cream">
                Good to know
              </p>
              {/* Desktop: three notes in a row, divided by hairlines */}
              <div className="mt-10 space-y-8 lg:mt-14 lg:grid lg:grid-cols-3 lg:gap-12 lg:space-y-0">
                <div className="pt-0">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-gold lg:text-[12px] lg:text-gold-light">
                    Guarantee
                  </p>
                  <p className="mt-2 font-sans text-[16px] leading-[1.6] text-cream/85 lg:mt-3 lg:text-[18px] lg:leading-[1.65] lg:text-cream/90">
                    Anything wrong within 14 days, we fix it free. Weekday repairs are the fastest.
                  </p>
                </div>
                <div className="border-t border-cream/12 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-gold lg:text-[12px] lg:text-gold-light">
                    Design
                  </p>
                  <p className="mt-2 font-sans text-[16px] leading-[1.6] text-cream/85 lg:mt-3 lg:text-[18px] lg:leading-[1.65] lg:text-cream/90">
                    Book ahead and put your design in the Note. We match you with a technician who
                    does that kind of work.
                  </p>
                </div>
                <div className="border-t border-cream/12 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-gold lg:text-[12px] lg:text-gold-light">
                    Good to know
                  </p>
                  <p className="mt-2 font-sans text-[16px] leading-[1.6] text-cream/85 lg:mt-3 lg:text-[18px] lg:leading-[1.65] lg:text-cream/90">
                    The Elegant, Special and Premium include add-ons for guests 18+ that aren't
                    recommended during pregnancy or breastfeeding. Tell your tech about any
                    allergies. Every specialty product is lab-tested: scan the QR code on the bottle
                    to read its report.
                  </p>
                </div>
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* CTA */}
        <section className="relative h-[70vh] min-h-[480px] w-full md:h-[60vh] md:min-h-[520px]">
          <Img
            image={IMAGES["services-cta"]}
            mobile={IMAGES["services-hero-mobile"]}
            alt=""
            decorative
            className="absolute inset-0 h-full w-full object-cover object-[center_top] md:object-[62%_center] lg:object-[center_right] rounded-none"
          />
          <div className="absolute inset-0 bg-forest/40 md:bg-forest/45 lg:hidden" />
          <div className="absolute inset-0 hidden bg-linear-to-r from-forest/85 via-forest/45 to-forest/0 lg:block" />
          <div className="relative mx-auto flex h-full max-w-[1248px] md:max-w-[1280px] lg:max-w-[1328px] items-end px-6 pb-14 md:items-center md:px-10 lg:px-16 md:pb-16">
            <FadeUpSection className="w-full">
              <p className="font-display text-[24px] font-normal italic leading-[1.3] text-[#FAF8F5] lg:text-[56px] lg:leading-[1.05]">
                Found yours?
              </p>
              <a
                href={BOOKING_URL}
                className="mt-6 inline-flex items-center rounded-full border border-[#FAF8F5]/70 bg-transparent px-5 py-2 text-xs text-[#FAF8F5] lg:mt-8 lg:min-h-[48px] lg:border-[#FAF8F5] lg:px-8 lg:py-3 lg:text-sm transition-all duration-300 hover:bg-[#FAF8F5] hover:text-forest"
              >
                Book an appointment
              </a>
              <p className="mt-4 text-[12px] text-[#FAF8F5]/70 lg:text-[15px] lg:text-[#FAF8F5]/85">
                Tell us your occasion in the Note box – we&apos;ll take care of it.
              </p>
            </FadeUpSection>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyBottomBar show={true} />
    </div>
  );
}
