// Belleva Nails on Google Maps: how many reviews at each star rating.
// Read by hand from the Maps listing's rating breakdown on 2026-12-19. Update these five
// numbers (and the date) now and then; everything else is worked out from them.
export const GOOGLE_STARS = { 5: 1182, 4: 21, 3: 14, 2: 21, 1: 58 } as const;
export const GOOGLE_STARS_CHECKED = "2026-12-19";

const s = GOOGLE_STARS;
const total = s[5] + s[4] + s[3] + s[2] + s[1];
const pct = (n: number) => Math.round((n / total) * 100);

// Positive = 4 or 5 stars, neutral = 3 stars, negative = 1 or 2 stars.
const positive = s[5] + s[4];
const neutral = s[3];
const negative = s[2] + s[1];

export const REVIEW_TALLY = {
  total,
  /** Google's own average, to one decimal, as Maps shows it */
  rating: Math.round(((5 * s[5] + 4 * s[4] + 3 * s[3] + 2 * s[2] + s[1]) / total) * 10) / 10,
  positive: { count: positive, pct: pct(positive) },
  neutral: { count: neutral, pct: pct(neutral) },
  negative: { count: negative, pct: pct(negative) },
};

export type ReviewQuote = { name: string; text: string };

// Excerpts from 5-star Google reviews, found by searching the reviews for "gel x", "design"
// and "clean" (2026-12-19). Words are the reviewer's own; only sentence starts are capitalised
// and stray spaces before punctuation dropped. Name = first name + initial. "[Leo]" stands for
// the tech the review calls Louie, who now goes by Leo. Quotes naming techs who have left are not used.
export const TOPIC_QUOTES: { topic: string; quotes: ReviewQuote[] }[] = [
  {
    topic: "Gel-X",
    quotes: [
      {
        name: "Mary M.",
        text: "The Gel-X is my favorite, last very long and worth the price!",
      },
      {
        name: "Ira S.",
        text: "I showed her a picture of the nails I wanted and she nailed it! I got gel X and I’m so happy with my nails.",
      },
    ],
  },
  {
    topic: "Designs",
    quotes: [
      {
        name: "Shiori H.",
        text: "[Leo] did an amazing job incorporating the UNT Eagle and my name in kanji into the design.",
      },
      {
        name: "Ash",
        text: "If you’re looking for a design, they definitely can get it done!",
      },
    ],
  },
  {
    topic: "A clean salon",
    quotes: [
      {
        name: "Katrisha M.",
        text: "The atmosphere is so peaceful and the salon is very clean. Will be back!",
      },
      {
        name: "Zoe C.",
        text: "The salon was super welcoming, clean, and not too busy which made it really relaxing.",
      },
    ],
  },
];
