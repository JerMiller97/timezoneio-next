/**
 * Display settings. Change the defaults here; a viewer's own choice (the 12h/24h toggle
 * in the top-right corner) is remembered in their browser and wins over the default.
 */
import type { TimeFormat } from "src/utils/clock";

/** How clock times are shown: "12h" -> "3:05 pm", "24h" -> "15:05". */
export const DEFAULT_TIME_FORMAT: TimeFormat = "12h";

export const TIME_FORMAT_STORAGE_KEY = "timezoneio.timeFormat";
