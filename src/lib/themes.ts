export type Theme = {
  id: string;
  name: string;
  /** colour of the printed sheet under the date grid */
  paper: string;
  ink: string;
  muted: string;
  accent: string;
  /** art[0] is the artwork background, the rest are shape colours */
  art: [string, string, string, string];
  /** backdrop behind the product on cards and product pages */
  panel: string;
};

export const THEMES: Theme[] = [
  {
    id: "tidal",
    name: "Tidal",
    paper: "#f3eee3",
    ink: "#0d1030",
    muted: "#6b6a80",
    accent: "#ff6a1a",
    art: ["#2f5bff", "#0d1030", "#ff6a1a", "#f3eee3"],
    panel: "#e4ff3a",
  },
  {
    id: "afterglow",
    name: "Afterglow",
    paper: "#2a1252",
    ink: "#f3eee3",
    muted: "#a99ac9",
    accent: "#e4ff3a",
    art: ["#2a1252", "#ff2e93", "#ff6a1a", "#e4ff3a"],
    panel: "#2f5bff",
  },
  {
    id: "monolith",
    name: "Monolith",
    paper: "#f3eee3",
    ink: "#1a1a24",
    muted: "#77757f",
    accent: "#ff2e93",
    art: ["#1a1a24", "#e4ff3a", "#2f5bff", "#f3eee3"],
    panel: "#ff2e93",
  },
  {
    id: "static",
    name: "Static",
    paper: "#e4ff3a",
    ink: "#2a1252",
    muted: "#5a4a2a",
    accent: "#ff2e93",
    art: ["#3a1a6e", "#e4ff3a", "#ff2e93", "#2f5bff"],
    panel: "#ff6a1a",
  },
  {
    id: "ember",
    name: "Ember",
    paper: "#1a1a24",
    ink: "#f3eee3",
    muted: "#9a98a8",
    accent: "#ff6a1a",
    art: ["#ff6a1a", "#ff2e93", "#0d1030", "#e4ff3a"],
    panel: "#3a1a6e",
  },
  {
    id: "orbit",
    name: "Orbit",
    paper: "#f3eee3",
    ink: "#0d1030",
    muted: "#6b6a80",
    accent: "#2f5bff",
    art: ["#0d1030", "#e4ff3a", "#2f5bff", "#ff2e93"],
    panel: "#ff6a1a",
  },
  {
    id: "pitch",
    name: "Pitch",
    paper: "#f3eee3",
    ink: "#0d1030",
    muted: "#5a7a68",
    accent: "#ff6a1a",
    art: ["#0b3d2c", "#2f9b55", "#e4ff3a", "#f3eee3"],
    panel: "#2f9b55",
  },
  {
    id: "crease",
    name: "Crease",
    paper: "#f7f2e8",
    ink: "#0d1030",
    muted: "#7a7060",
    accent: "#c62828",
    art: ["#f7f2e8", "#c62828", "#0d1030", "#ff6a1a"],
    panel: "#e4ff3a",
  },
  {
    id: "floodlight",
    name: "Floodlight",
    paper: "#0b3d2c",
    ink: "#f3eee3",
    muted: "#9bc4b0",
    accent: "#e4ff3a",
    art: ["#071a12", "#e4ff3a", "#ff6a1a", "#2f9b55"],
    panel: "#071a12",
  },
  {
    id: "trophy",
    name: "Trophy",
    paper: "#1a1a24",
    ink: "#f3eee3",
    muted: "#9a98a8",
    accent: "#e4ff3a",
    art: ["#1a1a24", "#e4ff3a", "#ff6a1a", "#f3eee3"],
    panel: "#0b3d2c",
  },
  {
    id: "powercore",
    name: "Power Core",
    paper: "#141845",
    ink: "#f3eee3",
    muted: "#a8b4d9",
    accent: "#e8283a",
    art: ["#0a0e1c", "#e8283a", "#2f5bff", "#e4ff3a"],
    panel: "#0d1030",
  },
  {
    id: "sentinel",
    name: "Sentinel",
    paper: "#0d1030",
    ink: "#f3eee3",
    muted: "#a8b4d9",
    accent: "#e8283a",
    art: ["#0d1030", "#2f5bff", "#e8283a", "#f3eee3"],
    panel: "#1a0508",
  },
  {
    id: "comicburst",
    name: "Comic Burst",
    paper: "#e4ff3a",
    ink: "#1a0508",
    muted: "#5a4a2a",
    accent: "#e8283a",
    art: ["#e4ff3a", "#e8283a", "#2f5bff", "#1a0508"],
    panel: "#e8283a",
  },
  {
    id: "maskmotion",
    name: "Mask & Motion",
    paper: "#0a0e1c",
    ink: "#f3eee3",
    muted: "#a8b4d9",
    accent: "#ff2e93",
    art: ["#0a0e1c", "#ff2e93", "#2f5bff", "#e8283a"],
    panel: "#141845",
  },
];

export function getTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
