import { Img } from "@/components/Img";
import { ReviewTally } from "@/components/ReviewTally";
import { COLUMNS, DURATIONS } from "@/components/LookbookHero";
import { BOOKING_URL } from "@/lib/designs";
import { cropStyle, type NailSet } from "@/lib/nail-sets";

// The home hero on phones (below md): the desktop's drifting lookbook, folded to fit one
// screen. Its three columns of real sets drift on top (the middle one downward, as on
// desktop) and the desktop's copy, headline glint and buttons sit beneath.
// Tablets and desktop use LookbookHero.

// ---------------------------------------------------------------- shared pieces

/** The desktop's soft cream glow behind the hero. */
function CreamGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(70% 45% at 70% 30%, rgb(29 49 39 / 0.08), transparent 70%), radial-gradient(50% 35% at 15% 70%, rgb(184 149 90 / 0.14), transparent 70%)",
      }}
    />
  );
}

/** The desktop headline: lines rise from behind a mask, then a gold glint sweeps across. */
function PcHeadline({ className = "" }: { className?: string }) {
  return (
    <h1
      className={`font-display font-normal leading-[0.98] tracking-[-0.01em] text-forest lining-nums ${className}`}
    >
      <span className="hero-line">
        <span className="whitespace-nowrap">Find your</span>
      </span>
      <span className="hero-line">
        <span className="whitespace-nowrap">
          <i className="hero-next">next</i> set.
          <span className="sr-only"> Belleva Nails, nail salon in Denton, Texas.</span>
        </span>
      </span>
    </h1>
  );
}

function PcButtons({ onExplore }: { onExplore: () => void }) {
  return (
    <div className="flex items-center gap-2.5">
      <a
        href={BOOKING_URL}
        className="hero-btn-book inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full bg-forest px-5 text-[12px] uppercase tracking-[0.12em] text-cream"
      >
        Book an appointment
        <span aria-hidden="true" className="hero-arrow">
          →
        </span>
      </a>
      <button
        type="button"
        onClick={onExplore}
        className="hero-btn-ghost inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full border border-forest px-5 text-[12px] uppercase tracking-[0.12em] text-forest"
        aria-label="Scroll to services"
      >
        Explore
      </button>
    </div>
  );
}

function LiveLine() {
  return (
    <p className="flex items-center gap-3 text-[13px] text-forest/75">
      <span aria-hidden="true" className="hero-live-dot" />
      Real sets, all done by our own techs
    </p>
  );
}

/** A small lookbook tile for the phone: the photo at its own proportions, name beneath. */
function MiniTile({
  set,
  copy,
  sizes,
  caption = "text-[8.5px]",
}: {
  set: NailSet;
  copy: boolean;
  sizes: string;
  caption?: string;
}) {
  return (
    <>
      <div
        className="overflow-hidden rounded-[8px] bg-[#e9e3d7] shadow-[0_12px_24px_-18px_rgba(0,0,0,0.45)]"
        style={{ aspectRatio: `${set.image.width} / ${set.image.height}` }}
      >
        <Img
          image={set.image}
          alt={copy ? "" : `${set.name} nail set by Belleva Nails`}
          decorative={copy}
          sizes={sizes}
          skipOnDesktop
          className="h-full w-full object-cover"
          style={cropStyle(set.crop)}
        />
      </div>
      <figcaption
        className={`mt-1.5 truncate uppercase tracking-[0.14em] text-forest ${caption}`}
      >
        {set.name}
      </figcaption>
    </>
  );
}

// ---------------------------------------------------------------- hero

export function PhoneHero({ onExplore }: { onExplore: () => void }) {
  return (
    <div className="relative flex min-h-svh flex-col bg-cream pb-8 pt-[64px] md:hidden">
      <CreamGlow />
      <div className="lookbook-cols relative grid h-[44svh] min-h-[300px] grid-cols-3 gap-2.5 px-4">
        {COLUMNS.map((col, i) => (
          <div key={i} className="overflow-hidden">
            <div
              className={`lookbook-track flex flex-col ${i === 1 ? "lookbook-down" : ""}`}
              style={{ animationDuration: `${((DURATIONS[i]! * col.length) / 6).toFixed(1)}s` }}
            >
              {[false, true].map((copy) =>
                col.map((set) => (
                  <figure key={`${set.key}-${copy}`} className="m-0 pb-2.5">
                    <MiniTile set={set} copy={copy} sizes="(min-width: 768px) 1px, 32vw" />
                  </figure>
                )),
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="lookbook-intro relative mt-2 px-6">
        <p className="eyebrow text-[10px] tracking-[0.32em]">The Belleva lookbook</p>
        <PcHeadline className="mt-3 text-[52px]" />
        <p className="mt-3 max-w-[340px] text-[16px] leading-[1.5] text-forest">
          Real designs, made in our Denton salon. Book the one you love.
        </p>
        <div className="mt-6">
          <PcButtons onExplore={onExplore} />
        </div>
        <div className="mt-5">
          <LiveLine />
        </div>
        <ReviewTally tone="light" delay={1300} className="mt-5" />
      </div>
    </div>
  );
}
