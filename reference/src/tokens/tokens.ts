// Tray — design tokens as JS, mirroring tokens.css.
export const accents = {
  tangerine: { main: "#EF5B23", tint: "#FDDDCC", deep: "#A8390F", onMain: "#FFFFFF" },
  golden:    { main: "#FFBE1F", tint: "#FFF0C7", deep: "#6E4E00", onMain: "#1A1A1A" },
  teal:      { main: "#00818A", tint: "#CCEBED", deep: "#004E54", onMain: "#FFFFFF" },
  coral:     { main: "#FF7A96", tint: "#FFE0E7", deep: "#962841", onMain: "#1A1A1A" },
  sky:       { main: "#3D8BE0", tint: "#DCEAFA", deep: "#1F558F", onMain: "#FFFFFF" },
  avocado:   { main: "#8DB436", tint: "#E8F2D2", deep: "#475E14", onMain: "#1A1A1A" },
} as const;
export type AccentName = keyof typeof accents;

export const neutrals = {
  ink: "#1A1A1A", paper: "#FAF7F2", white: "#FFFFFF", surface: "#F1EDE6", line: "#E9E3DA",
  gray600: "#5B5954", gray500: "#66645F", gray400: "#B5B2AA", gray300: "#CFCCC4",
  charcoal: "#222222", charcoal2: "#2A2A2A", cocoa: "#4A2418",
} as const;

export const fonts = {
  display: '"Funnel Display", system-ui, sans-serif',
  sans: '"Funnel Sans", system-ui, sans-serif',
  mono: '"Google Sans Code", ui-monospace, monospace',
};
export const typeScale = { display: [96, 44, 32, 22], sans: [22, 18, 16, 14], mono: [12] };
export const space = [4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 112];
export const radius = { pill: 999, card: 28, image: 18, tile: 12 };
/** Order the 12 artwork cards cycle through when they bloom. */
export const bloomCycle: AccentName[] = ["tangerine", "teal", "golden", "sky", "avocado", "coral"];
