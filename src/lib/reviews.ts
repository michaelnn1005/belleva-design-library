// Belleva Nails on Google Maps: how many reviews at each star rating.
// Read by hand from the Maps listing's rating breakdown on 2026-12-18. Update these five
// numbers (and the date) now and then; everything else is worked out from them.
export const GOOGLE_STARS = { 5: 1171, 4: 22, 3: 14, 2: 21, 1: 58 } as const;
export const GOOGLE_STARS_CHECKED = "2026-12-18";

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
