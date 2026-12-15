import { useEffect, useRef, useState } from "react";
import { Img } from "@/components/Img";
import { IMAGES, type OptimizedImage } from "@/lib/images";
import { useFadeUp } from "@/hooks/use-fade-up";

// "Inside Belleva": one 4:5 frame that steps through the salon, a few seconds per shot,
// opening on a short clip of a tech painting a set (the salon's strength is design).
// Light on purpose:
//   - photos are mounted only around the current slide, and only once the section is near;
//   - the clip (≈220 KB, no sound) loads only when its slide is on screen, and never for
//     visitors with Save-Data or reduced motion, who get its still frame instead;
//   - nothing advances while the section is off screen or for reduced motion.

type Slide = {
  key: string;
  caption: string;
  image?: OptimizedImage;
  video?: { src: string; poster: string };
};

// The edited shots of the salon, holiday decor included: Michael keeps them for their quality.
const SLIDES: Slide[] = [
  {
    key: "design",
    caption: "Design in progress",
    video: { src: "/video/salon-design.mp4", poster: "/video/salon-design-poster.webp" },
  },
  { key: "wide", caption: "The salon", image: IMAGES["salon-wide"] },
  { key: "chandelier", caption: "Front desk and chandelier", image: IMAGES["salon-chandelier"] },
  { key: "pedicure", caption: "Pedicure row", image: IMAGES["salon-pedicure-row"] },
  { key: "tree", caption: "By the front windows", image: IMAGES["salon-tree"] },
];

const HOLD = 3800;
const pad = (n: number) => String(n).padStart(2, "0");

export function SalonTour() {
  const slides = SLIDES;

  const { ref, visible, reduced } = useFadeUp(0.1);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setSaveData(!!conn?.saveData);
  }, []);

  // only run while the frame is actually on screen
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setOnScreen(e.some((x) => x.isIntersecting)), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = onScreen && !reduced;
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setShown((s) => (s + 1) % slides.length), HOLD);
    return () => window.clearTimeout(t);
  }, [playing, shown, slides.length]);

  const canPlayClip = playing && !saveData;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (canPlayClip && slides[shown]!.video) {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else v.pause();
  }, [canPlayClip, shown, slides]);

  const near = (i: number) => {
    const d = Math.abs(i - shown);
    return d <= 1 || d === slides.length - 1;
  };
  const rise = `transition-all duration-700 ease-out ${visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`;

  return (
    <section
      aria-label="Inside Belleva"
      className="bg-cream px-6 py-24 md:px-10 md:py-20 lg:px-16 lg:py-28"
    >
      <div
        ref={ref}
        className="mx-auto max-w-[420px] md:grid md:max-w-[880px] md:grid-cols-2 md:items-center md:gap-10 lg:max-w-[1200px] lg:grid-cols-[5fr_7fr] lg:gap-16"
      >
        <div className={rise}>
          <p className="eyebrow">Inside Belleva</p>
          <h2 className="mt-5 font-display text-[40px] font-medium leading-[1.1] text-forest md:text-[48px] lg:text-[56px]">
            Where your set
            <br />
            <i className="text-gold">gets made.</i>
          </h2>
          <p className="mt-5 text-[15px] leading-[1.7] text-forest/75">
            A look around our Denton salon.
          </p>
          {/* desktop: the shots as a list you can jump through */}
          <ol className="mt-10 hidden border-t border-forest/15 lg:block">
            {slides.map((s, i) => (
              <li key={s.key} className="border-b border-forest/15">
                <button
                  type="button"
                  onClick={() => setShown(i)}
                  className={`flex w-full items-baseline gap-4 py-3 text-left transition-colors duration-300 ${i === shown ? "text-forest" : "text-forest/45 hover:text-forest/75"}`}
                >
                  <span className="text-[12px] tracking-[0.14em] text-gold lining-nums">
                    {pad(i + 1)}
                  </span>
                  <span className="font-display text-[22px]">{s.caption}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className={`mt-10 md:mt-0 ${rise}`} style={{ transitionDelay: "150ms" }}>
          <div
            ref={frame}
            className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-forest/10 shadow-[0_40px_70px_-40px_rgba(13,18,15,0.55)] lg:ml-auto lg:max-w-[min(100%,60vh)]"
          >
            {slides.map((s, i) => (
              <div
                key={s.key}
                aria-hidden={i !== shown}
                className="absolute inset-0 transition-opacity duration-[1200ms] ease-out"
                style={{ opacity: i === shown ? 1 : 0 }}
              >
                {s.video ? (
                  canPlayClip ? (
                    <video
                      ref={video}
                      src={s.video.src}
                      poster={s.video.poster}
                      muted
                      loop
                      playsInline
                      preload="none"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={s.video.poster}
                      alt="A Belleva tech painting a nail design"
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  visible &&
                  near(i) &&
                  s.image && (
                    <Img
                      image={s.image}
                      alt={i === shown ? `${s.caption}, Belleva Nails in Denton` : ""}
                      decorative={i !== shown}
                      sizes="(min-width: 1024px) 560px, (min-width: 768px) 420px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  )
                )}
              </div>
            ))}
          </div>

          {/* progress: one segment per shot, the current one filling while it holds */}
          <div
            className="mt-4 flex gap-1.5 lg:ml-auto lg:max-w-[min(100%,60vh)]"
            aria-hidden="true"
          >
            {slides.map((s, i) => (
              <span key={s.key} className="h-px flex-1 overflow-hidden bg-forest/15">
                <span
                  key={i === shown ? `on-${shown}` : "off"}
                  className="block h-full bg-gold"
                  style={{
                    width: i < shown ? "100%" : i === shown && !playing ? "100%" : "0%",
                    animation:
                      i === shown && playing ? `tour-fill ${HOLD}ms linear forwards` : "none",
                  }}
                />
              </span>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-forest/60 lg:ml-auto lg:max-w-[min(100%,60vh)]">
            <span className="lining-nums text-gold">
              {pad(shown + 1)} / {pad(slides.length)}
            </span>
            <span key={shown} className="reveal-caption">
              {slides[shown]!.caption}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
