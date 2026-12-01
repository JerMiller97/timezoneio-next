import { formatMinutes, MINUTES_PER_DAY } from "src/utils/workHours";
import { useClock } from "src/components/ClockProvider";

const STEP = 15;

type Props = {
  /** Minutes after local midnight (0-1440). */
  value: number;
  onChange: (minutes: number) => void;
  className?: string;
};

/**
 * Time-of-day picker in 15-minute steps. Unlike `<input type="time">` (which follows the
 * browser's locale), the labels follow the 12h/24h setting. An off-grid saved value is kept as an option.
 */
export default function TimeSelect({ value, onChange, className }: Props) {
  const { timeFormat } = useClock();
  const options: number[] = [];
  for (let m = 0; m <= MINUTES_PER_DAY; m += STEP) options.push(m);
  if (!options.includes(value)) options.push(value);
  options.sort((a, b) => a - b);

  return (
    <select className={className} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {options.map((m) => (
        <option key={m} value={m}>
          {formatMinutes(m, timeFormat)}
          {m === MINUTES_PER_DAY && timeFormat === "12h" ? " (end of day)" : ""}
        </option>
      ))}
    </select>
  );
}
