import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { canonicalLink, shareMeta } from "@/lib/marketing";
import { useFadeUp } from "@/hooks/use-fade-up";
import { PhoneBridal, PhoneClosing } from "@/components/home/PhoneHome";
import { PhoneHero } from "@/components/home/PhoneHero";
import { LookbookHero } from "@/components/LookbookHero";
import { ServiceBento } from "@/components/home/ServiceBento";
import { PhoneRealRibbon, RealRibbon } from "@/components/home/RealRibbon";
import { RevealCta } from "@/components/home/RevealCta";
import { AskChecklist, AskHeading, TrayEvidence } from "@/components/home/Standard";
import { BridalStory } from "@/components/home/BridalStory";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { SalonTour } from "@/components/home/SalonTour";
import { ClientReviews } from "@/components/home/ClientReviews";


const TITLE = "Belleva Nails · Nail Salon in Denton, TX";
const DESCRIPTION =
  "Nail salon in Denton, TX: Gel-X, builder gel, dip powder, acrylic, pedicures with organic lotion, lashes and waxing. Book the design you love.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareMeta("home", "/"),
    ],
    links: [canonicalLink("/")],
  }),
  component: Index,
});


// Verbatim excerpts from Belleva Nails' Google reviews.
const CLIENT_QUOTES: { name: string; text: string }[] = [
  {
    name: "Madelyn",
    text: "Most places I feel rushed but here she didn’t rush. She took her time ensuring I like how my nails look EVERY step.",
  },
  {
    name: "Brooke W.",
    text: "I had a difficult design as well as color request and he acted like it was the easiest request.",
  },
  {
    name: "Maritza D.",
    text: "Customer service is amazing. They offer you drinks and make sure you’re OK. I loved how my nails turned out.",
  },
  {
    name: "Kennady O.",
    text: "Everyone is so friendly and welcoming every time I come in! They are perfectionists and that’s why I highly recommend them!",
  },
  {
    name: "Saraiyah E.",
    text: "She made sure everything was good for me on every step of the process and was very gentle on my natural nails.",
  },
  {
    name: "Angelina K.",
    text: "Copied my reference pic exactly! Took his time on application and overall wonderful. My last gel x set from here lasted almost 2 months.",
  },
  {
    name: "Cheyenne K.",
    text: "No matter what design I bring him—or even if I just give him a general idea—he always exceeds my expectations.",
  },
  {
    name: "Miranda H.",
    text: "Bright, clean salon with a really friendly staff.",
  },
];

