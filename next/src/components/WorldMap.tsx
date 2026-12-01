import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { User } from "@prisma/client";
import world from "world-atlas/countries-50m.json";

import { getInitials, defaultAvatarColor, initialsFontSize, readableTextColor } from "src/utils/avatar";
import { MAP_HEIGHT, MAP_WIDTH, polygonsToPath, project } from "src/utils/projection";
import { polygonsOf, type Topology } from "src/utils/topo";
import { formatClock, utcOffsetLabel } from "src/utils/clock";
import { isWorkingAt } from "src/utils/workHours";
import { layoutBadges, type Box } from "src/utils/badgeLayout";
import { useClock } from "src/components/ClockProvider";

export type MapPerson = Pick<
  User,
  "id" | "name" | "tz" | "location" | "avatarColor" | "workStart" | "workEnd" | "lat" | "long"
>;

/** The whole world drawn once from the bundled data (no network, no tiles). */
const COUNTRIES_PATH = polygonsToPath(polygonsOf(world as unknown as Topology, "countries"));

const MAX_ZOOM = 12;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const Land = memo(function Land() {
  return (
    <path
      d={COUNTRIES_PATH}
      className="fill-slate-200 stroke-white"
      fillRule="evenodd"
      strokeWidth={0.6}
      vectorEffect="non-scaling-stroke"
      strokeLinejoin="round"
    />
  );
});

type View = { k: number; cx: number; cy: number };

/** Keeps the visible window inside the map. */
function fit({ k, cx, cy }: View): View {
  const w = MAP_WIDTH / k;
  const h = MAP_HEIGHT / k;
  return { k, cx: clamp(cx, w / 2, MAP_WIDTH - w / 2), cy: clamp(cy, h / 2, MAP_HEIGHT - h / 2) };
}

/**
 * Where a pointer is inside the drawn map as fractions (0-1) of the view window, and how many
 * map units one screen pixel covers. The svg is letterboxed ("meet") so the map keeps its shape.
 */
function pointerInMap(svg: SVGSVGElement, view: View, clientX: number, clientY: number) {
  const rect = svg.getBoundingClientRect();
  const w = MAP_WIDTH / view.k;
  const h = MAP_HEIGHT / view.k;
  const scale = Math.min(rect.width / w, rect.height / h); // pixels per map unit
  const drawnW = w * scale;
  const drawnH = h * scale;
  const fx = (clientX - rect.left - (rect.width - drawnW) / 2) / drawnW;
  const fy = (clientY - rect.top - (rect.height - drawnH) / 2) / drawnH;
  return { fx: clamp(fx, 0, 1), fy: clamp(fy, 0, 1), unitsPerPx: 1 / scale };
}

/** Zooms by `factor`, keeping the point at fraction (fx, fy) of the window where it is. */
function zoomAt(v: View, factor: number, fx: number, fy: number): View {
  const k = clamp(v.k * factor, 1, MAX_ZOOM);
  const w = MAP_WIDTH / v.k;
  const h = MAP_HEIGHT / v.k;
  const px = v.cx - w / 2 + fx * w;
  const py = v.cy - h / 2 + fy * h;
  const w2 = MAP_WIDTH / k;
  const h2 = MAP_HEIGHT / k;
  return fit({ k, cx: px - fx * w2 + w2 / 2, cy: py - fy * h2 + h2 / 2 });
}

