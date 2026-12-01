import { z } from "zod";

import { router, publicProcedure } from "../trpc";
import { getCityIndex } from "src/server/cities";
import { cityLabel, searchCities } from "src/utils/cities";

export const cityRouter = router({
  /** Offline city autocomplete: up to 8 matches with a display label, timezone and coordinates. */
  search: publicProcedure
    .input(z.string().max(100))
    .query(({ input }) =>
      searchCities(getCityIndex(), input).map((city) => ({ ...city, label: cityLabel(city) }))
    ),
});