function VisionQuote() {
  const { ref, visible } = useFadeUp();

  const lineClass =
    "transition-all duration-700 ease-out " +
    (visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0");

  // Desktop shows this quote inside RevealCta instead, lit word by word.
  return (
    <section className="bg-forest px-6 py-24 md:px-10 md:py-20 lg:hidden lg:px-16 lg:py-28">
      <div
        ref={ref}
        className="mx-auto flex max-w-[320px] flex-col items-center text-center md:max-w-[560px]"
      >
        <p
          className={`text-[11px] uppercase tracking-[2px] text-gold ${lineClass}`}
          style={{ transitionDelay: "0ms" }}
        >
          THE BELLEVA VISION
        </p>
        <blockquote
          className={`mt-8 font-display text-[26px] italic leading-[1.4] text-cream md:text-[34px] ${lineClass}`}
          style={{ transitionDelay: "200ms" }}
        >
          <span className="block">You spend your days</span>
          <span className="block">caring for everyone else.</span>
          <span className="block">Here, someone cares for you.</span>
        </blockquote>
        <p
          className={`mt-8 text-[10px] uppercase tracking-[2px] text-cream/80 ${lineClass}`}
          style={{ transitionDelay: "500ms" }}
        >
          BELLEVA · DENTON, TX
        </p>
      </div>
    </section>
  );
}


function ServicesSection() {
  const { ref, visible } = useFadeUp();

  return (
    <section
      id="services"
      ref={ref}
      className={`fade-up ${visible ? "fade-in-visible" : ""} bg-background px-6 py-20 md:px-10 md:py-20 lg:px-16 lg:py-28`}
    >
      <div className="mx-auto max-w-[1200px]">
        <p className="eyebrow">Services</p>
        <h2 className="mt-5 font-display text-[36px] leading-[1.2] text-forest md:text-[44px] lg:text-[48px]">
          What we do.
        </h2>

        {/* The services as a photo grid, the same on every screen. */}
        <ServiceBento />

        {/* A page for each service */}
        <nav
          aria-label="Service pages"
          className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-3 border-t border-forest/12 pt-6 lg:mt-10"
        >
          <span className="text-[11px] uppercase tracking-[0.14em] text-gold">More on</span>
          {SERVICE_LINKS.map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className="font-display text-[20px] text-forest underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors hover:decoration-gold lg:text-[22px]"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

const SERVICE_LINKS = [
  ["/gel-x", "Gel-X"],
  ["/builder-gel", "Builder gel"],
  ["/dip-powder", "Dip powder"],
  ["/acrylic-nails", "Acrylic"],
  ["/manicure", "Manicure"],
  ["/pedicure", "Pedicure"],
] as const;

function Index() {
  // Desktop: the Standard section's rounded top flattens as it slides up to the top of the screen.
  const standardRef = useScrollProgress<HTMLElement>(() => {
    const el = standardRef.current;
    if (!el) return;
    const k = Math.max(0, Math.min(1, el.getBoundingClientRect().top / window.innerHeight));
    const r = `${(48 * k).toFixed(1)}px`;
    el.style.borderTopLeftRadius = r;
    el.style.borderTopRightRadius = r;
  });
  const [showBar, setShowBar] = useState(false);
  const [heroPassed, setHeroPassed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero");
      const threshold = hero ? hero.offsetHeight - 20 : window.innerHeight - 20;
      // Desktop: the header stays clear over the full-screen hero. Phones and tablets: the
      // hero is taller than the screen, so the header turns solid as soon as the page moves.
      setHeroPassed(window.scrollY > (window.innerWidth < 1024 ? 24 : threshold));
      setShowBar(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToServices = () => {
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader heroPassed={heroPassed} lightHero />

      <section
        id="hero"
        className="relative w-full overflow-hidden bg-cream lg:h-screen"
      >
        {/* Phones: the lookbook folded to one screen. Tablets and desktop: the drifting lookbook. */}
        <PhoneHero onExplore={scrollToServices} />
        <LookbookHero onExplore={scrollToServices} />
      </section>

      <ServicesSection />

      <RealRibbon />
      <PhoneRealRibbon />

      {/* Desktop: this section slides up over the pinned "real" band like a curtain, its
          rounded top flattening as it reaches the top of the screen. */}
      <section
        ref={standardRef}
        className="relative bg-forest px-6 py-24 md:px-10 md:py-20 lg:z-10 lg:-mt-[35vh] lg:rounded-t-[48px] lg:px-16 lg:py-28 lg:shadow-[0_-40px_80px_-40px_rgba(13,18,15,0.45)]"
      >
        {/* Desktop: the questions left, the sterilised tray they are about right. */}
        <div className="relative z-10 mx-auto max-w-[1200px] lg:grid lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-16">
          <div>
          <p className="eyebrow">The Belleva standard</p>
          <AskHeading />
          <AskChecklist />

          <div className="mt-7">
            <p className="text-[14px] text-cream/70">
              Most salons hope you never ask.
            </p>
            <Link
              to="/standard"
              className="mt-2 inline-block text-[14px] text-cream underline decoration-gold decoration-1 underline-offset-4"
            >
              Read the whole standard{" "}
              <span className="text-gold">→</span>
            </Link>
          </div>

          <p className="mt-10 text-xs text-gold">
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=Belleva+Nails,+2200+W+University+Dr+Ste+180,+Denton,+TX+76201"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              Find Belleva Nails on Google Maps.
            </a>
          </p>
          </div>
          <div className="mt-12 md:mx-auto md:max-w-[440px] lg:mt-0 lg:max-w-none">
            <TrayEvidence />
          </div>
        </div>
      </section>

      {/* A few seconds per shot of the salon, opening on a tech painting a set. */}
      <SalonTour />

      {/* Google reviews, one at a time over a photo of the salon. */}
      <ClientReviews quotes={CLIENT_QUOTES} />

      <PhoneBridal />

      {/* Desktop: the bridal program as a step-by-step story ending in a wedding-date picker. */}
      <BridalStory />

      <VisionQuote />

      <PhoneClosing />

      <RevealCta />

      <SiteFooter />


      <StickyBottomBar show={showBar} />
    </div>
  );
}
