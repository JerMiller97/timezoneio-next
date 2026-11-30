import { router } from "../trpc";
import { userRouter } from "./user";
import { teamRouter } from "./team";

export const appRouter = router({
  user: userRouter,
  team: teamRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
