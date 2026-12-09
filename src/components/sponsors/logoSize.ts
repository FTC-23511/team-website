import type { Sponsor } from '../../data/home';

// One rule sizes every sponsor logo, on the home page's logo wall and on the Sponsors page, so a logo's size always
// says its tier: each tier is a step smaller than the one above it (Platinum xl, Diamond l, Gold m, Silver s,
// Bronze xs). SIDE is the height, in px on the home wall, of a square mark in that tier. A wider mark is drawn
// shorter and wider, height = side / ratio^0.42, so a long wordmark and a square badge in the same tier carry about
// the same weight, and a logo's `optical` corrects for artwork that reads lighter or heavier than its box.
const SIDE = { xl: 168, l: 118, m: 84, s: 62, xs: 48 } as const;
const EXP = 0.42;
// The Sponsors page draws the same marks at this fraction of their home-wall size, in rem.
const PAGE_SCALE = 0.85;

export type LogoTier = keyof typeof SIDE;

/** A logo's size on the home page's logo wall, in px. */
export function wallSize(s: Sponsor, tier: LogoTier) {
  const height = (SIDE[tier] * (s.optical ?? 1)) / Math.pow(s.ratio, EXP);
  return { width: Math.round(height * s.ratio), height: Math.round(height) };
}

/** A logo's size on the Sponsors page, in rem: its home-wall size scaled to the page, times its own `grow`. */
export function logoSize(s: Sponsor, tier: LogoTier) {
  const height = ((SIDE[tier] * (s.optical ?? 1)) / Math.pow(s.ratio, EXP)) * PAGE_SCALE * (s.grow ?? 1) / 16;
  return { width: +(height * s.ratio).toFixed(3), height: +height.toFixed(3) };
}
