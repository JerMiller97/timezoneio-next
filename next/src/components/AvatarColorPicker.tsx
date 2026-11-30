import { AVATAR_COLORS } from "src/utils/avatar";

type Props = {
  value?: string | null;
  onChange: (color: string) => void;
};

/** Swatch row for choosing an initials-avatar color. Used by the member edit form. */
export default function AvatarColorPicker({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Avatar color" className="flex flex-wrap gap-2">
      {AVATAR_COLORS.map((color) => {
        const selected = value?.toLowerCase() === color.toLowerCase();
        return (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={color}
            onClick={() => onChange(color)}
            className={`h-7 w-7 rounded-full ring-offset-2 ${
              selected ? "ring-2 ring-slate-700" : "hover:ring-2 hover:ring-slate-300"
            }`}
            style={{ backgroundColor: color }}
          />
        );
      })}
    </div>
  );
}
