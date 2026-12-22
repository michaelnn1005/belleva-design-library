// The salon menu: every service, price and time. The Services page shows all of it; each
// service page (Pedicure, Gel-X, ...) shows its own part. Change a price here and both update.

export type MenuItem = {
  number: string;
  title: string;
  price: string;
  description: string;
  note?: string;
};

export const PEDICURES: MenuItem[] = [
  {
    number: "01",
    title: "The Advance",
    price: "$26 · 20 mins",
    description:
      "No massage, no ceremony. Trim, shape, cuticle care, polish, and you're back to your day. We won't take it personally.",
  },
  {
    number: "02",
    title: "The Basic",
    price: "$33 · 30 mins",
    description:
      "Foot scrub, mud mask, callus care, and a proper massage with organic lotion. A classic for a reason.",
  },
  {
    number: "03",
    title: "The Deluxe",
    price: "$45 · 45 mins",
    description: "Hot stones, paraffin wax, and a 13-minute massage with a scent we pick for you.",
  },
  {
    number: "04",
    title: "The Elegant Belleva",
    price: "$59 · 60 mins",
    description:
      "A calming treat or tea to start, then a 20-minute massage. Sixty minutes that feel like a long weekend.",
  },
  {
    number: "05",
    title: "The Belleva Special",
    price: "$73 · 60 mins",
    description:
      "A 28-minute massage with our specialty oil and steam, paraffin, hot stones, and a small gift to take home.",
  },
  {
    number: "06",
    title: "The Belleva Premium",
    price: "$89 · 70–80 mins",
    description:
      "Opens with a jelly soak that turns the whole basin into wobble; clients ask for it by name. Then a 36-minute massage, neck and head included, steam, collagen socks or paraffin, and the gift gets an upgrade.",
  },
];

export const MANICURES: MenuItem[] = [
  {
    number: "01",
    title: "The Classic",
    price: "$22 · 20 mins",
    description: "Trim, shape, cuticle care, lotion massage, polish. Simple, done right.",
  },
  {
    number: "02",
    title: "The Deluxe",
    price: "$39 · 30 mins",
    description: "Adds mud mask, paraffin wax, hot towels, and a 12-minute massage.",
  },
  {
    number: "03",
    title: "The Belleva Premium",
    price: "$52",
    description:
      "A calming treat to start, an 18-minute massage, paraffin, neck heat. Your hands, but the upgraded version.",
  },
];

export const NAIL_SYSTEMS: {
  name: string;
  descriptor: string;
  rows: [string, string][];
}[] = [
  {
    name: "Gel-X",
    descriptor:
      "Soft-gel extensions shaped to you, no drilling. The set most of our designs are built on.",
    rows: [
      ["Short", "$65"],
      ["Medium", "$70"],
      ["Long", "$75"],
    ],
  },
  {
    name: "Builder gel",
    descriptor:
      "A strengthening overlay on your natural nail, for growing length without extensions.",
    rows: [
      ["Full set", "$55"],
      ["Fill", "$50"],
    ],
  },
  {
    name: "Dip powder",
    descriptor:
      "Also called SNS. No UV, a hard finish that holds. Plus means the price rises with length and detail.",
    rows: [
      ["Color", "$42+"],
      ["French", "$50+"],
      ["French color tips", "$55+"],
      ["Ombre", "$55+"],
    ],
  },
  {
    name: "Gel / Shellac",
    descriptor: "Gel polish over a full manicure, in three levels of care.",
    rows: [
      ["Gel manicure", "$42"],
      ["Signature", "$52"],
      ["Belleva", "$65"],
    ],
  },
  {
    name: "Acrylic",
    descriptor: "The classic structure. Fills every two to three weeks keep it clean.",
    rows: [
      ["Pink & white", "$65 (fill $55)"],
      ["With gel polish", "$55 (fill $50)"],
      ["With regular polish", "$45 (fill $40)"],
    ],
  },
];

export const A_LA_CARTE: [string, string][] = [
  ["Polish change hands", "$12"],
  ["Polish change toes", "$16"],
  ["Gel polish change hands", "$25"],
  ["Gel polish change toes", "$30"],
  ["Paraffin wax", "$9"],
  ["Collagen sock or gloves", "$10"],
  ["Add tips", "$5"],
  ["Length", "from $5"],
  ["Shape", "$5"],
  ["3 colors", "$5"],
  ["Cuticle trim", "$5"],
  ["Add manicure", "$10"],
  ["Chrome", "$15"],
  ["Cat eye", "$20"],
];

export const WAXING: { label: string; entries: [string, string][] }[] = [
  {
    label: "Face",
    entries: [
      ["Lip", "$10"],
      ["Chin", "$10"],
      ["Brow", "$12"],
      ["Side burns", "$16"],
      ["Full face", "from $42"],
    ],
  },
  {
    label: "Body",
    entries: [
      ["Underarm", "from $26"],
      ["Half arm", "from $26"],
      ["Full arm", "from $36"],
      ["Half legs", "from $42"],
      ["Full legs", "from $62"],
      ["Stomach", "from $25"],
      ["Chest", "from $36"],
      ["Back", "from $36"],
      ["Bikini", "from $42"],
      ["Brazilian", "from $62"],
    ],
  },
];

export const LASHES: { label: string; rows: [string, string][] }[] = [
  {
    label: "Classic",
    rows: [
      ["Full set", "$130"],
      ["2-week fill", "from $65"],
      ["3-week fill", "from $75"],
    ],
  },
  {
    label: "Volume",
    rows: [
      ["Full set", "$145"],
      ["2-week fill", "from $70"],
      ["3-week fill", "from $90"],
    ],
  },
  {
    label: "Mega Volume",
    rows: [
      ["Full set", "$180"],
      ["2-week fill", "from $90"],
      ["3-week fill", "from $95"],
    ],
  },
];