/** People who share a spot are fanned out in a small circle so none is hidden. */
function placePins(people: MapPerson[], k: number) {
  const groups = new Map<string, MapPerson[]>();
  for (const p of people) {
    if (p.lat == null || p.long == null) continue;
    const key = `${p.lat.toFixed(1)},${p.long.toFixed(1)}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups.values()].flatMap((group) =>
    group.map((p, i) => {
      const [x, y] = project(p.long as number, p.lat as number);
      const radius = group.length > 1 ? (12 + group.length * 1.5) / k : 0;
      const angle = (2 * Math.PI * i) / group.length - Math.PI / 2;
      return { person: p, x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
    })
  );
}

type Pin = ReturnType<typeof placePins>[number];

type BadgeInfo = { tz: string; pins: Pin[]; time: string; sub: string; w: number; h: number };

/** Text and size for one timezone's label: the time there, who (a name or a head count) and the UTC offset. */
function badgeInfo(tz: string, pins: Pin[], shown: Date, timeFormat: "12h" | "24h", k: number): BadgeInfo {
  const first = pins[0] as Pin;
  const time = formatClock(shown, tz, timeFormat);
  const who = pins.length === 1 ? shortName(first.person.name) : `${pins.length} people`;
  const offset = utcOffsetLabel(shown, tz);
  const sub = offset ? `${who} · ${offset}` : who;
  const w = Math.max(time.length * TIME_SIZE * 0.62, sub.length * SUB_SIZE * 0.56) / k + (PAD_X * 2) / k;
  const h = (PAD_Y * 2 + TIME_SIZE + SUB_SIZE * 1.3) / k;
  return { tz, pins, time, sub, w, h };
}

const TIME_SIZE = 8;
const SUB_SIZE = 5.5;
const PAD_X = 4;
const PAD_Y = 3;

/** One label per timezone, drawn where the layout put it; a dashed line ties it to its pins when it is not right under them. */
function TimeBadge({ info, box, k }: { info: BadgeInfo; box: Box; k: number }) {
  const { tz, pins, time, sub } = info;
  const names = pins.map((p) => p.person.name ?? "?").join(", ");
  const bx = box.x + box.w / 2;
  const by = box.y + box.h / 2;
  const timeSize = TIME_SIZE / k;
  const subSize = SUB_SIZE / k;
  const padY = PAD_Y / k;
  return (
    <g>
      {pins.map((p) => (
        <line
          key={p.person.id}
          x1={bx}
          y1={by}
          x2={p.x}
          y2={p.y}
          stroke="#94a3b8"
          strokeWidth={0.8 / k}
          strokeDasharray={`${2 / k} ${2 / k}`}
        />
      ))}
      <g transform={`translate(${box.x} ${box.y})`}>
        <title>{`${time} (${tz}): ${names}`}</title>
        <rect width={box.w} height={box.h} rx={3 / k} fill="white" fillOpacity={0.94} stroke="#cbd5e1" strokeWidth={0.8 / k} />
        <text x={box.w / 2} y={padY + timeSize * 0.8} textAnchor="middle" fontSize={timeSize} fontWeight={700} fill="#0f172a">
          {time}
        </text>
        <text x={box.w / 2} y={padY + timeSize + subSize * 1.05} textAnchor="middle" fontSize={subSize} fill="#475569">
          {sub}
        </text>
      </g>
    </g>
  );
}

function shortName(name: string | null): string {
  const n = (name ?? "").trim();
  return n.length > 14 ? `${n.slice(0, 13)}…` : n || "?";
}

/** Offline world map: drag to pan, scroll or use the buttons to zoom, click a pin for the person. */
export default function WorldMap({
  people,
  offsetMinutes = 0,
}: {
  people: MapPerson[];
  /** Show the time this many minutes from now (the time slider). */
  offsetMinutes?: number;
}) {
  const { now: liveNow, timeFormat } = useClock();
  const now = new Date(liveNow.getTime() + offsetMinutes * 60_000);
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<View>({ k: 1, cx: MAP_WIDTH / 2, cy: MAP_HEIGHT / 2 });
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);

  // React's onWheel is passive, so the page would scroll too; attach a non-passive listener.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setView((v) => {
        const { fx, fy } = pointerInMap(svg, v, e.clientX, e.clientY);
        return zoomAt(v, Math.exp(-e.deltaY * 0.0015), fx, fy);
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, []);

  const w = MAP_WIDTH / view.k;
  const h = MAP_HEIGHT / view.k;
  const pins = placePins(people, view.k);
  const r = 8 / view.k;
  const byZone = new Map<string, Pin[]>();
  for (const pin of pins) {
    byZone.set(pin.person.tz, [...(byZone.get(pin.person.tz) ?? []), pin]);
  }

  const infos = [...byZone].map(([tz, zonePins]) => badgeInfo(tz, zonePins, now, timeFormat, view.k));
  const pinBoxes: Box[] = pins.map((p) => ({ x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 }));
  const boxes = layoutBadges(
    infos.map(({ tz, pins: zp, w, h }) => {
      const minX = Math.min(...zp.map((p) => p.x)) - r;
      const maxX = Math.max(...zp.map((p) => p.x)) + r;
      const minY = Math.min(...zp.map((p) => p.y)) - r;
      const maxY = Math.max(...zp.map((p) => p.y)) + r;
      return {
        id: tz,
        cx: zp.reduce((sum, p) => sum + p.x, 0) / zp.length,
        top: maxY + 3 / view.k,
        w,
        h,
        pins: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
      };
    }),
    pinBoxes,
    3 / view.k
  );

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        viewBox={`${view.cx - w / 2} ${view.cy - h / 2} ${w} ${h}`}
        className="block h-full w-full touch-none select-none bg-sky-50"
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="World map of where people are"
        style={{ cursor: view.k > 1 ? "grab" : "default" }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          const svg = svgRef.current;
          if (!d || !svg) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (!d.moved && Math.hypot(dx, dy) > 3) {
            d.moved = true;
            // Capture only once it is a real drag, so a plain click still reaches a pin.
            svg.setPointerCapture(e.pointerId);
          }
          if (d.moved) {
            const { unitsPerPx } = pointerInMap(svg, view, e.clientX, e.clientY);
            setView((v) => fit({ ...v, cx: d.cx - dx * unitsPerPx, cy: d.cy - dy * unitsPerPx }));
          }
        }}
        onPointerUp={() => {
          // Keep `moved` until the click that follows a drag has been swallowed.
          setTimeout(() => (drag.current = null), 0);
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.preventDefault();
        }}
      >
        <Land />
        {infos.map((info) => {
          const box = boxes.get(info.tz);
          return box && <TimeBadge key={info.tz} info={info} box={box} k={view.k} />;
        })}
        {pins.map(({ person: p, x, y }) => {
          const color = p.avatarColor ?? defaultAvatarColor(p.name);
          const working = isWorkingAt(now, p.tz, p.workStart, p.workEnd);
          const initials = getInitials(p.name);
          return (
            <Link key={p.id} href={`/person/${p.id}`} aria-label={p.name ?? "Person"}>
              <g transform={`translate(${x} ${y})`} className="cursor-pointer">
                <title>{`${p.name ?? ""}${p.location ? ` (${p.location})` : ""}${working ? " - in working hours" : ""}`}</title>
                <circle
                  r={r}
                  fill={color}
                  stroke={working ? "#10b981" : "#ffffff"}
                  strokeWidth={(working ? 2.5 : 1.5) / view.k}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={initialsFontSize(initials, 16, 7) / view.k}
                  fontWeight={600}
                  fill={readableTextColor(color)}
                  className="pointer-events-none"
                >
                  {initials}
                </text>
              </g>
            </Link>
          );
        })}
      </svg>

      <div className="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-md bg-white shadow ring-1 ring-slate-300">
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => setView((v) => zoomAt(v, 1.5, 0.5, 0.5))}
          className="h-8 w-8 text-lg font-semibold text-slate-700 hover:bg-slate-100"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => setView((v) => zoomAt(v, 1 / 1.5, 0.5, 0.5))}
          className="h-8 w-8 border-t border-slate-200 text-lg font-semibold text-slate-700 hover:bg-slate-100"
        >
          −
        </button>
        <button
          type="button"
          aria-label="Reset view"
          onClick={() => setView({ k: 1, cx: MAP_WIDTH / 2, cy: MAP_HEIGHT / 2 })}
          className="h-8 w-8 border-t border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          1:1
        </button>
      </div>
    </div>
  );
}
