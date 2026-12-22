import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { ReviewTally } from "@/components/ReviewTally";
import { Img } from "@/components/Img";
import { useFadeUp } from "@/hooks/use-fade-up";
import { BOOKING_URL, GOOGLE_PROFILE_URL } from "@/lib/designs";
import { canonicalLink, canonicalUrl, shareMeta } from "@/lib/marketing";
import { cropStyle } from "@/lib/nail-sets";
import { REVIEW_TALLY } from "@/lib/reviews";
import { CANONICAL_ORIGIN } from "@/lib/marketing";
import { jsonLd } from "@/lib/schema";
import { SERVICE_PAGES, type ServicePageData, type ServiceSlug } from "@/lib/service-pages";

// One layout for every service page (/pedicure, /gel-x, ...). It is the same design on
// phones, tablets and desktop: sections stack on phones and sit side by side from tablet up,
// so a visitor sees the same page whatever they hold. Content lives in src/lib/service-pages.ts.

const DIRECTIONS =
  "https://www.google.com/maps/dir/?api=1&destination=Belleva+Nails,+2200+W+University+Dr+Ste+180,+Denton,+TX+76201";

/** head() for a service route: title, description, share image, canonical and schema. */
export function serviceHead(slug: ServiceSlug) {
  const p = SERVICE_PAGES[slug];
  const path = `/${slug}`;
  return {
    meta: [
      { title: p.title },
      { name: "description", content: p.description },
      { property: "og:title", content: p.title },
      { property: "og:description", content: p.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareMeta("services", path),
    ],
    links: [canonicalLink(path)],
    scripts: [jsonLd(serviceSchema(p)), jsonLd(faqSchema(p)), jsonLd(breadcrumbSchema(p))],
  };
}

function offers(p: ServicePageData): [string, string][] {
  return p.menu.kind === "items"
    ? p.menu.items.map((i) => [i.title, i.price])
    : p.menu.rows.map(([n, price]) => [`${p.name} ${n.toLowerCase()}`, price]);
}

function serviceSchema(p: ServicePageData) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.name,
    serviceType: p.name,
    description: p.description,
    url: canonicalUrl(`/${p.slug}`),
    provider: { "@id": `${CANONICAL_ORIGIN}/#salon` },
    areaServed: { "@type": "City", name: "Denton, TX" },
    offers: offers(p).map(([name, price]) => {
      const amount = Number(price.match(/\$(\d+)/)?.[1]);
      const from = /\+|from/i.test(price.split("(")[0]!);
      return {
        "@type": "Offer",
        name,
        priceCurrency: "USD",
        ...(from
          ? { priceSpecification: { "@type": "PriceSpecification", minPrice: amount, priceCurrency: "USD" } }
          : { price: amount }),
      };
    }),
  };
}

function faqSchema(p: ServicePageData) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

function breadcrumbSchema(p: ServicePageData) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${CANONICAL_ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Services", item: canonicalUrl("/services") },
      { "@type": "ListItem", position: 3, name: p.name, item: canonicalUrl(`/${p.slug}`) },
    ],
  };
}

