/* QADAM product catalogue. Each product's image files live in /images
   (or in the S3 bucket set in config.js). */
const PRODUCTS = [
  {
    id: "badshahi-oxford",
    name: "Badshahi Oxford",
    category: "Formal",
    tag: "Signature",
    price: 28500,
    colour: "Midnight Black Calf",
    images: ["badshahi-oxford.jpg", "badshahi-oxford-2.jpg"],
    short: "Cap-toe oxford · Full-grain calf",
    description:
      "Our flagship. A closed-lace cap-toe oxford cut from a single hide of full-grain calf, hand-burnished to a mirror shine. Named after the mosque whose red sandstone has watched over Lahore since 1673. It is built for the days that matter.",
    details: ["Goodyear welted", "Leather sole", "Hand-burnished"],
    soldOut: [45],
  },
  {
    id: "anarkali-loafer",
    name: "Anarkali Penny Loafer",
    category: "Casual",
    tag: "New",
    price: 24900,
    colour: "Cognac Calf",
    images: ["anarkali-loafer.jpg", "anarkali-loafer-2.jpg"],
    short: "Penny loafer · Cognac calf",
    description:
      "An unlined, slip-on penny loafer that softens to the shape of your foot within a week. The cognac hide deepens with every wear, much like the old bazaar it is named for.",
    details: ["Blake stitched", "Unlined comfort", "Hand-sewn apron"],
    soldOut: [],
  },
  {
    id: "ravi-chelsea",
    name: "Ravi Chelsea Boot",
    category: "Boots",
    tag: "Winter",
    price: 32000,
    colour: "Tobacco Suede",
    images: ["ravi-chelsea.jpg", "ravi-chelsea-2.jpg"],
    short: "Chelsea boot · Waxed suede",
    description:
      "A slim Chelsea boot in water-resistant waxed suede with a stacked leather heel. It moves easily from riverside winter mornings to late dinners on M.M. Alam Road.",
    details: ["Water-resistant suede", "Stacked heel", "Rubber-inset sole"],
    soldOut: [39],
  },
  {
    id: "shalimar-monk",
    name: "Shalimar Double Monk",
    category: "Formal",
    tag: "Limited",
    price: 29900,
    colour: "Chestnut Calf",
    images: ["shalimar-monk.jpg", "shalimar-monk-2.jpg"],
    short: "Double monk strap · Chestnut",
    description:
      "A double monk strap in rich chestnut calf with polished buckles. It is as ordered and symmetrical as the Mughal garden it takes its name from. Made in a limited run of 60 pairs.",
    details: ["Antique-brass buckles", "Goodyear welted", "Limited: 60 pairs"],
    soldOut: [],
  },
  {
    id: "mallroad-sneaker",
    name: "Mall Road Court",
    category: "Casual",
    tag: "Bestseller",
    price: 19500,
    colour: "Bone Nappa",
    images: ["mallroad-sneaker.jpg", "mallroad-sneaker-2.jpg"],
    short: "Court sneaker · Nappa leather",
    description:
      "A minimal court sneaker in soft bone nappa with a cognac heel flash and a hand-stitched cupsole. It is the everyday pair that still looks considered.",
    details: ["Nappa leather", "Stitched cupsole", "Leather lining"],
    soldOut: [],
  },
  {
    id: "walledcity-derby",
    name: "Walled City Derby",
    category: "Formal",
    tag: "Classic",
    price: 26500,
    colour: "Walnut Calf",
    images: ["walledcity-derby.jpg", "walledcity-derby-2.jpg"],
    short: "Open-lace derby · Walnut",
    description:
      "An open-laced derby in walnut calf, with a slightly roomier fit for all-day wear. It is a quiet tribute to the thirteen gates of old Lahore and the craftsmen who still work behind them.",
    details: ["Goodyear welted", "Open lacing", "Leather & rubber sole"],
    soldOut: [44],
  },
];

const SIZES = [39, 40, 41, 42, 43, 44, 45];
