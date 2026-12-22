import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { submitBridalLead } from "@/lib/bridal.functions";
import { isTextablePhone, todayInDenton } from "@/lib/bridal-checks";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBottomBar } from "@/components/StickyBottomBar";
import { useFadeUp } from "@/hooks/use-fade-up";
import { Img } from "@/components/Img";
import { IMAGES } from "@/lib/images";
import { canonicalLink, shareMeta, track } from "@/lib/marketing";
import { SALON_SMS, SALON_TEL } from "@/lib/designs";

const TITLE = "Bridal Nails in Denton, TX · Belleva Nails";
const DESCRIPTION =
  "Wedding nails in Denton, Texas: a trial, a wedding-day set, bridal party chairs side by side, and a guarantee through your big day.";

export const Route = createFileRoute("/bridal")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareMeta("bridal", "/bridal"),
    ],
    links: [canonicalLink("/bridal")],
  }),
  component: BridalPage,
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
    <div ref={ref} className={`fade-up ${visible ? "fade-in-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

function StaggerFadeUp({
  children,
  staggerMs = 80,
  className = "",
  itemClassNames = [],
}: {
  children: React.ReactNode;
  staggerMs?: number;
  className?: string;
  /** Per-child classes on the animated wrapper, e.g. for grid placement. */
  itemClassNames?: string[];
}) {
  const { ref, visible } = useFadeUp(0.2);
  const items = Array.isArray(children) ? children : [children];
  return (
    <div ref={ref} className={className}>
      {items.map((child, i) => (
        <div
          key={i}
          className={`transform transition-all duration-700 ease-out ${
            visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          } ${itemClassNames[i] ?? ""}`}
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

function HairlineLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 right-0 flex items-center">
        <div className="h-px w-full bg-forest/15" />
      </div>
      <span className="relative bg-background pr-4 text-[12px] uppercase tracking-[0.14em] text-gold">
        {children}
      </span>
    </div>
  );
}

type BridalFaqItem = {
  question: string;
  answer: React.ReactNode;
};

function BridalAccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: BridalFaqItem;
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
          <p className="pb-[18px] text-[16px] leading-[1.65] text-forest/80">{item.answer}</p>
        </div>
      </div>
    </div>
  );
}

const CONSENT_TEXT =
  "Yes, text me about my bridal appointments at Belleva Nails. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help.";

function BridalJoinForm() {
  const submitLead = useServerFn(submitBridalLead);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  // Coming from the home page's "Save my date": fill in the wedding date they picked.
  const dateInput = useRef<HTMLInputElement>(null);
  // Set in the browser, so a cached page never carries an old "today".
  const [today, setToday] = useState<string>();
  useEffect(() => {
    setToday(todayInDenton());
    const d = new URLSearchParams(window.location.search).get("date");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && dateInput.current) dateInput.current.value = d;
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const partyRaw = String(fd.get("partySize") ?? "").trim();
    if (!consent) {
      setError("Please check the box so we can text you about your appointments.");
      return;
    }
    if (!isTextablePhone(String(fd.get("phone") ?? ""))) {
      setError("Please enter a phone number we can text, with the area code.");
      return;
    }
    // Some phones let you pick a date before the input's minimum, so check here too.
    const now = todayInDenton();
    if (String(fd.get("weddingDate") ?? "") < now) {
      setError("That wedding date has already passed. Please check the date.");
      return;
    }
    const visit = String(fd.get("visitDate") ?? "");
    if (visit && visit < now) {
      setError("The day you'd like to come in has already passed. Please check the date.");
      return;
    }
    setStatus("submitting");
    setError(null);
    const result = await submitLead({
      data: {
        firstName: String(fd.get("firstName") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        weddingDate: String(fd.get("weddingDate") ?? ""),
        visitDate: String(fd.get("visitDate") ?? "") || null,
        dressColor: String(fd.get("dressColor") ?? "").trim() || null,
        designIdea: String(fd.get("designIdea") ?? "").trim() || null,
        partySize: partyRaw ? Number(partyRaw) : null,
        note: String(fd.get("note") ?? "") || null,
        smsConsent: true,
      },
    }).catch(() => ({
      ok: false as const,
      error: "Something went wrong sending your sign-up. Please call us instead.",
    }));
    if (result.ok) {
      track("bridal_lead", { form: "bridal" });
      setStatus("success");
      form.reset();
    } else {
      setStatus("idle");
      setError(result.error);
    }
  }

  const inputClass =
    "w-full rounded-none border border-forest/25 bg-transparent px-4 py-3 text-[16px] text-forest outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-gold";

  if (status === "success") {
    return (
      <div className="mt-8 border-t border-forest/12 pt-8">
        <p className="font-display text-[24px] leading-[1.3] text-forest md:text-[28px]">
          Thank you – your day is in good hands.
        </p>
        <p className="mt-3 text-[15px] leading-[1.6] text-muted-foreground">
          We&apos;ll match you with the nail artist whose work fits your look and text you shortly
          to confirm your trial. If anything changes, just reply to that text.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8" noValidate={false}>
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="bridal-first-name"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            First name *
          </label>
          <input
            id="bridal-first-name"
            name="firstName"
            type="text"
            required
            maxLength={100}
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="bridal-phone"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            Phone *
          </label>
          <input
            id="bridal-phone"
            name="phone"
            type="tel"
            required
            maxLength={40}
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="bridal-date"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            Wedding date *
          </label>
          <input
            ref={dateInput}
            id="bridal-date"
            name="weddingDate"
            type="date"
            min={today}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="bridal-visit"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            When would you like to come in?
          </label>
          <input
            id="bridal-visit"
            name="visitDate"
            type="date"
            min={today}
            className={inputClass}
          />
          <p className="mt-1.5 text-[12px] leading-[1.5] text-muted-foreground">
            For your trial – ideally 2 to 4 weeks before the wedding.
          </p>
        </div>
        <div>
          <label
            htmlFor="bridal-dress"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            Dress colour
          </label>
          <input
            id="bridal-dress"
            name="dressColor"
            type="text"
            maxLength={100}
            placeholder="Ivory, champagne, blush…"
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="bridal-party"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            Party size
          </label>
          <input
            id="bridal-party"
            name="partySize"
            type="number"
            min={1}
            max={50}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label
            htmlFor="bridal-look"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            The look you have in mind
          </label>
          <textarea
            id="bridal-look"
            name="designIdea"
            rows={3}
            maxLength={2000}
            placeholder="Describe your dream set – shape, length, colours, details – or paste a Pinterest or Instagram link."
            className={`${inputClass} resize-none`}
          />
        </div>
        <div className="md:col-span-2">
          <label
            htmlFor="bridal-note"
            className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-gold"
          >
            Anything else
          </label>
          <textarea
            id="bridal-note"
            name="note"
            rows={2}
            maxLength={2000}
            placeholder="Bridesmaids coming too, timing, anything we should know."
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      <label htmlFor="bridal-consent" className="mt-6 flex cursor-pointer items-start gap-3">
        <input
          id="bridal-consent"
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-[3px] h-4 w-4 shrink-0 accent-[#2F4A3E]"
          required
        />
        <span className="text-[13px] leading-[1.6] text-forest/80">
          {CONSENT_TEXT}{" "}
          <a href="/privacy#sms" target="_blank" className="underline decoration-gold underline-offset-4">
            SMS Terms &amp; Privacy
          </a>
        </span>
      </label>

      {error && (
        <p className="mt-4 text-[14px] leading-[1.5] text-[#8A4B3A]" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-8 inline-flex min-h-[48px] items-center rounded-full border border-gold px-8 py-3 text-sm text-forest transition-colors hover:bg-forest hover:text-cream disabled:cursor-wait disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send my bridal request"}
      </button>
    </form>
  );
}

function BridalPage() {
  const [showBar, setShowBar] = useState(false);
  const [heroPassed, setHeroPassed] = useState(false);
  const [openFaqKey, setOpenFaqKey] = useState<string | null>(null);

  const toggleFaq = (key: string) => {
    setOpenFaqKey((current) => (current === key ? null : key));
  };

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
        {/* HERO */}
        <section
          id="hero"
          className="relative h-[60vh] min-h-[440px] w-full md:h-[70vh] md:min-h-[520px]"
        >
          <Img
            image={IMAGES["bridal-hero-atmosphere"]}
            alt="Bridal nail set in soft neutral tones at Belleva Nails"
            priority
            className="absolute inset-0 h-full w-full object-cover object-[50%_25%] md:object-[58%_20%] lg:object-[50%_20%] rounded-none"
          />
          <div className="absolute inset-0 bg-forest/45 md:bg-forest/35" />

          <div className="relative mx-auto flex h-full max-w-[1248px] md:max-w-[1280px] lg:max-w-[1328px] items-end px-6 pb-10 md:px-10 lg:px-16 md:pb-16">
            <FadeUpSection className="w-full md:max-w-[55%]">
              <p className="text-[12px] font-normal uppercase tracking-[0.14em] text-[#FAF8F5]/80">
                BELLEVA BRIDAL
              </p>
              <h1 className="mt-3 max-w-[640px] font-display lining-nums text-[36px] leading-[1.1] text-[#FAF8F5] md:text-[56px]">
                Your hands are in every photo.
              </h1>
              <p className="mt-4 max-w-[480px] font-sans text-[16px] leading-[1.6] text-[#FAF8F5]/75">
                We treat them that way.
              </p>
              <Link
                to="/bridal"
                hash="join"
                className="mt-8 inline-flex min-h-[48px] items-center rounded-full border border-[#FAF8F5] px-8 py-3 text-sm text-[#FAF8F5] transition-colors hover:bg-[#FAF8F5] hover:text-forest"
              >
                Plan my bridal nails
              </Link>
            </FadeUpSection>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[12px] font-normal uppercase tracking-[0.12em] text-gold">
                HOW IT WORKS
              </p>
              <h2 className="mt-3 font-display lining-nums text-[32px] leading-[1.1] text-forest md:text-[48px]">
                Decided weeks ago. Perfect on the day.
              </h2>
            </FadeUpSection>

            {/* Tablet: the three steps stack on the left, trial photo on the right.
                Desktop: the photo column also holds the silk still (staggered), and a
                trailing 1fr row soaks up its height so the steps stay packed together. */}
            <StaggerFadeUp
              staggerMs={80}
              className="mt-12 flex flex-col gap-8 md:grid md:grid-cols-2 md:items-start md:gap-x-10 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-20 lg:gap-y-10"
              itemClassNames={[
                "md:col-start-1",
                "md:col-start-2 md:row-span-3 md:row-start-1 lg:row-span-4",
                "md:col-start-1",
                "md:col-start-1",
              ]}
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                  01 · TELL US ABOUT YOUR DAY
                </p>
                <p className="mt-2 text-[17px] leading-[1.65] text-forest">
                  Fill in the short form below: your wedding date, when you&apos;d like to come in,
                  your dress colour and the look you love. Rather text? Message us at{" "}
                  <a
                    href="sms:+19405141808"
                    className="whitespace-nowrap underline decoration-gold decoration-1 underline-offset-4"
                  >
                    (940) 514-1808
                  </a>
                  .
                </p>
                <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-gold">
                  02 · WE MATCH YOUR NAIL ARTIST
                </p>
                <p className="mt-2 text-[17px] leading-[1.65] text-forest">
                  We pair you with the technician whose work fits your style, then text you to
                  confirm a trial time that suits you.
                </p>
              </div>
              <div className="w-full rounded-none lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-6">
                {/* Wrapped so the <picture> sources don't become grid cells. */}
                <div>
                  <Img
                    image={IMAGES["bridal-step-match"]}
                    alt="A Belleva nail artist matching polish shades to a bride's dress fabric"
                    sizes="(min-width: 1280px) 400px, (min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw"
                    className="aspect-[4/5] w-full object-cover rounded-none"
                  />
                </div>
                <div className="hidden lg:mt-32 lg:block">
                  <Img
                    image={IMAGES["bridal-between-still"]}
                    alt="Silk and eucalyptus detail"
                    sizes="260px"
                    className="aspect-[4/5] w-full object-cover rounded-none"
                  />
                </div>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-gold">03 · YOUR TRIAL</p>
                <p className="mt-2 text-[17px] leading-[1.65] text-forest">
                  Two to four weeks before the wedding, we build your set – shade, shape and design
                  matched to your dress. We photograph the final look and keep it on file, so
                  nothing is left to memory.
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-gold">
                  04 · YOUR WEDDING SET
                </p>
                <p className="mt-2 text-[17px] leading-[1.65] text-forest">
                  Three to five days before the big day, your trial technician – or one fully
                  briefed on your exact set – recreates it, and you leave with a small care kit. On
                  the day, you don&apos;t think about your nails. That&apos;s the point.
                </p>
              </div>
            </StaggerFadeUp>
          </div>
        </section>

        <section className="bg-background px-6 py-2 md:px-10 lg:hidden md:py-4 rounded-none">
          <div className="mx-auto max-w-[1200px] rounded-none">
            <Img
              image={IMAGES["bridal-between-still"]}
              alt="Silk and eucalyptus detail"
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="aspect-[4/5] w-full object-cover rounded-none md:aspect-[3/2] lg:aspect-[2/1]"
            />
          </div>
        </section>

        {/* GUARANTEE */}
        <section className="bg-forest px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          {/* Desktop: text left, bouquet photo right. */}
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-20">
            <FadeUpSection>
              <p className="text-[12px] font-normal uppercase tracking-[0.14em] text-[#FAF8F5]/80">
                THE GUARANTEE
              </p>
              <h2 className="mt-3 font-display lining-nums text-[32px] leading-[1.1] text-[#FAF8F5] md:text-[48px]">
                Guaranteed through your big day.
              </h2>
              <p className="mt-6 text-[17px] leading-[1.7] text-[#FAF8F5]/90">
                Every set carries our 14-day guarantee, and your wedding set is done days before the
                ceremony – so it&apos;s covered through the wedding and well into the honeymoon.
              </p>
              <p className="mt-6 border-l-2 border-gold pl-4 text-[16px] font-medium text-[#FAF8F5]/95">
                And if anything happens before the day itself,{" "}
                <a href={SALON_TEL} className="whitespace-nowrap text-[#FAF8F5] underline decoration-gold-light underline-offset-4">
                  call us
                </a>
                . Brides get same-day repairs.
                No queue.
              </p>
            </FadeUpSection>
            <FadeUpSection className="hidden lg:block">
              <Img
                image={IMAGES["bridal-guarantee"]}
                alt="Bride holding a bouquet of white roses, with a soft pink manicure and gold wedding band"
                sizes="440px"
                className="aspect-[4/5] w-full object-cover"
              />
            </FadeUpSection>
          </div>
        </section>

        {/* BRIDAL PARTY */}
        <section className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:py-28">
          {/* Desktop: bridesmaids' hands left, text right. */}
          <div className="mx-auto max-w-[1200px] lg:grid lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-16">
            <FadeUpSection className="hidden lg:block">
              <Img
                image={IMAGES["bridal-party"]}
                alt="Bride and bridesmaids' hands side by side with coordinated manicures"
                sizes="640px"
                className="aspect-[3/2] w-full object-cover"
              />
            </FadeUpSection>
            <FadeUpSection>
              <p className="text-[12px] font-normal uppercase tracking-[0.12em] text-gold">
                THE BRIDAL PARTY
              </p>
              <p className="mt-4 text-[17px] leading-[1.7] text-forest lg:font-display lg:text-[26px] lg:leading-[1.45]">
                Bringing your bridesmaids? Add your party size to the form below, or simply{" "}
                <a href={SALON_SMS} className="underline decoration-forest/40 underline-offset-4 transition-colors hover:decoration-forest">
                  text us
                </a>
                . We&apos;ll arrange chairs side by side so you&apos;re all done together.
              </p>
            </FadeUpSection>
          </div>
        </section>

        {/* JUST MARRIED */}
        <section className="relative flex min-h-[560px] flex-col justify-start overflow-hidden rounded-none px-6 py-24 md:px-10 lg:min-h-[600px] lg:justify-center lg:px-16 md:py-20 lg:py-28">
          <div className="absolute inset-0 lg:hidden">
            <Img
              image={IMAGES["bridal-just-married"]}
              alt=""
              decorative
              className="absolute inset-0 h-full w-full object-cover object-[50%_100%]"
            />
          </div>
          <div className="absolute inset-0 hidden lg:block">
            <Img
              image={IMAGES["bridal-couple"]}
              alt=""
              decorative
              className="absolute inset-0 h-full w-full object-cover object-[70%_40%]"
            />
          </div>
          <div className="absolute inset-0 bg-[rgba(47,74,62,0.55)] lg:hidden" />
          <div className="absolute inset-0 hidden bg-linear-to-r from-forest/85 via-forest/50 to-forest/10 lg:block" />
          <div className="relative mx-auto w-full max-w-[1200px]">
            <FadeUpSection>
              <p className="text-[12px] font-normal uppercase tracking-[0.12em] text-gold lg:text-gold-light">
                JUST MARRIED
              </p>
              <p className="mt-4 max-w-[640px] text-[17px] leading-[1.7] text-cream lg:max-w-[520px] lg:font-display lg:text-[28px] lg:leading-[1.4]">
                Recently married? Ask the front desk about Just Married – a couples session before
                the honeymoon, and a little something reserved for your next visit.
              </p>
            </FadeUpSection>
          </div>
        </section>

        {/* MINI-FAQ */}
        <section className="bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:pb-16 lg:pt-28">
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <HairlineLabel>COMMON QUESTIONS</HairlineLabel>
            </FadeUpSection>

            <FadeUpSection className="mt-6">
              <div className="border-t border-forest/12">
                {[
                  {
                    question: "When should I book my trial?",
                    answer:
                      "Two to four weeks before the wedding. It gives us time to order anything custom, and lets you live with the set before deciding.",
                  },
                  {
                    question: "What if a nail chips before the wedding?",
                    answer: (
                      <>
                        <a href={SALON_TEL} className="underline decoration-forest/40 underline-offset-4 transition-colors hover:decoration-forest">
                          Call us
                        </a>
                        . Bride repairs are same-day – your set is fixed before it&apos;s ever in a
                        photo.
                      </>
                    ),
                  },
                  {
                    question: "Can my whole bridal party come together?",
                    answer: (
                      <>
                        Yes. Add your party size to the bridal form, or text us at{" "}
                        <a href={SALON_SMS} className="whitespace-nowrap underline decoration-forest/40 underline-offset-4 transition-colors hover:decoration-forest">
                          (940) 514-1808
                        </a>
                        , and we&apos;ll arrange chairs side by side.
                      </>
                    ),
                  },
                ].map((item, i) => (
                  <BridalAccordionItem
                    key={i}
                    item={item}
                    isOpen={openFaqKey === `bridal-faq-${i}`}
                    onToggle={() => toggleFaq(`bridal-faq-${i}`)}
                  />
                ))}
              </div>
            </FadeUpSection>
          </div>
        </section>

        {/* JOIN THE BRIDAL PROGRAM - SIGN-UP FORM */}
        <section
          id="join"
          className="scroll-mt-20 bg-background px-6 py-16 md:px-10 lg:px-16 md:py-20 lg:pb-28 lg:pt-12"
        >
          <div className="mx-auto max-w-[1200px]">
            <FadeUpSection>
              <HairlineLabel>JOIN THE BRIDAL PROGRAM</HairlineLabel>
              <h2 className="mt-8 font-display lining-nums text-[32px] leading-[1.1] text-forest md:text-[44px]">
                Plan your bridal nails.
              </h2>
              <p className="mt-4 max-w-[560px] text-[16px] leading-[1.6] text-muted-foreground">
                Tell us about your day – your date, your dress and the look you love. We&apos;ll
                match you with the nail artist who fits your style and text you to confirm your
                trial. Free to join – no packages, no fees.
              </p>
              <p className="mt-3 max-w-[560px] text-[16px] leading-[1.6] text-forest">
                Rather talk it through? Text us at{" "}
                <a
                  href="sms:+19405141808"
                  className="whitespace-nowrap underline decoration-gold decoration-1 underline-offset-4"
                >
                  (940) 514-1808
                </a>{" "}
                and we&apos;ll arrange everything for you.
              </p>
            </FadeUpSection>
            {/* Desktop: save-the-date photo left, form right. */}
            <div className="lg:grid lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
              <FadeUpSection className="hidden lg:mt-8 lg:block">
                <Img
                  image={IMAGES["bridal-save-the-date"]}
                  alt="Save-the-date card with a blush nail polish, nail swatches and a gold ring"
                  sizes="460px"
                  className="aspect-[4/5] w-full object-cover"
                />
              </FadeUpSection>
              <FadeUpSection className="w-full">
                <BridalJoinForm />
              </FadeUpSection>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden rounded-none bg-forest px-6 py-20 md:px-10 lg:px-16 md:py-20 lg:py-36">
          <Img
            image={IMAGES["bridal-cta-eucalyptus"]}
            alt=""
            decorative
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-forest/45 md:bg-forest/35 lg:bg-forest/50" />
          {/* Desktop: a centred closing statement across the full content width. */}
          <div className="relative mx-auto max-w-[640px] lg:max-w-[1200px] lg:text-center">
            <FadeUpSection>
              <h2 className="font-display lining-nums text-[32px] leading-[1.1] text-[#FAF8F5] md:text-[48px] lg:text-[64px]">
                The one thing already handled.
              </h2>
              <Link
                to="/bridal"
                hash="join"
                className="mt-8 inline-flex min-h-[48px] items-center rounded-full border border-[#FAF8F5] px-8 py-3 text-sm text-[#FAF8F5] transition-colors hover:bg-[#FAF8F5] hover:text-forest lg:mt-10 lg:px-10"
              >
                Plan my bridal nails
              </Link>
              <p className="mt-4 text-[15px] text-[#FAF8F5]/70 lg:mx-auto lg:mt-5 lg:text-[16px] lg:text-[#FAF8F5]/85">
                A short form, or simply text{" "}
                <a
                  href="sms:+19405141808"
                  className="whitespace-nowrap text-[#FAF8F5] underline decoration-gold-light underline-offset-4"
                >
                  (940) 514-1808
                </a>{" "}
                – we&apos;ll arrange the rest.
              </p>
            </FadeUpSection>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyBottomBar show={showBar} bridal />
    </div>
  );
}
