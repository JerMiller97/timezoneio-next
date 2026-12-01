export type TeamView = "map" | "columns";

const options: { value: TeamView; label: string }[] = [
  { value: "map", label: "Map" },
  { value: "columns", label: "Timezones" },
];

/** Two-way switch between the map and the timezone columns. */
export default function ViewToggle({
  value,
  onChange,
}: {
  value: TeamView;
  onChange: (view: TeamView) => void;
}) {
  return (
    <div role="group" aria-label="View" className="inline-flex overflow-hidden rounded-lg ring-1 ring-slate-300">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={
            "px-3 py-1.5 text-sm font-semibold " +
            (value === o.value ? "bg-sky-700 text-white" : "bg-white text-slate-700 hover:bg-slate-50")
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
