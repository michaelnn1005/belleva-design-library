// What Google reads about the salon (schema.org "NailSalon"), on every page as JSON-LD.
// Keep name, address, phone and hours identical to the Google Business Profile — Google
// trusts a business more when every listing says exactly the same thing.
import { BOOKING_URL } from "@/lib/designs";
import { CANONICAL_ORIGIN } from "@/lib/marketing";

const ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "2200 W University Dr, Ste 180",
  addressLocality: "Denton",
  addressRegion: "TX",
  postalCode: "76201",
  addressCountry: "US",
};

const hours = (days: string[], opens: string, closes: string) => ({
  "@type": "OpeningHoursSpecification",
  dayOfWeek: days,
  opens,
  closes,
});

export const SALON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "NailSalon",
  "@id": `${CANONICAL_ORIGIN}/#salon`,
  name: "Belleva Nails",
  // the salon's former name, still searched for ("grand nail spa denton")
  alternateName: ["Grand Nail Spa", "Belleva Nail"],
  url: `${CANONICAL_ORIGIN}/`,
  image: `${CANONICAL_ORIGIN}/share/home.jpg`,
  telephone: "+1-940-514-1808",
  email: "bellevanailsdenton@gmail.com",
  priceRange: "$$",
  address: ADDRESS,
  geo: { "@type": "GeoCoordinates", latitude: 33.2301712, longitude: -97.158432 },
  hasMap:
    "https://maps.google.com/?q=Belleva+Nails+2200+W+University+Dr+Ste+180+Denton+TX+76201",
  areaServed: ["Denton", "Corinth", "Argyle", "Krum", "Sanger", "Lake Dallas"].map((name) => ({
    "@type": "City",
    name: `${name}, TX`,
  })),
  openingHoursSpecification: [
    hours(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "09:30", "19:30"),
    hours(["Saturday"], "09:00", "19:00"),
    hours(["Sunday"], "11:00", "17:00"),
  ],
  sameAs: [
    "https://www.instagram.com/bellevanailsdenton/",
    "https://www.facebook.com/profile.php?id=61569011714593",
    "https://www.tiktok.com/@belleva.nail",
    "https://www.pinterest.com/bellevanailsdenton/",
    "https://www.youtube.com/@BellevaNail",
  ],
  potentialAction: {
    "@type": "ReserveAction",
    target: { "@type": "EntryPoint", urlTemplate: BOOKING_URL },
    result: { "@type": "Reservation", name: "Nail appointment" },
  },
};

/** A <script type="application/ld+json"> for a route's head(). */
export const jsonLd = (data: object) => ({
  type: "application/ld+json",
  // "<" escaped so the JSON can never close the script tag early
  children: JSON.stringify(data).replace(/</g, "\\u003c"),
});

/** <script type="application/ld+json"> for the root <head>. */
export const schemaScript = () => jsonLd(SALON_SCHEMA);

// ---------- Careers: job posts for Google Jobs ----------

const HIRING_ORG = {
  "@type": "Organization",
  name: "Belleva Nails",
  sameAs: `${CANONICAL_ORIGIN}/`,
  logo: `${CANONICAL_ORIGIN}/share/home.jpg`,
};

/**
 * One JobPosting per open seat. `datePosted` is when the roles were first published on this
 * site; bump it if a role is re-opened after a pause. Remove a role here when it is filled.
 */
export function jobPostingSchema(job: {
  title: string;
  description: string;
  datePosted: string;
  howToApply: string;
  monthly?: [number, number] | undefined;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: `<p>${job.description}</p><p>${job.howToApply}</p>`,
    datePosted: job.datePosted,
    hiringOrganization: HIRING_ORG,
    jobLocation: { "@type": "Place", address: ADDRESS },
    directApply: false,
    ...(job.monthly && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "USD",
        value: {
          "@type": "QuantitativeValue",
          minValue: job.monthly[0],
          maxValue: job.monthly[1],
          unitText: "MONTH",
        },
      },
    }),
  };
}

// ---------- Services: the price list for Google ----------

/** "$26 · 20 mins" → 26, "$42+" / "from $26" → from 42 / 26, "$65 (fill $55)" → 65. */
function offer(name: string, price: string) {
  const amount = Number(price.match(/\$(\d+(?:\.\d+)?)/)?.[1]);
  const from = /\+|from/i.test(price.split("(")[0]!);
  return {
    "@type": "Offer",
    itemOffered: { "@type": "Service", name },
    priceCurrency: "USD",
    ...(from
      ? { priceSpecification: { "@type": "PriceSpecification", minPrice: amount, priceCurrency: "USD" } }
      : { price: amount }),
  };
}

/** The salon's menu as an OfferCatalog, grouped like the Services page. */
export function priceListSchema(groups: { name: string; items: [string, string][] }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "NailSalon",
    "@id": `${CANONICAL_ORIGIN}/#salon`,
    name: "Belleva Nails",
    url: `${CANONICAL_ORIGIN}/services`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Nail services and prices",
      itemListElement: groups.map((g) => ({
        "@type": "OfferCatalog",
        name: g.name,
        itemListElement: g.items.map(([n, p]) => offer(n, p)),
      })),
    },
  };
}