function Fade({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, visible } = useFadeUp(0.15);
  return (
    <div ref={ref} className={`fade-up ${visible ? "fade-in-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

const WRAP = "mx-auto max-w-[1200px]";
const PAD = "px-6 md:px-10 lg:px-16";
const EYEBROW = "text-[11px] uppercase tracking-[0.14em] text-gold";
const H2 = "mt-3 font-display text-[32px] font-medium leading-[1.1] md:text-[44px] lg:text-[48px]";

export function ServicePage({ slug }: { slug: ServiceSlug }) {
  const p = SERVICE_PAGES[slug];
  const [heroPassed, setHeroPassed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero");
      setHeroPassed(window.scrollY > (hero ? hero.offsetHeight - 80 : 400));
      // The hero is light, so the header turns solid as soon as the page moves; otherwise
      // the words of the hero would scroll under the transparent header.
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const book = `Book ${p.name.toLowerCase().startsWith("gel-x") ? "Gel-X" : p.name.toLowerCase()}`;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader heroPassed={scrolled} lightHero />

      <main>
        {/* HERO: words left and photo right from tablet up; words then photo on phones */}
        <section id="hero" className={`relative overflow-hidden bg-cream pb-14 pt-[104px] md:pb-20 md:pt-[128px] lg:pb-24 ${PAD}`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(55% 70% at 78% 50%, rgb(29 49 39 / 0.09), transparent 70%), radial-gradient(35% 45% at 15% 25%, rgb(184 149 90 / 0.13), transparent 70%)",
            }}
          />
          <div className={`relative ${WRAP} md:grid md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12 lg:gap-20`}>
            <div>
              <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.16em] text-forest/60">
                <Link to="/services" className="underline-offset-4 hover:text-forest hover:underline">
                  Services
                </Link>
                <span className="mx-2 text-gold">/</span>
                <span className="text-forest">{p.name}</span>
              </nav>
              <h1 className="mt-5 font-display text-[44px] font-normal leading-[1.02] tracking-[-0.01em] text-forest md:text-[56px] lg:text-[76px]">
                {p.heading[0]} <i className="text-gold">{p.heading[1]}</i>
                {p.heading[2]}
                <span className="sr-only"> At Belleva Nails, a nail salon in Denton, Texas.</span>
              </h1>
              <p className="mt-5 max-w-[34rem] text-[16px] leading-[1.6] text-forest/80 lg:text-[19px]">
                {p.intro}
              </p>
              <p className="mt-4 font-display text-[22px] text-forest lining-nums lg:text-[26px]">
                {p.from}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={BOOKING_URL}
                  className="hero-btn-book inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full bg-forest px-6 text-[12px] uppercase tracking-[0.12em] text-cream lg:px-8 lg:text-[13px]"
                >
                  {book}
                </a>
                <a
                  href="#prices"
                  className="hero-btn-ghost inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full border border-forest px-6 text-[12px] uppercase tracking-[0.12em] text-forest lg:px-8 lg:text-[13px]"
                >
                  See prices
                </a>
              </div>
              <ReviewTally tone="light" delay={600} className="mt-8" />
            </div>

            <div className="mt-10 md:mt-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-[#e9e3d7] shadow-[0_30px_60px_-34px_rgba(0,0,0,0.55)]">
                {"set" in p.hero ? (
                  <Img
                    image={p.hero.set.image}
                    alt={`${p.hero.set.name} nail set by Belleva Nails`}
                    sizes="(min-width: 1024px) 460px, (min-width: 768px) 40vw, 100vw"
                    priority
                    className="h-full w-full object-cover"
                    style={cropStyle(p.hero.set.crop)}
                  />
                ) : (
                  <Img
                    image={p.hero.image}
                    alt={p.hero.alt}
                    sizes="(min-width: 1024px) 460px, (min-width: 768px) 40vw, 100vw"
                    priority
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              {("set" in p.hero || p.hero.caption) && (
                <p className="mt-3 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-forest/60 lg:text-[11px]">
                  <span className="h-px w-6 bg-gold" />
                  {"set" in p.hero ? `${p.hero.set.name} · a real Belleva set` : p.hero.caption}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* PRICES */}
        <section id="prices" className={`scroll-mt-20 bg-background py-16 md:py-20 lg:py-28 ${PAD}`}>
          <div className={`${WRAP} md:grid md:grid-cols-[5fr_7fr] md:items-start md:gap-12 lg:gap-16`}>
            <Fade className="md:sticky md:top-[104px]">
              <p className={EYEBROW}>Prices &amp; times</p>
              <h2 className={`${H2} text-forest`}>The menu.</h2>
              <p className="mt-4 max-w-[26rem] text-[15px] leading-[1.6] text-forest/70">
                Real prices, no deposit. Tell us your occasion or design in the Note when you book.
              </p>
              <Link
                to="/services"
                hash={p.servicesHash}
                className="mt-5 inline-block border-b border-forest/40 pb-0.5 text-[12px] uppercase tracking-[0.16em] text-forest transition-colors hover:border-gold"
              >
                The full menu →
              </Link>
            </Fade>

            <Fade className="mt-10 md:mt-0">
              {p.menu.kind === "items" ? (
                <div>
                  {p.menu.items.map((item, i) => (
                    <div key={item.title} className={`flex gap-4 py-6 ${i ? "border-t border-forest/12" : ""}`}>
                      <span className="w-10 shrink-0 font-display text-[22px] leading-none text-gold lining-nums md:w-12 md:text-[26px]">
                        {item.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-display text-[21px] leading-[1.3] text-forest md:text-[23px]">
                          <span>{item.title}</span>
                          <span className="font-body text-[14px] text-forest/70 lining-nums">{item.price}</span>
                        </p>
                        <p className="mt-1.5 text-[15px] leading-[1.6] text-forest/75">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border-t border-forest/12">
                  {p.menu.rows.map(([variant, price]) => (
                    <div
                      key={variant}
                      className="flex items-baseline justify-between gap-4 border-b border-forest/12 py-5 font-display text-[24px] leading-none text-forest lining-nums md:text-[28px]"
                    >
                      <span>{variant}</span>
                      <span>{price}</span>
                    </div>
                  ))}
                </div>
              )}
              {p.menu.note && <p className="mt-5 text-[13px] leading-[1.6] text-gold">{p.menu.note}</p>}

              {p.extras && (
                <div className="mt-10">
                  <p className={EYEBROW}>Goes well with</p>
                  <ul className="mt-4 grid grid-cols-1 gap-x-10 gap-y-2.5 sm:grid-cols-2">
                    {p.extras.map(([name, price]) => (
                      <li
                        key={name}
                        className="flex items-baseline justify-between gap-4 border-b border-forest/10 pb-2 text-[14px] text-forest"
                      >
                        <span>{name}</span>
                        <span className="font-medium text-gold lining-nums">{price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Fade>
          </div>
        </section>

        {/* WHY HERE */}
        <section className={`bg-forest py-16 md:py-20 lg:py-28 ${PAD}`}>
          <div className={WRAP}>
            <Fade>
              <p className={`${EYEBROW} text-gold-light`}>Why Belleva</p>
              <h2 className={`${H2} text-cream`}>
                What you can <i className="text-gold-light">count on.</i>
              </h2>
            </Fade>
            <Fade className="mt-10 grid grid-cols-1 gap-x-10 md:mt-14 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-12">
              {p.points.map((pt, i) => (
                <div key={pt.title} className="border-t border-gold/40 py-6 md:pb-8">
                  <span className="text-[12px] tracking-[0.14em] text-gold-light lining-nums">0{i + 1}</span>
                  <h3 className="mt-3 font-display text-[22px] leading-[1.3] text-cream md:text-[24px]">
                    {pt.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-cream/75">{pt.text}</p>
                </div>
              ))}
            </Fade>
          </div>
        </section>

        {/* REAL SETS (or salon photos): the same sideways strip on every screen */}
        <section className="bg-cream py-16 md:py-20 lg:py-28">
          <div className={PAD}>
            <Fade className={WRAP}>
              {p.photos ? (
                <>
                  <p className={EYEBROW}>Inside the salon</p>
                  <h2 className={`${H2} text-forest`}>
                    Sit back, <i className="text-gold">stay a while.</i>
                  </h2>
                  <p className="mt-4 max-w-[30rem] text-[15px] leading-[1.6] text-forest/70">
                    Our Denton salon on University Drive, next to Dutch Bros.
                  </p>
                </>
              ) : (
                <>
                  <p className={EYEBROW}>The Belleva lookbook</p>
                  <h2 className={`${H2} text-forest`}>
                    Every set here is <i className="text-gold">real.</i>
                  </h2>
                  <p className="mt-4 max-w-[30rem] text-[15px] leading-[1.6] text-forest/70">
                    Made in our Denton salon by our own techs. Love one? Name it in the Note when you book.
                  </p>
                </>
              )}
            </Fade>
          </div>
          <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 [scrollbar-width:none] md:scroll-px-10 md:px-10 lg:mx-auto lg:max-w-[1328px] lg:scroll-px-16 lg:px-16 [&::-webkit-scrollbar]:hidden">
            {(p.photos
              ? p.photos.map((ph) => ({ key: ph.caption, image: ph.image, alt: ph.alt, caption: ph.caption, style: undefined }))
              : p.sets.map((set) => ({
                  key: set.key,
                  image: set.image,
                  alt: `${set.name} nail set by Belleva Nails`,
                  caption: set.name,
                  style: cropStyle(set.crop),
                }))
            ).map((it) => (
              <figure key={it.key} className="m-0 w-[62vw] max-w-[280px] shrink-0 snap-start md:w-[30vw]">
                <div
                  className="overflow-hidden rounded-[10px] bg-[#e9e3d7] shadow-[0_18px_34px_-24px_rgba(0,0,0,0.5)]"
                  style={{ aspectRatio: "4 / 5" }}
                >
                  <Img
                    image={it.image}
                    alt={it.alt}
                    sizes="280px"
                    className="h-full w-full object-cover"
                    {...(it.style ? { style: it.style } : {})}
                  />
                </div>
                <figcaption className="mt-2.5 text-[10px] uppercase tracking-[0.18em] text-forest/70 lg:text-[11px]">
                  {it.caption}
                </figcaption>
              </figure>
            ))}
            <div aria-hidden="true" className="w-2 shrink-0" />
          </div>
        </section>

        {/* REVIEWS */}
        <section className={`bg-background py-16 md:py-20 lg:py-28 ${PAD}`}>
          <div className={WRAP}>
            <Fade>
              <p className={EYEBROW}>From our clients</p>
              <h2 className={`${H2} text-forest`}>In their words.</h2>
            </Fade>
            <Fade className="mt-10 grid grid-cols-1 gap-10 md:mt-14 md:grid-cols-3 md:gap-8 lg:gap-12">
              {p.quotes.map((q) => (
                <figure key={q.name} className="m-0 border-t border-forest/15 pt-6">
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
            </Fade>
            <Fade className="mt-10">
              <a
                href={GOOGLE_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[14px] text-forest underline decoration-gold-light decoration-1 underline-offset-4 lining-nums"
              >
                Read all {REVIEW_TALLY.total.toLocaleString("en-US")} reviews on Google <span className="text-gold">→</span>
              </a>
            </Fade>
          </div>
        </section>

        {/* QUESTIONS */}
        <section className={`bg-cream py-16 md:py-20 lg:py-28 ${PAD}`}>
          <div className={`${WRAP} md:grid md:grid-cols-[5fr_7fr] md:gap-12 lg:gap-16`}>
            <Fade>
              <p className={EYEBROW}>Good to know</p>
              <h2 className={`${H2} text-forest`}>Questions about {p.name === "Gel-X" ? "Gel-X" : p.name.toLowerCase()}.</h2>
              <Link
                to="/faq"
                className="mt-5 inline-block border-b border-forest/40 pb-0.5 text-[12px] uppercase tracking-[0.16em] text-forest transition-colors hover:border-gold"
              >
                All questions →
              </Link>
            </Fade>
            <Fade className="mt-8 md:mt-0">
              {p.faqs.map((f) => (
                <details key={f.q} className="group border-b border-forest/12">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-[18px] [&::-webkit-details-marker]:hidden">
                    <span className="font-display text-[19px] leading-[1.3] text-forest md:text-[22px]">{f.q}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[22px] leading-none text-forest transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-[18px] text-[16px] leading-[1.65] text-forest/80">{f.a}</p>
                </details>
              ))}
            </Fade>
          </div>
        </section>

        {/* MORE SERVICES */}
        <section className={`bg-background py-16 md:py-20 ${PAD}`}>
          <div className={WRAP}>
            <p className={EYEBROW}>More at Belleva</p>
            <div className="mt-6 grid grid-cols-1 border-t border-forest/12 md:grid-cols-3">
              {p.related.map((r) => {
                const o = SERVICE_PAGES[r];
                return (
                  <Link
                    key={r}
                    to={`/${r}`}
                    className="group flex items-baseline justify-between gap-4 border-b border-forest/12 py-5 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0"
                  >
                    <span className="font-display text-[24px] text-forest transition-[translate] duration-500 group-hover:translate-x-1.5 group-hover:italic md:text-[28px]">
                      {o.name}
                    </span>
                    <span className="text-[13px] text-forest/60 lining-nums">
                      {o.from} <span className="text-gold">→</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* BOOK */}
        <section className={`bg-forest py-20 md:py-24 lg:py-28 ${PAD}`}>
          <div className={`${WRAP} md:flex md:items-end md:justify-between md:gap-12`}>
            <Fade>
              <p className="text-[11px] uppercase tracking-[0.3em] text-gold-light">Belleva Nails · Denton</p>
              <h2 className="mt-4 font-display text-[44px] font-normal leading-[1.04] text-cream md:text-[56px] lg:text-[68px]">
                Your next {p.slug === "pedicure" ? "pedicure" : "set"}
                <br />
                <i className="text-gold-light">starts here.</i>
              </h2>
              <p className="mt-5 text-[15px] leading-[1.7] text-cream/80">
                2200 W University Dr, Ste 180, Denton, TX. Next to Dutch Bros.
              </p>
            </Fade>
            <Fade className="mt-8 flex flex-col gap-3 sm:flex-row md:mt-0 md:shrink-0">
              <a
                href={BOOKING_URL}
                className="inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-full bg-cream px-8 text-[13px] uppercase tracking-[0.12em] text-forest transition-colors hover:bg-white"
              >
                {book}
              </a>
              <a
                href={DIRECTIONS}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-full border border-cream/50 px-8 text-[13px] uppercase tracking-[0.12em] text-cream transition-colors hover:border-cream hover:bg-cream/10"
              >
                Get directions
              </a>
            </Fade>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyBottomBar show={heroPassed} />
    </div>
  );
}
