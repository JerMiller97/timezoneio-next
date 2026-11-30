import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DEFAULT_TIME_FORMAT, TIME_FORMAT_STORAGE_KEY } from "src/config/display";
import { isTimeFormat, type TimeFormat } from "src/utils/clock";

type ClockContextValue = {
  /** The current time, refreshed every second. */
  now: Date;
  timeFormat: TimeFormat;
  setTimeFormat: (format: TimeFormat) => void;
};

const ClockContext = createContext<ClockContextValue>({
  now: new Date(),
  timeFormat: DEFAULT_TIME_FORMAT,
  setTimeFormat: () => undefined,
});

/** One shared ticking clock and the 12h/24h display setting for the whole app. */
export function ClockProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => new Date());
  const [timeFormat, setFormatState] = useState<TimeFormat>(DEFAULT_TIME_FORMAT);

  // Check twice a second but only re-render when the displayed second changes.
  useEffect(() => {
    let lastSecond = Math.floor(Date.now() / 1000);
    const timer = setInterval(() => {
      const second = Math.floor(Date.now() / 1000);
      if (second !== lastSecond) {
        lastSecond = second;
        setNow(new Date());
      }
    }, 250);
    return () => clearInterval(timer);
  }, []);

  // Read the saved choice after mount so server and client render the same first paint.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TIME_FORMAT_STORAGE_KEY);
      if (isTimeFormat(saved)) setFormatState(saved);
    } catch {
      /* storage unavailable: keep the default */
    }
  }, []);

  const value = useMemo<ClockContextValue>(
    () => ({
      now,
      timeFormat,
      setTimeFormat: (format) => {
        setFormatState(format);
        try {
          window.localStorage.setItem(TIME_FORMAT_STORAGE_KEY, format);
        } catch {
          /* ignore */
        }
      },
    }),
    [now, timeFormat]
  );

  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
}

export const useClock = () => useContext(ClockContext);
