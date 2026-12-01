import { describe, expect, it } from "vitest";

import { layoutBadges, type BadgeItem, type Box } from "src/utils/badgeLayout";

const hit = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const item = (id: string, cx: number, y: number): BadgeItem => ({
  id,
  cx,
  top: y + 11,
  w: 40,
  h: 18,
  pins: { x: cx - 8, y: y - 8, w: 16, h: 16 },
});

describe("layoutBadges", () => {
  it("keeps a lone badge under its pins", () => {
    const a = item("a", 100, 100);
    const box = layoutBadges([a], [a.pins], 2).get("a");
    expect(box).toEqual({ x: 80, y: 111, w: 40, h: 18 });
  });

  it("never overlaps badges whose default spots collide", () => {
    const items = [item("a", 100, 100), item("b", 110, 104), item("c", 105, 108), item("d", 98, 102)];
    const out = layoutBadges(items, items.map((i) => i.pins), 2);
    const boxes = items.map((i) => out.get(i.id) as Box);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) expect(hit(boxes[i] as Box, boxes[j] as Box)).toBe(false);
    }
  });

  it("keeps badges off pins", () => {
    const items = [item("a", 100, 100), item("b", 100, 125)]; // b's pin sits where a's badge would go
    const out = layoutBadges(items, items.map((i) => i.pins), 2);
    for (const i of items) {
      for (const o of items) expect(hit(out.get(i.id) as Box, o.pins)).toBe(false);
    }
  });
});
