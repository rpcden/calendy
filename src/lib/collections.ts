export type CollectionSlug = "cricketers" | "marvel";

export type CollectionVisual = {
  pageBg: string;
  heroBg: string;
  heroAccent: string;
  heroInk: string;
  heroMuted: string;
  accent: string;
  accent2: string;
  cardBg: string;
  grainOpacity: number;
};

export type Collection = {
  slug: CollectionSlug;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  longDescription: string;
  exploreLabel: string;
  teaserLine: string;
  productSlugs: string[];
  visual: CollectionVisual;
  /** Original artwork only — no athlete or franchise character likenesses. */
  legalNote: string;
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "cricketers",
    name: "Cricketers",
    eyebrow: "Collection 01",
    headline: "The pitch, the floodlights, the whole season.",
    description:
      "Sport-inspired calendars built around pitch geometry, seam lines and night-match energy. Original graphics — no player likenesses.",
    longDescription:
      "The VK Edition 2027 Journey Edition is a premium wall calendar for anyone who follows cricket. Choose from two sizes and Matte or Glossy finishes, with 18% pre-order pricing before launch.",
    exploreLabel: "Explore Cricketers",
    teaserLine: "Greens, whites and floodlight gold.",
    productSlugs: ["stadium-lights", "cover-drive", "night-league", "cap-session"],
    visual: {
      pageBg: "#071a12",
      heroBg: "linear-gradient(165deg, #0b3d2c 0%, #071a12 55%, #0d1030 100%)",
      heroAccent: "#e4ff3a",
      heroInk: "#f3eee3",
      heroMuted: "#9bc4b0",
      accent: "#2f9b55",
      accent2: "#ff6a1a",
      cardBg: "#0f4a36",
      grainOpacity: 0.12,
    },
    legalNote: "Original Calendy artwork. Not affiliated with teams, players or leagues.",
  },
  {
    slug: "marvel",
    name: "Marvel",
    eyebrow: "Collection 02",
    headline: "Panels, power bursts and midnight city glow.",
    description:
      "Cinematic, comic-book energy with halftone bursts and heroic colour. Inspired by the genre — not official Marvel merchandise.",
    longDescription:
      "Four calendars for fans of bold panels and superscale stories. Think reactor rings, skyline silhouettes and action-line typography — all drawn in-house. No copyrighted characters. Same Calendy print quality and holiday grid as the main range.",
    exploreLabel: "Explore Marvel",
    teaserLine: "Crimson, cobalt and comic halftone.",
    productSlugs: ["power-core", "skyline-sentinel", "comic-burst", "mask-motion"],
    visual: {
      pageBg: "#0a0e1c",
      heroBg: "linear-gradient(145deg, #1a0508 0%, #0d1030 40%, #0a1a4a 100%)",
      heroAccent: "#ff2e93",
      heroInk: "#f3eee3",
      heroMuted: "#a8b4d9",
      accent: "#e8283a",
      accent2: "#2f5bff",
      cardBg: "#141845",
      grainOpacity: 0.14,
    },
    legalNote: "Original superhero-genre artwork. Not Marvel official product.",
  },
];

export function getCollection(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function getAllCollectionSlugs() {
  return COLLECTIONS.map((c) => c.slug);
}
