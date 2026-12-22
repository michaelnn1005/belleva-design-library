import { canonicalLink, canonicalUrl } from "@/lib/marketing";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, isValidElement, useEffect, useState } from "react";
import { jsonLd } from "@/lib/schema";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { useFadeUp } from "@/hooks/use-fade-up";
import { Img } from "@/components/Img";
import { IMAGES } from "@/lib/images";
import { SALON_TEL } from "@/lib/designs";

const FAQ_BOOKING_URL =
  "https://bellevanail.com/booking?utm_source=web&utm_medium=site&utm_campaign=WEB26FAQ";


const TITLE = "FAQ · Belleva Nails, Denton TX";
const DESCRIPTION =
  "Answers about booking, walk-ins, cancellations, bridal, gift cards, rewards, and the Belleva Standard guarantee.";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl("/faq") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [canonicalLink("/faq")],
    scripts: [jsonLd(faqSchema())],
  }),
  component: FaqPage,
});

/** Plain text of an answer (answers can hold links and line breaks). */
function nodeText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

/** Every question on the page as schema.org FAQPage, so Google can read the answers directly. */
function faqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_GROUPS.flatMap((g) =>
      g.items.map((q) => ({
        "@type": "Question",
        name: q.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: nodeText(q.answer).replace(/\s+/g, " ").trim(),
        },
      })),
    ),
  };
}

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

function HairlineLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 right-0 flex items-center">
        <div className="h-px w-full bg-forest/15" />
      </div>
      {/* a real heading for Google and screen readers, drawn exactly like the old label */}
      <h2
        className="relative inline bg-background pr-4 text-[12px] uppercase tracking-[0.14em] text-gold"
        style={{ fontFamily: "inherit", fontWeight: "inherit" }}
      >
        {children}
      </h2>
    </div>
  );
}

type FaqItem = {
  question: string;
  answer: React.ReactNode;
};

type FaqGroup = {
  eyebrow: string;
  items: FaqItem[];
};

