// One page per main service (/pedicure, /gel-x, ...), so people searching Google for
// "pedicure denton" or "builder gel nails near me" land on a page about exactly that.
// Prices come from src/lib/menu.ts, so they always match the Services page.
// Every fact here is one the salon has confirmed elsewhere on the site; don't add claims
// (durations, techniques, products) that the salon hasn't confirmed.
import { IMAGES, type OptimizedImage } from "@/lib/images";
import { A_LA_CARTE, MANICURES, NAIL_SYSTEMS, PEDICURES, type MenuItem } from "@/lib/menu";
import { setByKey, type NailSet } from "@/lib/nail-sets";
import { TOPIC_QUOTES, type ReviewQuote } from "@/lib/reviews";

export type ServiceSlug =
  | "pedicure"
  | "manicure"
  | "gel-x"
  | "builder-gel"
  | "dip-powder"
  | "acrylic-nails";

export type ServicePageData = {
  slug: ServiceSlug;
  /** Short name used in links, buttons and the breadcrumb, e.g. "Gel-X". */
  name: string;
  title: string;
  description: string;
  /** Headline; the part in `accent` is set in gold italic. */
  heading: [string, string, string?];
  intro: string;
  /** "from $26" under the intro */
  from: string;
  /** Hero photo: a real set (cropped to the nails) or a salon photo. */
  hero: { set: NailSet } | { image: OptimizedImage; alt: string; caption?: string };
  /** Anchor on the Services page with the full menu for this service. */
  servicesHash: string;
  menu:
    | { kind: "items"; items: MenuItem[]; note?: string }
    | { kind: "rows"; rows: [string, string][]; note?: string };
  /** A la carte extras that go with this service. */
  extras?: [string, string][];
  points: { title: string; text: string }[];
  /** Real sets for the gallery strip. */
  sets: NailSet[];
  /** Salon photos shown instead of nail sets (pedicure has no set photos). */
  photos?: { image: OptimizedImage; alt: string; caption: string }[];
  quotes: ReviewQuote[];
  faqs: { q: string; a: string }[];
  related: ServiceSlug[];
};

const rows = (name: string) => NAIL_SYSTEMS.find((s) => s.name === name)!.rows;
const extras = (...names: string[]) => A_LA_CARTE.filter(([n]) => names.includes(n));
const sets = (...keys: string[]) => keys.map(setByKey);

const quote = (name: string): ReviewQuote => {
  const all = [...TOPIC_QUOTES.flatMap((g) => g.quotes), ...MORE_QUOTES];
  return all.find((q) => q.name === name)!;
};

// Verbatim excerpts from 5-star Google reviews (also on the home page).
const MORE_QUOTES: ReviewQuote[] = [
  {
    name: "Angelina K.",
    text: "Copied my reference pic exactly! Took his time on application and overall wonderful. My last gel x set from here lasted almost 2 months.",
  },
  {
    name: "Maritza D.",
    text: "Customer service is amazing. They offer you drinks and make sure you’re OK. I loved how my nails turned out.",
  },
  {
    name: "Saraiyah E.",
    text: "She made sure everything was good for me on every step of the process and was very gentle on my natural nails.",
  },
  {
    name: "Brooke W.",
    text: "I had a difficult design as well as color request and he acted like it was the easiest request.",
  },
  {
    name: "Kennady O.",
    text: "Everyone is so friendly and welcoming every time I come in! They are perfectionists and that’s why I highly recommend them!",
  },
  {
    name: "Madelyn",
    text: "Most places I feel rushed but here she didn’t rush. She took her time ensuring I like how my nails look EVERY step.",
  },
];

// Shared answers
const WALK_IN = {
  q: "Do I need to book, or can I walk in?",
  a: "Walk-ins are welcome. Booking is better: it gives us time to match you with the right technician and prepare for what you want. There is no deposit.",
};
const GUARANTEE = {
  q: "What if a nail chips or lifts?",
  a: "Every set is guaranteed for 14 days. If it chips, lifts or breaks, we fix it at no charge. Book online with “Repair” in the Note, or call the front desk.",
};
const DESIGN = {
  q: "I have a design in mind. How do I make sure you can do it?",
  a: "Book ahead and describe it in the Note, or bring the photo with you. We match you with a technician who does that kind of work, with the time built in so it never gets rushed.",
};
const GELX_VS_BUILDER = {
  q: "Gel-X or builder gel: which one is right for me?",
  a: "Gel-X is a soft-gel extension shaped to you, with no drilling, for length and shape you don't have yet. Builder gel is a strengthening overlay on your natural nail, for growing your own length without extensions. Not sure? Write “Gel-X or builder?” in the Note and your technician will look at your nails with you.",
};

