/**
 * APEX COLLECTIVES — Store Configuration & Product Catalog
 * ---------------------------------------------------------
 * Edit `STORE_CONFIG.whatsappNumber` with your full WhatsApp Business number
 * in international format WITHOUT '+' or spaces (e.g., "919876543210").
 */

const STORE_CONFIG = {
  brandName: "Apex Collectives",
  tagline: "Handcrafted Miniature Library Timepieces",
  // Replace with your active WhatsApp Business number (country code + number, digits only)
  whatsappNumber: "919876543210",
  defaultCurrency: "INR", // "INR" or "USD"
  currencies: {
    INR: { symbol: "₹", code: "INR", rate: 1 },
    USD: { symbol: "$", code: "USD", rate: 0.012 }
  },
  shippingNote: "Complimentary insured delivery on all signature editions",
  dispatchTimeline: "Handcrafted & dispatched within 3–5 business days",
  sizes: [
    {
      id: "studio-12",
      label: '12" Studio Edition',
      shortLabel: '12" Studio',
      diameter: "30 cm (12 in) × 6.5 cm depth",
      priceDeltaINR: 0,
      priceDeltaUSD: 0
    },
    {
      id: "gallery-16",
      label: '16" Gallery Statement',
      shortLabel: '16" Gallery',
      diameter: "40 cm (16 in) × 7.5 cm depth",
      priceDeltaINR: 1200,
      priceDeltaUSD: 15
    }
  ],
  lightingOptions: [
    {
      id: "battery-warm",
      label: "Warm Micro-LED (Battery Pack)",
      shortLabel: "Battery LED",
      priceDeltaINR: 0,
      priceDeltaUSD: 0
    },
    {
      id: "usb-dimmer",
      label: "Warm LED + USB Touch Dimmer",
      shortLabel: "USB Dimmer",
      priceDeltaINR: 450,
      priceDeltaUSD: 6
    }
  ]
};

const PRODUCTS = [
  {
    id: "emerald-conservatory",
    edition: "Edition 01",
    sku: "APX-CLK-01",
    name: "The Emerald Conservatory",
    subtitle: "Forest Green Botanical Study & Acoustic Den",
    category: "illuminated",
    badge: "Signature Bestseller",
    priceINR: 3899,
    priceUSD: 49,
    compareAtINR: 4699,
    compareAtUSD: 59,
    image: "assets/product-emerald-study.jpg",
    imageCropPos: "center center",
    accentHex: "#2A543B",
    shortDesc:
      "A deep forest-green circular shadow-box library illuminated by suspended warm Edison drops, featuring a miniature acoustic guitar, grandfather clock, apothecary chest, and over 50 hand-bound books.",
    fullDesc:
      "Crafted for quiet studies, reading corners, and living rooms that invite curiosity. Inside a satin-finished emerald wood frame, warm pendant bulbs cast golden reflections across neatly stacked volumes, vintage framed botanical art, ceramic planters, and a centered silent-sweep clock face.",
    highlights: [
      "Miniature acoustic guitar & 5 suspended warm-glow Edison drops",
      "3-drawer wooden apothecary chest, vintage radio & grandfather pendulum clock",
      "Over 50 individually placed leather-look miniature books & botanical pots",
      "Centered emerald square dial with crisp white hands & crimson sweep needle"
    ],
    specs: {
      frameMaterial: "Seasoned Pine & Engineered Wood Shadow-Box",
      finish: "Matte Botanical Emerald Green",
      movement: "High-Torque Silent Sweep Quartz (1× AA)",
      lighting: "Integrated 2700K Warm Micro-LED Pendants & Candles"
    }
  },
  {
    id: "burgundy-library",
    edition: "Edition 02",
    sku: "APX-CLK-02",
    name: "The Burgundy Library",
    subtitle: "Collector's Salon with Iconic Literary Spines",
    category: "literary",
    badge: "Collector's Choice",
    priceINR: 3699,
    priceUSD: 46,
    compareAtINR: 4499,
    compareAtUSD: 56,
    image: "assets/product-burgundy-library.jpg",
    imageCropPos: "50% 38%",
    accentHex: "#5D2935",
    shortDesc:
      "Rich burgundy shelving housing readable miniature editions of timeless classics, ornate baroque gold-framed artwork, a pleated table lamp, and filigree cathedral clock hands.",
    fullDesc:
      "An heirloom tribute to lifelong readers. Every shelf in this deep wine-plum cabinet displays finely printed miniature spines—from Pride & Prejudice and To Kill a Mockingbird to modern favorites—paired with gilded museum frames and antique-inspired white filigree hands.",
    highlights: [
      "Readable miniature classic book spines curated across 7 tiers",
      "Ornate baroque gold-framed library & portrait paintings",
      "Pleated linen miniature reading lamp & porcelain desk accents",
      "Ornate filigree cutout hour & minute hands with red second sweep"
    ],
    specs: {
      frameMaterial: "Hand-Finished Hardwood Rim & Multi-Tier Backing",
      finish: "Deep Heritage Burgundy Satin",
      movement: "Ultra-Quiet Non-Ticking Quartz Mechanism",
      lighting: "Optional Warm Halo Accent Upgrade Available"
    }
  },
  {
    id: "walnut-brick-parlor",
    edition: "Edition 03",
    sku: "APX-CLK-03",
    name: "The Walnut Brick Parlor",
    subtitle: "Dark Walnut Frame & Cozy Cream-Brick Hearth",
    category: "vintage",
    badge: "Artisan Heritage",
    priceINR: 3999,
    priceUSD: 51,
    compareAtINR: 4799,
    compareAtUSD: 62,
    image: "assets/product-walnut-parlor.jpg",
    imageCropPos: "center center",
    accentHex: "#5C3A24",
    shortDesc:
      "Framed in bold dark walnut over a textured cream-brick backdrop, styled with flickering taper candles, a vintage rotary phone, ceramic teapot set, woven radio, and twin amphora vases.",
    fullDesc:
      "Blending rustic cottage warmth with horological precision. The sculpted cream-brick interior creates rich architectural depth behind warm glowing candles, classic stacked books, a miniature mantel clock, and nostalgic parlor curios.",
    highlights: [
      "Hand-textured cream-brick interior wall with ivory shelving",
      "Miniature rotary dial telephone, woven-grille radio & floral teapot set",
      "Flickering candle glows, rose planter & twin glazed ceramic vases",
      "Textured dark-walnut center dial with precision tapering white hands"
    ],
    specs: {
      frameMaterial: "Sculpted Dark Walnut Outer Ring & Textured Brick Core",
      finish: "Warm Espresso Stain & Antique Cream",
      movement: "Whisper-Quiet Sweep Quartz Movement",
      lighting: "Warm Flicker-Effect Miniature Candles & Edison Glow"
    }
  }
];
