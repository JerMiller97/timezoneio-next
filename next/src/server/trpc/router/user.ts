import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { router, publicProcedure } from "../trpc";
import { personSchema } from "src/utils/person";

export const userRouter = router({
  /** A person plus the teams they belong to (sorted by name), or a NOT_FOUND error. */
  getById: publicProcedure.input(z.string()).query(async ({ ctx, input }) => {
    const user = await ctx.prisma.user.findUnique({
      where: { id: input },
      include: {
        teams: {
          select: { team: { select: { id: true, slug: true, name: true } } },
        },
      },
    });
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "Person not found" });
    const { teams, ...person } = user;
    return {
      ...person,
      teams: teams.map((t) => t.team).sort((a, b) => a.name.localeCompare(b.name)),
    };
  }),

  /** Update a person. The avatar color is only changed when one is provided. */
  update: publicProcedure
    .input(z.object({ id: z.string(), person: personSchema }))
    .mutation(({ ctx, input: { id, person } }) =>
      ctx.prisma.user.update({
        where: { id },
        data: {
          name: person.name,
          location: person.location,
          tz: person.tz,
          ...(person.lat !== undefined && person.long !== undefined
            ? { lat: person.lat, long: person.long }
            : {}),
          workStart: person.workStart,
          workEnd: person.workEnd,
          ...(person.avatarColor ? { avatarColor: person.avatarColor } : {}),
        },
      })
    ),
});