export const SERVICE_PAGES: Record<ServiceSlug, ServicePageData> = {
  pedicure: {
    slug: "pedicure",
    name: "Pedicure",
    title: "Pedicures in Denton, TX · Belleva Nails",
    description:
      "Six pedicures in Denton, TX, from $26: organic lotion massage, hot stones, paraffin and a jelly soak. Walk-ins welcome at Belleva Nails.",
    heading: ["Pedicures,", "six ways", " to sit back."],
    intro:
      "From a 20-minute refresh to the 80-minute Belleva Premium with its jelly soak. Every pedicure finishes with a massage in organic lotion.",
    from: "from $26",
    hero: {
      image: IMAGES["salon-pedicure-row"],
      alt: "The row of pedicure chairs at Belleva Nails in Denton",
      caption: "Our pedicure row, Denton",
    },
    servicesHash: "pedicures",
    menu: {
      kind: "items",
      items: PEDICURES,
      note: "For every Special or Premium, we donate $1 to United Way of Denton County.",
    },
    extras: extras("Gel polish change toes", "Polish change toes", "Paraffin wax", "Collagen sock or gloves"),
    points: [
      {
        title: "A new liner, every time",
        text: "Every pedicure gets a fresh basin liner. Metal tools are disinfected and kept in a UV cabinet between clients.",
      },
      {
        title: "Texas-made skincare",
        text: "FarmHouse Fresh, a Texas farm skincare brand, for pedicures, and organic lotion for every massage.",
      },
      {
        title: "Products you can check",
        text: "The Elegant, Special and Premium use lab-tested specialty products. Scan the QR code on any bottle to read its lab report.",
      },
      {
        title: "A drink on us",
        text: "Vietnamese coffee, juice or water, or champagne, a mimosa or wine if you're 21+. Just ask at check-in.",
      },
    ],
    sets: [],
    photos: [
      { image: IMAGES["salon-wide"], alt: "Inside Belleva Nails in Denton, looking down the salon", caption: "The salon floor" },
      { image: IMAGES["salon-ornaments"], alt: "The pedicure chairs at Belleva Nails behind holiday ornaments", caption: "The pedicure row" },
      { image: IMAGES["standard-tray"], alt: "A sealed tool pouch and single-use files on a tray", caption: "Tools, sealed" },
      { image: IMAGES["faq-hygiene-products"], alt: "FarmHouse Fresh skincare and organic lotion used in Belleva pedicures", caption: "FarmHouse Fresh" },
      { image: IMAGES["faq-coffee"], alt: "Vietnamese iced coffee served at the front desk", caption: "A drink on us" },
      { image: IMAGES["salon-chandelier"], alt: "The chandelier over the Belleva Nails salon floor", caption: "Denton, University Dr" },
    ],
    quotes: [quote("Zoe C."), quote("Katrisha M."), quote("Maritza D.")],
    faqs: [
      {
        q: "How long does a pedicure take?",
        a: "From 20 minutes for The Advance to 70–80 minutes for The Belleva Premium. Each pedicure's time is listed next to its price above.",
      },
      {
        q: "Which pedicure has the jelly soak?",
        a: "The Belleva Premium. It opens with a jelly soak, then a 36-minute massage with neck and head included, steam, collagen socks or paraffin, and an upgraded gift to take home.",
      },
      {
        q: "Is every pedicure for everyone?",
        a: "The Elegant, Special and Premium are for guests 18+ and aren't recommended during pregnancy or breastfeeding. Tell your technician about any allergies. Every specialty product is lab-tested: scan the QR code on the bottle to read its report.",
      },
      WALK_IN,
      {
        q: "How do you keep the pedicure chairs clean?",
        a: "Every pedicure gets a new liner. Metal tools are washed, soaked in EPA-registered hospital-grade disinfectant and stored in a UV cabinet; files, buffers and wipes are used once.",
      },
    ],
    related: ["manicure", "gel-x", "builder-gel"],
  },

  manicure: {
    slug: "manicure",
    name: "Manicure",
    title: "Manicures & Gel Manicures in Denton, TX · Belleva Nails",
    description:
      "Manicures in Denton, TX from $22 and gel manicures from $42: trim, shape, cuticle care, massage and polish. Belleva Nails.",
    heading: ["Manicures,", "done right", "."],
    intro:
      "Three manicures, from a 20-minute classic to the Belleva Premium, plus gel polish in three levels of care.",
    from: "from $22",
    hero: {
      image: IMAGES["services-manicures"],
      alt: "Paraffin and a folded towel on a dark tray at Belleva Nails",
    },
    servicesHash: "manicures",
    menu: { kind: "items", items: MANICURES },
    extras: [
      ...rows("Gel / Shellac"),
      ...extras("Polish change hands", "Gel polish change hands", "Chrome", "Cat eye"),
    ],
    points: [
      {
        title: "Single-use files",
        text: "Files, buffers and wipes are used once, then thrown away. Metal tools come out of a sealed pouch, opened in front of you.",
      },
      {
        title: "Gel, guaranteed",
        text: "Gel manicures are guaranteed for 14 days. If one chips or lifts, we fix it at no charge.",
      },
      {
        title: "Products you can check",
        text: "The Belleva Premium uses lab-tested specialty products. Scan the QR code on any bottle to read its lab report.",
      },
      {
        title: "Never rushed",
        text: "Your time is built into the booking. If you are in a hurry, write that in the Note and we'll plan around it.",
      },
    ],
    sets: sets("gallery-18-classic-french", "linen", "rose", "gallery-26-silver-bloom", "matcha", "lemon"),
    quotes: [quote("Saraiyah E."), quote("Madelyn"), quote("Maritza D.")],
    faqs: [
      {
        q: "What is the difference between a manicure and a gel manicure?",
        a: "A manicure finishes with regular polish. A gel manicure (also called Shellac) finishes with gel polish over a full manicure, in three levels: Gel manicure $42, Signature $52 and Belleva $65.",
      },
      {
        q: "How long does a manicure take?",
        a: "The Classic takes about 20 minutes and The Deluxe about 30. The Belleva Premium adds a calming treat, an 18-minute massage, paraffin and neck heat. It's for guests 18+.",
      },
      WALK_IN,
      GUARANTEE,
    ],
    related: ["gel-x", "builder-gel", "pedicure"],
  },

  "gel-x": {
    slug: "gel-x",
    name: "Gel-X",
    title: "Gel-X Nails in Denton, TX · Belleva Nails",
    description:
      "Gel-X nails in Denton, TX: soft-gel extensions shaped to you, no drilling, from $65. The set most of our designs are built on, guaranteed for 14 days.",
    heading: ["Gel-X,", "shaped to you", "."],
    intro:
      "Soft-gel extensions shaped to you, with no drilling. It's the set most of our designs are built on, and it's guaranteed for 14 days.",
    from: "from $65",
    hero: { set: setByKey("gallery-20-emerald-serpent") },
    servicesHash: "nail-systems",
    menu: { kind: "rows", rows: rows("Gel-X"), note: "Short, medium or long. Designs go in the Note when you book." },
    extras: extras("Chrome", "Cat eye", "3 colors", "Shape"),
    points: [
      {
        title: "No drilling",
        text: "Gel-X goes on without drilling your natural nail.",
      },
      {
        title: "Built for designs",
        text: "Most of the sets in our lookbook are built on Gel-X. Bring a photo or describe it in the Note.",
      },
      {
        title: "Guaranteed 14 days",
        text: "If a nail chips, lifts or breaks within 14 days, we fix it at no charge.",
      },
      {
        title: "The right technician",
        text: "We match you with a technician who does the kind of design you want, with the time built in.",
      },
    ],
    sets: sets("gallery-20-emerald-serpent", "gallery-22-ink-current", "darkly", "turq", "gallery-21-gilded-web", "shinobi", "gallery-27-smoky-halo", "wings"),
    quotes: [quote("Angelina K."), quote("Mary M."), quote("Ira S.")],
    faqs: [
      {
        q: "How much is Gel-X?",
        a: "Short $65, medium $70 and long $75. Chrome ($15), cat eye ($20) and other extras are listed above.",
      },
      GELX_VS_BUILDER,
      DESIGN,
      GUARANTEE,
      WALK_IN,
    ],
    related: ["builder-gel", "dip-powder", "acrylic-nails"],
  },

  "builder-gel": {
    slug: "builder-gel",
    name: "Builder gel",
    title: "Builder Gel Nails in Denton, TX · Belleva Nails",
    description:
      "Builder gel nails in Denton, TX: a strengthening overlay on your natural nail, for growing length without extensions. Full set $55, fill $50. Belleva Nails.",
    heading: ["Builder gel,", "your own nails", ", stronger."],
    intro:
      "A strengthening overlay on your natural nail, for growing length without extensions. Guaranteed for 14 days, like every set.",
    from: "from $50",
    hero: { set: setByKey("linen") },
    servicesHash: "nail-systems",
    menu: { kind: "rows", rows: rows("Builder gel") },
    extras: extras("Chrome", "Cat eye", "3 colors", "Shape"),
    points: [
      {
        title: "Your natural nail",
        text: "Builder gel goes over your own nail to strengthen it while it grows, with no extension.",
      },
      {
        title: "Fills when you need them",
        text: "Come back for a fill ($50) to keep it strong as your nails grow out.",
      },
      {
        title: "Guaranteed 14 days",
        text: "If a nail chips, lifts or breaks within 14 days, we fix it at no charge.",
      },
      {
        title: "The right technician",
        text: "Tell us what you want in the Note and we match you with a technician whose strengths fit.",
      },
    ],
    sets: sets("linen", "rose", "gallery-18-classic-french", "gallery-26-silver-bloom", "gallery-25-retro-bloom", "matcha"),
    quotes: [quote("Saraiyah E."), quote("Madelyn"), quote("Zoe C.")],
    faqs: [
      GELX_VS_BUILDER,
      {
        q: "How much is builder gel?",
        a: "A full set is $55 and a fill is $50. Chrome, cat eye and other extras are listed above.",
      },
      GUARANTEE,
      WALK_IN,
    ],
    related: ["gel-x", "manicure", "dip-powder"],
  },

  "dip-powder": {
    slug: "dip-powder",
    name: "Dip powder",
    title: "Dip Powder (SNS) Nails in Denton, TX · Belleva Nails",
    description:
      "Dip powder (SNS) nails in Denton, TX from $42: color, French, French color tips and ombre. No UV light, a hard finish that holds. Belleva Nails.",
    heading: ["Dip powder,", "no UV", ", a finish that holds."],
    intro:
      "Also called SNS. No UV light, and a hard finish that holds. Solid color, French, French color tips or ombre.",
    from: "from $42",
    hero: { set: setByKey("gallery-19-color-mosaic") },
    servicesHash: "nail-systems",
    menu: {
      kind: "rows",
      rows: rows("Dip powder"),
      note: "Plus means the price rises with length and detail.",
    },
    extras: extras("Chrome", "Add tips", "Length", "Shape"),
    points: [
      {
        title: "No UV light",
        text: "Dip powder sets without a UV lamp.",
      },
      {
        title: "A hard finish",
        text: "A strong, hard finish that holds, in solid color, French, color tips or ombre.",
      },
      {
        title: "Guaranteed 14 days",
        text: "If a nail chips, lifts or breaks within 14 days, we fix it at no charge.",
      },
      {
        title: "Clean, every time",
        text: "Files and buffers are used once. Metal tools are disinfected and stored in a UV cabinet.",
      },
    ],
    sets: sets("gallery-19-color-mosaic", "gallery-18-classic-french", "lemon", "gallery-25-retro-bloom", "harle", "matcha"),
    quotes: [quote("Brooke W."), quote("Katrisha M."), quote("Maritza D.")],
    faqs: [
      {
        q: "Is dip powder the same as SNS?",
        a: "Yes. SNS is a brand name people often use for dip powder. Our dip sets start at $42.",
      },
      {
        q: "How much are dip powder nails?",
        a: "Color $42+, French $50+, French color tips $55+ and ombre $55+. Plus means the price rises with length and detail.",
      },
      GUARANTEE,
      WALK_IN,
    ],
    related: ["acrylic-nails", "gel-x", "builder-gel"],
  },

  "acrylic-nails": {
    slug: "acrylic-nails",
    name: "Acrylic",
    title: "Acrylic Nails in Denton, TX · Belleva Nails",
    description:
      "Acrylic nails in Denton, TX: pink & white $65, with gel polish $55, with regular polish $45, fills from $40. No MMA, ever. Belleva Nails.",
    heading: ["Acrylic,", "the classic", " structure."],
    intro:
      "Pink & white, or acrylic with gel or regular polish. Fills every two to three weeks keep it clean. And no MMA in our acrylic, ever.",
    from: "from $45",
    hero: { set: setByKey("harle") },
    servicesHash: "nail-systems",
    menu: { kind: "rows", rows: rows("Acrylic") },
    extras: extras("Chrome", "Cat eye", "Length", "Shape"),
    points: [
      {
        title: "No MMA, ever",
        text: "MMA is not in our acrylic. Ever. It's one of the promises on The Belleva Standard.",
      },
      {
        title: "Fills that keep it clean",
        text: "Come back every two to three weeks for a fill, from $40.",
      },
      {
        title: "Guaranteed 14 days",
        text: "If a nail chips, lifts or breaks within 14 days, we fix it at no charge.",
      },
      {
        title: "Your design, planned",
        text: "Put your design in the Note and we match you with a technician who does that kind of work.",
      },
    ],
    sets: sets("harle", "thriller", "amber", "darkly", "shinobi", "gallery-24-pumpkin-pie-set"),
    quotes: [quote("Brooke W."), quote("Kennady O."), quote("Ash")],
    faqs: [
      {
        q: "How much are acrylic nails?",
        a: "Pink & white $65 (fill $55), with gel polish $55 (fill $50) and with regular polish $45 (fill $40).",
      },
      {
        q: "How often do I need a fill?",
        a: "Every two to three weeks keeps acrylic clean and strong.",
      },
      DESIGN,
      GUARANTEE,
    ],
    related: ["dip-powder", "gel-x", "builder-gel"],
  },
};
