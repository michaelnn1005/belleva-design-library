import { useEffect, useRef, useState } from "react";
import { Img } from "@/components/Img";
import { IMAGES } from "@/lib/images";
import { GOOGLE_PROFILE_URL } from "@/lib/designs";

// "From our clients": one Google review at a time, large, over a full-bleed photo of the salon
// (the pedicure row behind holiday ornaments). Quotes change every few seconds while the
// section is on screen; the old one fades out before the next fades in. Visitors can pick a
// quote with the bars; with reduced motion nothing changes on its own.

export type Quote = { name: string; text: string };

const HOLD = 6000;

function useRotation(count: number) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setOnScreen(e.some((x) => x.isIntersecting)), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!onScreen || reduced) return;
    const t = window.setTimeout(() => setShown((s) => (s + 1) % count), HOLD);
    return () => window.clearTimeout(t);
  }, [onScreen, reduced, shown, count]);
  return { ref, shown, setShown };
}

function GoogleLink({ light }: { light?: boolean }) {
  return (
    <a
      href={GOOGLE_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-[14px] underline decoration-gold-light decoration-1 underline-offset-4 lining-nums ${light ? "text-cream" : "text-forest"}`}
    >
      1,200+ reviews on Google <span className="text-gold-light">→</span>
    </a>
  );
}

function Dots({
  count,
  shown,
  onPick,
}: {
  count: number;
  shown: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="flex gap-2">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Show review ${i + 1}`}
          onClick={() => onPick(i)}
          className="flex h-8 w-8 items-center justify-center"
        >
          <span
            className={`block h-[3px] rounded-full transition-all duration-500 ${i === shown ? "w-7 bg-gold-light" : "w-3 bg-cream/35"}`}
          />
        </button>
      ))}
    </div>
  );
}

function BigQuote({ quotes }: { quotes: Quote[] }) {
  const { ref, shown, setShown } = useRotation(quotes.length);
  return (
    <section
      ref={ref}
      aria-label="From our clients"
      className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-forest lg:min-h-[86vh] lg:items-center"
    >
      <Img
        image={IMAGES["salon-ornaments"]}
        alt=""
        decorative
        sizes="100vw"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#141e19]/95 via-[#141e19]/70 to-[#141e19]/30 lg:bg-gradient-to-r lg:from-[#141e19]/90 lg:via-[#141e19]/65 lg:to-[#141e19]/10" />
      <div className="mx-auto w-full max-w-[1328px] px-6 pb-16 pt-32 md:px-10 lg:px-16 lg:py-28">
        <p className="eyebrow text-gold-light">From our clients</p>
        <div className="relative mt-6 grid max-w-[720px]">
          {quotes.map((q, i) => (
            <figure
              key={q.name}
              aria-hidden={i !== shown}
              className="col-start-1 row-start-1 transition-opacity ease-out"
              // the old quote fades out first, then the new one fades in (never two at once)
              style={
                i === shown
                  ? { opacity: 1, transitionDuration: "700ms", transitionDelay: "450ms" }
                  : { opacity: 0, transitionDuration: "400ms" }
              }
            >
              <blockquote className="font-display text-[28px] italic leading-[1.3] text-cream md:text-[36px] lg:text-[44px]">
                “{q.text}”
              </blockquote>
              <figcaption className="mt-6 text-[11px] font-medium uppercase tracking-[2px] text-cream/75">
                {q.name} · Google review
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 lg:max-w-[720px]">
          <Dots count={quotes.length} shown={shown} onPick={setShown} />
          <GoogleLink light />
        </div>
      </div>
    </section>
  );
}

export function ClientReviews({ quotes }: { quotes: Quote[] }) {
  return <BigQuote quotes={quotes} />;
}
