import { useEffect, useState } from "react";
import { GOOGLE_PROFILE_URL } from "@/lib/designs";
import { REVIEW_TALLY } from "@/lib/reviews";

// Home hero: Belleva's Google reviews split into positive / neutral / negative. As soon as
// the page opens the numbers count up from 0 and the bar fills; with reduced motion they
// just appear. Screen readers and Google get the finished sentence; the moving digits are
// hidden from them.

const T = REVIEW_TALLY;
const DURATION = 1600;

/** 0 → 1 over DURATION ms (ease-out), starting after `delay` ms. */
function useCountUp(delay: number) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / DURATION);
      setP(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => (raf = requestAnimationFrame(tick)), delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [delay]);
  return p;
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

const TONES = {
  // phones and tablets: over the dark green hero
  dark: {
    text: "text-cream",
    soft: "text-cream/70",
    track: "bg-cream/15",
    positive: "bg-gold-light",
    neutral: "bg-cream/60",
    negative: "bg-[#c98a74]",
  },
  // desktop: over the cream hero
  light: {
    text: "text-forest",
    soft: "text-forest/70",
    track: "bg-forest/10",
    positive: "bg-forest",
    neutral: "bg-gold",
    negative: "bg-[#b0614a]",
  },
} as const;

export function ReviewTally({
  tone,
  delay = 0,
  className = "",
}: {
  tone: keyof typeof TONES;
  delay?: number;
  className?: string;
}) {
  const p = useCountUp(delay);
  const c = TONES[tone];
  const parts = [
    { key: "positive", label: "positive", ...T.positive, dot: c.positive },
    { key: "neutral", label: "neutral", ...T.neutral, dot: c.neutral },
    { key: "negative", label: "negative", ...T.negative, dot: c.negative },
  ] as const;

  return (
    <a
      href={GOOGLE_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block w-full max-w-[420px] ${c.text} ${className}`}
    >
      <span className="sr-only">
        {`Rated ${T.rating} out of 5 from ${fmt(T.total)} Google reviews: ${T.positive.pct}% positive, ${T.neutral.pct}% neutral, ${T.negative.pct}% negative.`}
      </span>

      <span aria-hidden="true" className="block">
        <span className="flex items-baseline justify-between gap-3 text-[13px] lg:text-[14px]">
          <span className="tabular-nums">
            <span className="text-gold-light lg:text-gold">★</span>{" "}
            <span className="font-medium">{(p * T.rating).toFixed(1)}</span>
            <span className={c.soft}>
              {" · "}
              {fmt(p * T.total)} Google reviews
            </span>
          </span>
          <span
            className={`text-[11px] uppercase tracking-[0.14em] underline decoration-1 underline-offset-4 ${c.soft} decoration-current/40 group-hover:decoration-current`}
          >
            Read them
          </span>
        </span>

        {/* one bar split into the three shares, filling from the left */}
        <span className={`mt-2.5 flex h-[5px] w-full overflow-hidden rounded-full ${c.track}`}>
          {parts.map((x) => (
            <span
              key={x.key}
              className={`h-full ${x.dot}`}
              style={{ width: `${(x.count / T.total) * 100 * p}%` }}
            />
          ))}
        </span>

        <span className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] lg:text-[13px]">
          {parts.map((x) => (
            <span key={x.key} className="inline-flex items-center gap-1.5">
              <span className={`h-[7px] w-[7px] rounded-full ${x.dot}`} />
              <span className="font-medium tabular-nums">{Math.round(p * x.pct)}%</span>
              <span className={c.soft}>{x.label}</span>
            </span>
          ))}
        </span>
      </span>
    </a>
  );
}
