import { useEffect, useId, useState } from "react";

import { trpc } from "src/utils/trpc";

export type PickedCity = {
  label: string;
  timezone: string;
  lat: number;
  lng: number;
};

type Props = {
  id?: string;
  value: string;
  className?: string;
  placeholder?: string;
  /** The text changed by typing (any picked city's pin is no longer valid). */
  onTextChange: (text: string) => void;
  /** A suggestion was chosen. */
  onPick: (city: PickedCity) => void;
};

/** Location text box with offline city suggestions (ARIA combobox: arrows, Enter, Escape). */
export default function CityInput({ id, value, className, placeholder, onTextChange, onPick }: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState("");

  // Wait for a short pause in typing before asking the server.
  useEffect(() => {
    const t = setTimeout(() => setQuery(value), 200);
    return () => clearTimeout(t);
  }, [value]);

  const search = trpc.city.search.useQuery(query, {
    enabled: open && query.trim().length >= 2,
    keepPreviousData: true,
  });
  const options = open && query.trim().length >= 2 ? search.data ?? [] : [];

  const pick = (i: number) => {
    const c = options[i];
    if (!c) return;
    onPick({ label: c.label, timezone: c.timezone, lat: c.lat, lng: c.lng });
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        id={id}
        className={className}
        role="combobox"
        aria-expanded={open && options.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onTextChange(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && options.length) {
            e.preventDefault();
            setActive((a) => (a + 1) % options.length);
          } else if (e.key === "ArrowUp" && options.length) {
            e.preventDefault();
            setActive((a) => (a - 1 + options.length) % options.length);
          } else if (e.key === "Enter" && open && options.length) {
            e.preventDefault(); // pick the suggestion instead of submitting the form
            pick(active);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      <ul
        id={listId}
        role="listbox"
        hidden={options.length === 0}
        className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg"
      >
        {options.map((c, i) => (
          <li
            key={`${c.label}-${c.lat}-${c.lng}`}
            role="option"
            aria-selected={i === active}
            // mousedown (not click) so the input's blur doesn't close the list first
            onMouseDown={(e) => {
              e.preventDefault();
              pick(i);
            }}
            onMouseEnter={() => setActive(i)}
            className={
              "cursor-pointer px-3 py-2 text-sm " +
              (i === active ? "bg-sky-50 text-slate-900" : "text-slate-700")
            }
          >
            {c.label}
            <span className="ml-2 text-xs text-slate-400">{c.timezone}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
