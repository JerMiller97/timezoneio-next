import { router } from "../trpc";
import { userRouter } from "./user";
import { teamRouter } from "./team";
import { cityRouter } from "./city";

export const appRouter = router({
  user: userRouter,
  team: teamRouter,
  city: cityRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
