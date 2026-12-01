export type Box = { x: number; y: number; w: number; h: number };

export type BadgeItem = {
  id: string;
  /** Preferred position: horizontal centre and the top edge when sitting right under the pins. */
  cx: number;
  top: number;
  w: number;
  h: number;
  /** Bounding box of the group's pins (the badge also tries above and beside them). */
  pins: Box;
};

const overlaps = (a: Box, b: Box, gap: number) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/**
 * Places badges so none overlaps another badge or a pin (`obstacles`). Each badge prefers its
 * default spot under its pins, then tries above, beside and progressively further away, taking
 * the first free spot. Returns the box for each id. Deterministic: items are placed in id order
 * of their default position (top to bottom, left to right).
 */
export function layoutBadges(items: BadgeItem[], obstacles: Box[], gap: number): Map<string, Box> {
  const placed: Box[] = [];
  const result = new Map<string, Box>();
  const order = [...items].sort((a, b) => a.top - b.top || a.cx - b.cx || a.id.localeCompare(b.id));

  for (const item of order) {
    const { w, h, pins } = item;
    const step = h + gap;
    const midY = pins.y + pins.h / 2 - h / 2;
    const candidates: Box[] = [];
    for (let n = 0; n <= 10; n++) {
      candidates.push({ x: item.cx - w / 2, y: item.top + n * step, w, h }); // below
      candidates.push({ x: item.cx - w / 2, y: pins.y - gap - h - n * step, w, h }); // above
      candidates.push({ x: pins.x + pins.w + gap + n * (w + gap) * 0.25, y: midY + n * step * 0.5, w, h }); // right
      candidates.push({ x: pins.x - gap - w - n * (w + gap) * 0.25, y: midY - n * step * 0.5, w, h }); // left
    }
    const free = candidates.find(
      (c) => !placed.some((p) => overlaps(c, p, gap)) && !obstacles.some((o) => overlaps(c, o, gap / 2))
    );
    // Crowded beyond all candidates: fall back to the default spot.
    const box = free ?? { x: item.cx - w / 2, y: item.top, w, h };
    placed.push(box);
    result.set(item.id, box);
  }
  return result;
}
