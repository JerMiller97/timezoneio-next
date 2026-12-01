import { useState, type ReactNode } from "react";

import Nav from "src/components/Nav";
import TimeSlider from "src/components/TimeSlider";
import WorldMap, { type MapPerson } from "src/components/WorldMap";

type Props = {
  people: MapPerson[];
  /** Shown in the header next to the logo (e.g. the team name). */
  navTeam?: string;
  /** Floating panel at the top left, under the header. */
  panel?: ReactNode;
  /** Floating panel at the bottom left. */
  footer?: ReactNode;
};

/** The map fills the whole window; the header and any panels float on top of it. */
export default function MapStage({ people, navTeam, panel, footer }: Props) {
  const [offset, setOffset] = useState(0);
  return (
    <div className="fixed inset-0 overflow-hidden bg-sky-50">
      <WorldMap people={people} offsetMinutes={offset} />
      {/* The overlay ignores the pointer except where a child opts in, so the map stays draggable. */}
      <div className="pointer-events-none absolute inset-0 flex flex-col">
        <div className="pointer-events-auto bg-white/85 pb-3 backdrop-blur">
          <Nav team={navTeam} />
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 p-4">
          <div>
            {panel && (
              <div className="pointer-events-auto max-w-xl rounded-xl bg-white/90 p-4 shadow-lg ring-1 ring-slate-200 backdrop-blur">
                {panel}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-3">
            {footer && (
              <div className="pointer-events-auto max-w-xl rounded-xl bg-white/90 p-3 text-sm text-slate-600 shadow-lg ring-1 ring-slate-200 backdrop-blur">
                {footer}
              </div>
            )}
            <div className="pointer-events-auto max-w-2xl rounded-xl bg-white/90 p-3 shadow-lg ring-1 ring-slate-200 backdrop-blur">
              <TimeSlider offset={offset} onChange={setOffset} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
