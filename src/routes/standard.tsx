import { canonicalLink, canonicalUrl } from "@/lib/marketing";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { useFadeUp } from "@/hooks/use-fade-up";
import { Img } from "@/components/Img";
import { IMAGES } from "@/lib/images";

const STD_BOOKING_URL =
  "https://bellevanail.com/booking?utm_source=web&utm_medium=site&utm_campaign=WEB26STD";

// Text + photo pairs: full width on phones, half the row on tablet, capped on desktop.
const SPLIT_SIZES = "(min-width: 1280px) 560px, (min-width: 768px) 50vw, 100vw";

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

function FadeUpSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useFadeUp(0.2);
  return (
    <div
      ref={ref}
      className={`fade-up ${visible ? "fade-in-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

function StaggerFadeUp({
  children,
  staggerMs = 80,
  className = "",
}: {
  children: React.ReactNode;
  staggerMs?: number;
  className?: string;
}) {
  const { ref, visible } = useFadeUp(0.2);
  const items = Array.isArray(children) ? children : [children];
  return (
    <div ref={ref} className={className}>
      {items.map((child, i) => (
        <div
          key={i}
          className={`transform transition-all duration-700 ease-out ${
            visible
              ? "translate-y-0 opacity-100"
              : "translate-y-3 opacity-0"
          }`}
          style={{
            transitionDelay: visible ? `${i * staggerMs}ms` : "0ms",
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}

const PROOF_SLOTS = [
  { label: "DAY 1", alt: "Gel-X set, day 1", image: IMAGES["proof-day1"] },
  { label: "DAY 7", alt: "Gel-X set, day 7", image: IMAGES["proof-day7"] },
  { label: "DAY 14", alt: "Gel-X set, day 14", image: IMAGES["proof-day14"] },
];
const PROOF_SIZES = "(min-width: 768px) 33vw, 100vw";

function ProofGallery() {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* Tablet/desktop: three in a row */}
      <div className="mt-12 hidden gap-6 md:flex lg:gap-8">
        {PROOF_SLOTS.map((slot) => (
          <div key={slot.label} className="flex-1">
            <div className="aspect-[4/5] w-full bg-cream">
              <Img
                image={slot.image}
                alt={slot.alt}
                sizes={PROOF_SIZES}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-3 text-[12px] uppercase tracking-[0.12em] text-gold">
              {slot.label}
            </p>
          </div>
        ))}
      </div>

      {/* Mobile: single image with toggles */}
      <div className="mt-8 md:hidden">
        <div className="flex items-center gap-8">
          {PROOF_SLOTS.map((slot, i) => (
            <button
              key={slot.label}
              type="button"
              onClick={() => setActive(i)}
              className={`flex h-11 items-center border-b text-[12px] uppercase tracking-[0.12em] transition-colors ${
                active === i
                  ? "border-forest text-forest"
                  : "border-transparent text-forest/45"
              }`}
            >
              {slot.label}
            </button>
          ))}
        </div>
        <div className="relative mt-6 aspect-[4/5] w-full bg-cream">
          {PROOF_SLOTS.map((slot, i) => (
            <Img
              key={slot.label}
              image={slot.image}
              alt={slot.alt}
              sizes={PROOF_SIZES}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[250ms] ${
                active === i ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
      </div>
    </>
  );
}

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
        {/* OPENING */}
        <section
          id="hero"
          className="relative h-[60vh] min-h-[440px] w-full md:h-[70vh] md:min-h-[520px]"
        >
          {/* Background image */}
          <Img
            image={IMAGES["standard-hero-salon-table"]}
            alt=""
            decorative
            priority
            className="absolute inset-0 h-full w-full object-cover object-bottom md:object-[center_72%] lg:object-bottom"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-forest/45 md:bg-forest/35" />
          {/* Content */}
          <div className="relative mx-auto flex h-full max-w-[1248px] md:max-w-[1280px] lg:max-w-[1328px] items-end px-6 pb-10 md:px-10 lg:px-16 md:pb-16">
            <FadeUpSection className="w-full md:max-w-[55%]">
              <p className="text-[12px] font-normal uppercase tracking-[0.14em] text-[#FAF8F5]/80">
                THE BELLEVA STANDARD
              </p>
              <h1 className="mt-3 max-w-[640px] font-display text-[36px] leading-[1.1] text-[#FAF8F5] md:text-[56px]">
                The bare minimum. Done properly.
              </h1>
              <p className="mt-5 max-w-[480px] font-sans text-[16px] leading-[1.6] text-[#FAF8F5]/75">
                Everything on this page should be normal. In this industry, it isn’t.
              </p>
            </FadeUpSection>
          </div>
        </section>

        {/* GUARANTEE */}
        <section className="relative bg-cream px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-0 h-[160px] select-none overflow-hidden font-display text-[160px] leading-none text-forest/6 md:-right-10 md:top-4 md:h-auto md:text-[320px]"
          >
            14
          </span>
          <div className="relative z-10 mx-auto max-w-[1200px]">
            <FadeUpSection>
              <h2 className="font-display text-[32px] leading-[1.1] text-forest md:text-[48px]">
                Fourteen days. Not seven.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.6] text-forest/80 md:text-[18px]">
                If your set chips, lifts, or breaks within 14 days, we fix it. No charge. Technical fault, obviously. Car door, most of the time – bring it in and we’ll take a look.
              </p>
              <p className="mt-5 text-[15px] italic text-gold">
                The industry standard is 7 days. Cute. Ours is 14.
              </p>

              <div className="mt-14 md:mt-16">
                <div className="relative flex items-center">
                  <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#2F4A3E]/15" aria-hidden="true" />
                  <p className="relative bg-cream pr-4 text-[12px] font-normal uppercase tracking-[0.14em] text-gold">
                    HOW TO CLAIM
                  </p>
                </div>
                <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-3 lg:gap-10">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                      Online
                    </p>
                    <p className="mt-2 text-[17px] leading-[1.6] text-forest">
                      <a
                        href={STD_BOOKING_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 decoration-forest/30"
                      >
                        Book as usual
                      </a>{" "}
                      and write “Repair” in the Note.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                      By phone
                    </p>
                    <p className="mt-2 text-[17px] leading-[1.6] text-forest">
                      Call{" "}
                      <a
                        href="tel:+19405141808"
                        className="underline underline-offset-4 decoration-forest/30"
                      >
                        (940) 514-1808
                      </a>{" "}
                      and ask for the front desk.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                      Timing
                    </p>
                    <p className="mt-2 text-[17px] leading-[1.6] text-forest">
                      Weekday repairs are the fastest. Weekends fill up.
                    </p>
                  </div>
                </div>
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* THE PROOF */}
        <section className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[12px] uppercase tracking-[0.12em] text-gold">
                THE PROOF
              </p>
              <h2 className="mt-3 max-w-[640px] font-display text-[32px] leading-[1.1] text-forest md:text-[48px]">
                One set. Two weeks. No retouching.
              </h2>
              <p className="mt-4 max-w-[520px] text-[17px] text-forest/75">
                Day 1 is what you’d expect. Day 14 is the point.
              </p>

              <ProofGallery />

              <p className="mt-5 text-[15px] text-forest/70">
                Photographed by us, on a client, with her permission.
              </p>
            </FadeUpSection>
          </div>
        </section>

        {/* YOUR APPOINTMENT */}
        <section className="bg-cream px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
            <FadeUpSection className="lg:sticky lg:top-[104px]">
              <p className="text-[12px] uppercase tracking-[0.12em] text-gold font-medium">
                YOUR APPOINTMENT
              </p>
              <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-forest md:text-[48px]">
                What an hour here looks like.
              </h2>
              <p className="mt-6 max-w-[480px] font-sans text-[16px] leading-[1.65] text-forest/75">
                Every step is planned to make your visit smooth, calm, and predictable.
              </p>
              <p className="mt-8 max-w-[480px] text-[14px] italic leading-[1.6] text-gold font-medium">
                Booked appointments get the most careful match. Walk-ins are welcome – we just have less time to plan.
              </p>
              {/* Desktop only: fills the left column beside the five steps. */}
              <div className="mt-10 hidden lg:block">
                <Img
                  image={IMAGES["faq-coffee"]}
                  alt="Vietnamese iced coffee and an appointment card at check-in"
                  sizes="480px"
                  className="aspect-[4/3] w-full rounded-[10px] object-cover"
                />
              </div>
            </FadeUpSection>

            <StaggerFadeUp staggerMs={80} className="mt-10 lg:mt-0">
              {[
                {
                  number: "01",
                  title: "Check-in",
                  description:
                    "We read your Note before you sit down. Coffee, tea, or something bubbly – drinks are on us.",
                },
                {
                  number: "02",
                  title: "Tell us",
                  description:
                    "What you want, what you don’t, anything specific. The more we know, the better this goes.",
                },
                {
                  number: "03",
                  title: "The match",
                  description:
                    "We pair you with the technician whose strengths fit your request, that’s the whole system.",
                },
                {
                  number: "04",
                  title: "Your feedback",
                  description:
                    "There's a box at the front desk for you. Say what worked and what didn't; the honest ones help us most. Every month we draw a few cards and send a small gift. It's our way of saying thank you for helping us get better.",
                },
                {
                  number: "05",
                  title: "Your next visit",
                  description:
                    "Held at the front desk, three to four weeks out, with the same technician when possible.",
                },
              ].map((step, i, arr) => (
                <div
                  key={step.number}
                  className={`flex gap-5 py-6 ${
                    i !== arr.length - 1 ? "border-b border-forest/12" : ""
                  }`}
                >
                  <span className="w-14 flex-shrink-0 font-display text-[28px] leading-none text-gold lining-nums">
                    {step.number}
                  </span>
                  <div>
                    <p className="font-body text-[18px] font-medium text-forest">
                      {step.title}
                    </p>
                    <p className="mt-1.5 text-[15px] leading-[1.65] text-forest/80">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </StaggerFadeUp>
          </div>
        </section>

        {/* THE TRAY */}
        <section className="bg-forest px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            {/* Tablet/desktop: text left, tray photo right */}
            <FadeUpSection className="md:grid md:grid-cols-2 md:items-center md:gap-10 lg:gap-20">
              <div>
              <p className="text-[12px] font-normal uppercase tracking-[0.14em] text-[#FAF8F5]/80">
                BETWEEN EVERY CLIENT
              </p>
              <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-cream md:text-[48px]">
                The tray.
              </h2>
              <div className="mt-6 space-y-4">
                <p className="text-[17px] leading-[1.7] text-cream/90 md:text-[18px]">
                  Every metal tool is washed, soaked in EPA-registered, hospital-grade disinfectant, and stored in a UV cabinet between clients.
                </p>
                <p className="text-[17px] leading-[1.7] text-cream/90 md:text-[18px]">
                  Files, buffers, and wipes are used once and thrown away.
                </p>
                <p className="text-[17px] leading-[1.7] text-cream/90 md:text-[18px]">
                  Every pedicure gets a new liner. Every time.
                </p>
              </div>
              </div>

              <div className="mt-12 aspect-[4/5] w-full rounded-none md:mt-0">
                <Img
                  image={IMAGES["standard-tray"]}
                  alt="Sterilized tools and single-use files arranged on a clean steel tray at Belleva Nails"
                  sizes={SPLIT_SIZES}
                  className="h-full w-full object-cover rounded-none"
                />
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* WHAT TOUCHES YOUR HANDS */}
        <section className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-12 md:grid md:grid-cols-2 md:items-center md:gap-10 lg:gap-20">
            <div className="max-w-[520px]">
              <FadeUpSection>
                <p className="text-[12px] uppercase tracking-[0.12em] text-gold">
                  WHAT TOUCHES YOUR HANDS
                </p>
                <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-forest md:text-[48px]">
                  What we use, and why.
                </h2>
                <div className="mt-6 space-y-4">
                  <p className="text-[17px] leading-[1.7] text-forest/80 md:text-[18px]">
                    Our pedicure products come from FarmHouse Fresh, a Texas farm skincare brand. Plant-based, made a few hours from here.
                  </p>
                  <p className="text-[17px] leading-[1.7] text-forest/80 md:text-[18px]">
                    Every CBD product we use, in a manicure or a pedicure, has a QR code on the back of the bottle. Scan it and read the lab report yourself. No need to ask, though you can.
                  </p>
                  <p className="text-[17px] leading-[1.7] text-forest/80 md:text-[18px]">
                    Everything else is chosen the same way: because we’d use it on our own hands.
                  </p>
                </div>
              </FadeUpSection>
            </div>

            <div>
              <FadeUpSection>
                <Img
                  image={IMAGES["standard-products"]}
                  alt="Fresh herbs and cotton on linen"
                  sizes={SPLIT_SIZES}
                  className="aspect-[3/2] w-full rounded-none object-cover md:aspect-[4/5] lg:aspect-[3/2]"
                />
              </FadeUpSection>
            </div>
          </div>
        </section>

        {/* THINGS YOU'RE ALLOWED TO ASK — linked from the home page as /standard#ask */}
        <section id="ask" className="scroll-mt-20 bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          {/* Desktop: heading + questions left, the answers right, aligned with the page edge. */}
          <div className="mx-auto max-w-[680px] lg:grid lg:max-w-[1200px] lg:grid-cols-2 lg:gap-x-20">
            <FadeUpSection className="lg:col-start-1">
              <p className="text-[12px] uppercase tracking-[0.12em] text-gold">
                THINGS YOU’RE ALLOWED TO ASK
              </p>
              <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-forest md:text-[48px]">
                Ask. We’d rather you did.
              </h2>
            </FadeUpSection>

            <div className="mt-10 border-y border-forest/12 lg:col-start-1">
              {[
                "Can I see the lab report?",
                "Can you open the tool pouch in front of me?",
                "Who’s doing my nails, and why them?",
                "It chipped on day 12. Is that still covered?",
              ].map((line) => (
                <p
                  key={line}
                  className="border-b border-forest/12 py-5 font-display text-[21px] leading-[1.4] italic text-forest lining-nums last:border-b-0 md:text-[26px]"
                >
                  “{line}”
                </p>
              ))}
            </div>

            <FadeUpSection className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
              <p className="mt-12 text-[18px] font-medium text-gold lg:mt-0 lg:text-[22px] lg:leading-[1.45]">
                Yes, scan the QR code on the bottle. Yes. We'll tell you. And yes.
              </p>
              <p className="mt-6 max-w-[65ch] text-[17px] leading-[1.6] text-forest/80">
                How we match: detailed art goes to a design specialist. On a tight schedule? A tech who is quick and careful. Asked for someone by name in your Note? We book them, or offer a tech with the same skills, or another day.
              </p>
            </FadeUpSection>
          </div>
        </section>
      {/* WHAT WE DON'T DO */}
      <section className="bg-cream px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
        <div className="mx-auto max-w-[1200px]">
          <FadeUpSection>
            <p className="text-[12px] uppercase tracking-[0.12em] text-gold font-medium">
              WHAT WE DON’T DO
            </p>
            <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-forest md:text-[48px]">
              A short list. On purpose.
            </h2>
          </FadeUpSection>

          <StaggerFadeUp staggerMs={60} className="mt-10 grid grid-cols-1 gap-y-7 md:grid-cols-2 md:gap-x-12 md:gap-y-10">
            {[
              "No MMA acrylic. Ever.",
              "No reused files, buffers, or liners.",
              "No rushing. Design appointments are booked with the time built in.",
              "No upsell scripts at the chair.",
              "No hidden fees. You’ll know the price before we start.",
              "No deposits.",
            ].map((line, i) => (
              <div
                key={line}
                className="flex items-start gap-4 md:gap-6 border-b border-forest/10 pb-6 md:border-b-0 md:pb-0"
              >
                <span
                  className="w-12 flex-shrink-0 font-display text-[40px] leading-none text-gold/40 lining-nums md:w-[60px] md:text-[56px]"
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="pt-1.5 text-[16px] leading-[1.5] text-forest md:pt-2 md:text-[18px]">
                  {line}
                  {line.startsWith("No hidden fees") && (
                    <>
                      {" "}
                      <Link
                        to="/services"
                        className="whitespace-nowrap underline underline-offset-4 decoration-forest/30"
                      >
                        See prices
                      </Link>
                    </>
                  )}
                </p>
              </div>
            ))}
          </StaggerFadeUp>
        </div>
      </section>

      {/* FOUNDER NOTE */}
      <section className="relative rounded-none bg-forest pb-20 pt-20 md:pb-20 md:pt-20 lg:pb-28 lg:pt-28">
        <div className="relative z-10 mx-auto max-w-[1248px] md:max-w-[1280px] lg:max-w-[1328px] px-6 md:px-10 lg:px-16">
          <FadeUpSection className="lg:mx-auto lg:max-w-[720px]">
            <p className="text-[12px] font-normal uppercase tracking-[0.14em] text-gold">
              A NOTE FROM THE FOUNDER
            </p>
            <div className="mt-6 space-y-5">
              <p className="font-display text-[19px] font-normal leading-[1.75] text-cream md:text-[20px]">
                I spent six years at the chair, then ran the floor as a manager before I ever owned a salon. I know what a rushed set feels like from both sides of the table. Belleva runs on one rule that costs us money and we keep anyway: quality over volume. We’d rather ask you to wait for the right tech than hand you to the wrong one, so we stay small on purpose, and we hire slowly.
              </p>
              <p className="font-display text-[19px] font-normal leading-[1.75] text-cream md:text-[20px]">
                To everyone who has trusted us with their hands these past two years: thank you. You’re the reason we get to keep raising the bar. And to those who came once and didn’t come back, thank you, too. You taught us things no compliment ever could.
              </p>
              <p className="font-display text-[19px] font-normal leading-[1.75] text-cream md:text-[20px]">
                We are not a perfect salon, and we won’t pretend to be one. What we can promise is simpler than that: we will show up for you with everything we have, and we will try to be a little better than we were the day before: every set, every visit, every year. That’s the whole plan.
              </p>
            </div>

            <div>
              <div
                className="h-[48px] w-[140px] bg-transparent"
                aria-hidden="true"
              />
              <div className="h-px w-[140px] bg-gold" aria-hidden="true" />
              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
                Michael Nguyen
              </p>
            </div>

            <a
              href={STD_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-16 inline-flex min-h-[48px] items-center rounded-full border border-background bg-transparent px-8 py-3 text-[14px] text-background transition-all duration-300 hover:bg-background hover:text-forest"
            >
              Book an appointment
            </a>
            <p className="mt-4 text-[15px] text-background/70">
              Write your occasion in the Note. We’ll take care of it.
            </p>
          </FadeUpSection>
        </div>

      </section>

      </main>

      <SiteFooter />
      <StickyBottomBar show={showBar} />
    </div>
  );
}