const FAQ_GROUPS: FaqGroup[] = [
  {
    eyebrow: "BOOKING",
    items: [
      {
        question: "Do I need to book, or can I walk in?",
        answer:
          "Walk-ins are welcome. Booking is better, it gives us time to match you with the right technician and prepare for what you want.",
      },
      {
        question: "Do you take a deposit?",
        answer: "No. Not for anything.",
      },
      {
        question: "What if I need to cancel or reschedule?",
        answer:
          "Just let us know 24 hours ahead if you can. No fee either way.",
      },
      {
        question: "What should I write in the Note when I book?",
        answer:
          'Anything that helps us prepare: the occasion, a design you have in mind, a technician you\'d like, or "I\'m in a hurry." We read every Note before you arrive.',
      },
      {
        question: "Can I book for a group?",
        answer:
          "Yes, book one appointment and write the number of people in the Note. The front desk will call you the same day to arrange chairs and timing.",
      },
      {
        question: "Can I request a specific technician?",
        answer:
          "Of course. Write their name in the Note. If you don't have one yet, tell us what you're looking for and we'll match you with the technician whose strengths fit.",
      },
      {
        question: "What if the technician I want is fully booked?",
        answer:
          "The front desk will suggest someone whose strengths match: same skill, same standard. If no one fits, we'd rather move you to another day than hand you to whoever is free. Your set matters more than our schedule.",
      },
    ],
  },
  {
    eyebrow: "DESIGN",
    items: [
      {
        question: "I have a design in mind – how do I make sure you can do it?",
        answer:
          "Book ahead and describe it in the Note, or bring the photo with you. Design work is scheduled with a design technician and with the time built in, so it never gets rushed.",
      },
      {
        question: "Do you do dip powder nails?",
        answer: (
          <>
            Yes. Dip powder (SNS) sets start at $42: solid color, French, French color tips and
            ombre. No UV light, and a hard finish that holds. Prices are on the{" "}
            <Link
              to="/services"
              hash="nail-systems"
              className="text-forest underline underline-offset-4 hover:text-forest/80"
            >
              Services menu
            </Link>
            .
          </>
        ),
      },
      {
        question: "How do I keep the same technician every visit?",
        answer:
          "Rebook at the front desk before you leave. Your technician and your usual timing are held: it's the one thing walk-ins can't get.",
      },
    ],
  },
  {
    eyebrow: "THE GUARANTEE",
    items: [
      {
        question: "What does the 14-day guarantee cover?",
        answer: (
          <>
            Chips, lifts, and breaks within 14 days, we fix them at no charge.{" "}
            <a href={FAQ_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="text-forest underline underline-offset-4 hover:text-forest/80">
              Book online
            </a>{" "}
            with "Repair" in the Note, or{" "}
            <a href={SALON_TEL} className="text-forest underline underline-offset-4 hover:text-forest/80">
              call
            </a>{" "}
            and ask for the front desk. The full policy is on{" "}
            <Link
              to="/standard"
              className="text-forest underline underline-offset-4 hover:text-forest/80"
            >
              The Belleva Standard page
            </Link>
            .
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "HYGIENE & PRODUCTS",
    items: [
      {
        question: "How do you clean your tools?",
        answer:
          "Metal tools are washed, soaked in EPA-registered hospital-grade disinfectant, and stored in a UV cabinet between clients. Files, buffers and wipes are used once. Every pedicure gets a new liner.",
      },
      {
        question: "What products do you use?",
        answer:
          "FarmHouse Fresh for pedicures, a Texas farm skincare brand, and organic lotion for every massage. Our specialty products are lab-tested: every bottle carries a QR code; scan it and read the lab report yourself.",
      },
      {
        question: "Can I see the lab report?",
        answer:
          "Yes, every specialty product in the salon has a QR code. Scan it and read the lab report yourself.",
      },
    ],
  },
  {
    eyebrow: "BRIDAL",
    items: [
      {
        question: "Do you do bridal?",
        answer: (
          <>
            Yes, trial set before the wedding, wedding set a few days out, and
            your bridal party alongside you. The full program is on{" "}
            <a
              href="/bridal"
              className="text-forest underline underline-offset-4 hover:text-forest/80"
            >
              the Bridal page
            </a>
            .
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "GIFT CARDS",
    items: [
      {
        question: "Do you sell gift cards?",
        answer: "Yes, at the front desk. Gift cards are sold in the salon only, any time we're open.",
      },
    ],
  },
  {
    eyebrow: "YOUR VISIT",
    items: [
      {
        question: "Do you serve drinks?",
        answer:
          "Yes, and they're on us. Vietnamese coffee (iced or hot) is the one we're known for. There's also soft drinks, orange juice and water, plus champagne, a mimosa, or red or white wine if you're 21+. Just ask at check-in.",
      },
      {
        question: "Do you have a rewards program?",
        answer:
          "Yes. Check in on the iPad at the front desk every visit and you earn points toward rewards. Your first visit comes with a welcome offer, and if you come back within 40 days, there's a gift waiting for you.",
      },
    ],
  },
];

function AccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-forest/12">
      <button
        type="button"
        onClick={onToggle}
        className="flex min-h-[44px] w-full items-center justify-between py-[18px] text-left"
        aria-expanded={isOpen}
      >
        <span className="font-display text-[19px] leading-[1.3] text-forest lining-nums md:text-[22px]">
          {item.question}
        </span>
        <span
          className={`ml-4 shrink-0 text-[22px] leading-none text-forest transition-transform duration-[250ms] ease-in-out md:text-[24px] ${
            isOpen ? "rotate-45" : "rotate-0"
          }`}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      <div
        className={`grid transition-all duration-[250ms] ease-in-out ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-[18px] text-[16px] leading-[1.65] text-forest/80">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

function FaqGroupSection({
  group,
  openKey,
  onToggle,
  groupIndex,
}: {
  group: FaqGroup;
  openKey: string | null;
  onToggle: (key: string) => void;
  groupIndex: number;
}) {
  return (
    <section className={`px-6 md:px-10 lg:px-16 ${groupIndex === 0 ? "pt-12 md:pt-20 lg:pt-28" : group.items.length === 1 ? "lg:mt-8" : "lg:mt-14"}`}>
      <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[3fr_9fr] lg:items-start lg:gap-16">
        <FadeUpSection className={`lg:sticky lg:top-[104px] ${groupIndex === 0 ? "" : "mt-16 md:mt-20 lg:mt-0"}`}>
          <HairlineLabel>{group.eyebrow}</HairlineLabel>
        </FadeUpSection>

        <FadeUpSection className="mt-6 lg:mt-0">
          <div className="border-t border-forest/12">
            {group.items.map((item, i) => {
              const key = `${group.eyebrow}-${i}`;
              return (
                <AccordionItem
                  key={key}
                  item={item}
                  isOpen={openKey === key}
                  onToggle={() => onToggle(key)}
                />
              );
            })}
          </div>
        </FadeUpSection>
      </div>
    </section>
  );
}

function FaqPage() {
  const [openKey, setOpenKey] = useState<string | null>(null);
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

  const handleToggle = (key: string) => {
    setOpenKey((current) => (current === key ? null : key));
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader heroPassed={heroPassed} />

      <main>
        {/* Hero */}
        <section
          id="hero"
          className="relative h-[60vh] min-h-[440px] w-full md:h-[70vh] md:min-h-[520px]"
        >
          {/* Background image */}
          <Img
            image={IMAGES["faq-hero-desktop"]}
            mobile={IMAGES["faq-hero-mobile"]}
            alt=""
            decorative
            priority
            className="absolute inset-0 h-full w-full object-cover object-center md:object-[58%_center] lg:object-center rounded-none"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-forest/40" aria-hidden="true" />

          {/* Content */}
          <div className="relative mx-auto flex h-full max-w-[1248px] md:max-w-[1280px] lg:max-w-[1328px] items-end px-6 pb-10 md:px-10 lg:px-16 md:pb-16">
            <FadeUpSection className="w-full md:max-w-[55%]">
              <p className="text-[12px] uppercase tracking-[0.12em] text-[#FAF8F5]/80">
                QUESTIONS
              </p>
              <h1 className="mt-3 font-display text-[36px] leading-[1.05] text-[#FAF8F5] lining-nums md:text-[56px]">
                Asked and answered.
              </h1>
              <p className="mt-4 max-w-[520px] text-[17px] leading-[1.6] text-[#FAF8F5]/75">
                If it isn&apos;t here,{" "}
                <a
                  href={SALON_TEL}
                  className="whitespace-nowrap text-[#FAF8F5] underline decoration-gold-light underline-offset-4"
                >
                  call us
                </a>{" "}
                – a real person will pick up the phone.
              </p>
            </FadeUpSection>
          </div>
        </section>

        {/* FAQ groups */}
        {FAQ_GROUPS.map((group, i) => (
          <Fragment key={group.eyebrow}>
            <FaqGroupSection
              group={group}
              groupIndex={i}
              openKey={openKey}
              onToggle={handleToggle}
            />
            {i === 3 && (
              <section className="mt-16 px-6 md:mt-20 md:px-10 lg:px-16">
                <div className="mx-auto max-w-[1200px]">
                  <FadeUpSection>
                    {/* Desktop: same width and left edge as the question column. */}
                    <div className="aspect-[3/2] w-full overflow-hidden rounded-[10px] lg:ml-[calc((100%-4rem)*0.25+4rem)] lg:w-[calc((100%-4rem)*0.75)]">
                      <Img
                        image={IMAGES["faq-hygiene-products"]}
                        alt=""
                        decorative
                        sizes="(min-width: 1280px) 900px, 100vw"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </FadeUpSection>
                </div>
              </section>
            )}
          </Fragment>
        ))}


        {/* Closing — desktop: forest band, text left and the check-in coffee photo right. */}
        <section className="px-6 pb-[120px] pt-24 md:px-10 md:py-20 lg:mt-28 lg:bg-forest lg:px-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] text-center lg:grid lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16 lg:text-left">
            <FadeUpSection>
              <p className="font-display text-[22px] leading-[1.3] text-forest lining-nums md:text-[28px] lg:text-[44px] lg:leading-[1.15] lg:text-cream">
                Still wondering? Book and write your question in the Note.
              </p>
              <a
                href={FAQ_BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center rounded-full border border-gold px-6 py-3 text-[14px] font-medium uppercase tracking-[0.12em] text-forest transition-colors hover:bg-gold/10 lg:mt-8 lg:border-cream lg:text-cream lg:hover:bg-cream lg:hover:text-forest"
              >
                Book an appointment
              </a>
              <p className="mt-3.5 text-[15px] text-forest/70 lg:mt-5 lg:text-cream/80">
                Rebook before you leave and your technician is held for next time.
              </p>
            </FadeUpSection>
            <FadeUpSection className="hidden lg:block">
              <Img
                image={IMAGES["faq-coffee"]}
                alt="Vietnamese iced coffee served at the front desk, next to a fresh nude manicure"
                sizes="680px"
                className="aspect-[3/2] w-full rounded-[10px] object-cover"
              />
            </FadeUpSection>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyBottomBar show={heroPassed} />
    </div>
  );
}
