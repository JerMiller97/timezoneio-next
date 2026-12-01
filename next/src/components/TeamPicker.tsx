import { toggleSlug } from "src/utils/teams";

type TeamOption = { id: string; slug: string; name: string; _count: { members: number } };

type Props = {
  teams: TeamOption[];
  /** Slugs of the selected teams. */
  selected: string[];
  onChange: (slugs: string[]) => void;
};

/** Toggle chips for choosing one or more teams, plus "All" and "Clear". */
export default function TeamPicker({ teams, selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {teams.map((t) => {
        const on = selected.includes(t.slug);
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(toggleSlug(selected, t.slug))}
            className={
              "rounded-full px-3 py-1 text-sm font-semibold ring-1 transition " +
              (on
                ? "bg-sky-700 text-white ring-sky-700 hover:bg-sky-600"
                : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50")
            }
          >
            {t.name}{" "}
            <span className={on ? "text-sky-200" : "text-slate-400"}>{t._count.members}</span>
          </button>
        );
      })}
      {teams.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => onChange(teams.map((t) => t.slug))}
            className="px-2 text-sm font-semibold text-sky-700 hover:underline"
          >
            All
          </button>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="px-2 text-sm font-semibold text-sky-700 hover:underline"
            >
              Clear
            </button>
          )}
        </>
      )}
    </div>
  );
}
