/**
 * Initials shown when a person has no avatar image.
 * Port of legacy `person.jsx#getInitials`: all capital letters in the name
 * ("Tim Berners-Lee" -> "TBL"), else the first character upper-cased ("ada" -> "A").
 * Returns "?" when there is no usable name.
 */
export function getInitials(name: string | null | undefined): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return "?";
  const capitals = trimmed.replace(/[^A-Z]/g, "");
  return capitals || trimmed.charAt(0).toUpperCase();
}

/**
 * Font size (same unit as `diameter`) that keeps `initials` inside a circle: the preferred size
 * for short initials, smaller for long ones ("JNMS"), so the circle itself never has to grow.
 */
export function initialsFontSize(initials: string, diameter: number, preferred: number): number {
  const usable = diameter * 0.78; // leave a margin; the circle is narrower than its diameter off-centre
  return Math.min(preferred, usable / (Math.max(1, initials.length) * 0.7)); // capitals are about 0.7em wide
}

/** Palette offered for initials avatars (also the pool for random assignment). */
export const AVATAR_COLORS = [
  "#DC2626", // red
  "#EA580C", // orange
  "#D97706", // amber
  "#65A30D", // lime
  "#16A34A", // green
  "#0D9488", // teal
  "#0891B2", // cyan
  "#2563EB", // blue
  "#4F46E5", // indigo
  "#7C3AED", // violet
  "#C026D3", // fuchsia
  "#DB2777", // pink
] as const;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isValidAvatarColor(color: string): boolean {
  return HEX_COLOR.test(color);
}

/** Picks a palette color. Pass a custom `rng` (returning [0,1)) for deterministic tests. */
export function randomAvatarColor(rng: () => number = Math.random): string {
  const index = Math.min(
    AVATAR_COLORS.length - 1,
    Math.floor(rng() * AVATAR_COLORS.length)
  );
  return AVATAR_COLORS[index] as string;
}

/**
 * Stable fallback for people created before colors existed (`avatarColor` is null):
 * the same name always gets the same palette color.
 */
export function defaultAvatarColor(name: string | null | undefined): string {
  let hash = 0;
  for (const ch of name ?? "") {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] as string;
}

function luminance(hex: string): number {
  const channel = (start: number) => {
    const v = parseInt(hex.slice(start, start + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG contrast ratio between two "#rrggbb" colors (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number
  ];
  return (hi + 0.05) / (lo + 0.05);
}

const LIGHT_TEXT = "#FFFFFF";
const DARK_TEXT = "#111827";

/** White or near-black text, whichever is more readable on `background`. */
export function readableTextColor(background: string): string {
  return contrastRatio(background, LIGHT_TEXT) >=
    contrastRatio(background, DARK_TEXT)
    ? LIGHT_TEXT
    : DARK_TEXT;
}
