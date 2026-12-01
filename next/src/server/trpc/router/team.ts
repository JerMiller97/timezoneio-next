import { z } from "zod";
import { Prisma } from "@prisma/client";
import { TRPCError } from "@trpc/server";

import { router, publicProcedure } from "../trpc";
import { groupByTimezones } from "src/utils/transform";
import { slugify, uniqueSlug } from "src/utils/slug";
import { personSchema } from "src/utils/person";
import { randomAvatarColor } from "src/utils/avatar";
import { MAX_COMPARED_TEAMS, mergePeople } from "src/utils/teams";

const teamSummary = {
  id: true,
  slug: true,
  name: true,
  _count: { select: { members: true } },
} satisfies Prisma.TeamSelect;

export const teamRouter = router({
  /** All teams, for the homepage. */
  list: publicProcedure.query(({ ctx }) =>
    ctx.prisma.team.findMany({ orderBy: { name: "asc" }, select: teamSummary })
  ),

  /**
   * Create a team. Like the legacy app, if teams with a similar name already exist
   * nothing is created and they are returned so the user can confirm
   * (`allowDuplicateName: true`).
   */
  create: publicProcedure
    .input(
      z.object({
        name: z.string().trim().min(1, "Please provide a name").max(100),
        allowDuplicateName: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!input.allowDuplicateName) {
        const similar = await ctx.prisma.team.findMany({
          where: { name: { contains: input.name } },
          orderBy: { name: "asc" },
          select: teamSummary,
        });
        if (similar.length) return { status: "similar" as const, teams: similar };
      }

      const base = slugify(input.name);
      // Retry if someone else grabbed the slug between the lookup and the insert.
      for (let attempt = 0; attempt < 5; attempt++) {
        const taken = await ctx.prisma.team.findMany({
          where: { slug: { startsWith: base } },
          select: { slug: true },
        });
        const slug = uniqueSlug(base, taken.map((t) => t.slug));
        try {
          const team = await ctx.prisma.team.create({
            data: { name: input.name, slug },
            select: { id: true, slug: true, name: true },
          });
          return { status: "created" as const, team };
        } catch (e) {
          const isSlugClash =
            e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2002";
          if (!isSlugClash) throw e;
        }
      }
      throw new TRPCError({
        code: "CONFLICT",
        message: "Could not find a free URL for this team. Try another name.",
      });
    }),

  /** Rename a team. The slug (URL) stays the same. */
  rename: publicProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().trim().min(1, "Please provide a name").max(100),
      })
    )
    .mutation(({ ctx, input }) =>
      ctx.prisma.team.update({
        where: { id: input.id },
        data: { name: input.name },
        select: { id: true, slug: true, name: true },
      })
    ),

  /** Delete a team and any people who then belong to no team. */
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.$transaction([
        ctx.prisma.team.delete({ where: { id: input.id } }),
        ctx.prisma.user.deleteMany({ where: { teams: { none: {} } } }),
      ]);
    }),

  /** Create a person and add them to a team. Gets a random avatar color unless one is given. */
  addMember: publicProcedure
    .input(z.object({ teamId: z.string(), person: personSchema }))
    .mutation(({ ctx, input: { teamId, person } }) =>
      ctx.prisma.user.create({
        data: {
          name: person.name,
          location: person.location,
          tz: person.tz,
          lat: person.lat ?? null,
          long: person.long ?? null,
          workStart: person.workStart,
          workEnd: person.workEnd,
          avatarColor: person.avatarColor ?? randomAvatarColor(),
          teams: { create: { teamId } },
        },
      })
    ),

  /** People who are not on this team yet (for adding someone who is already on another team). */
  otherPeople: publicProcedure
    .input(z.object({ teamId: z.string() }))
    .query(({ ctx, input }) =>
      ctx.prisma.user.findMany({
        where: { teams: { none: { teamId: input.teamId } } },
        orderBy: { name: "asc" },
        include: { teams: { include: { team: { select: { name: true } } } } },
      })
    ),

  /** Put an existing person on another team. They stay one person, shown once everywhere. */
  addExistingMember: publicProcedure
    .input(z.object({ teamId: z.string(), userId: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.prisma.teamMember.upsert({
        where: { teamId_userId: { teamId: input.teamId, userId: input.userId } },
        create: { teamId: input.teamId, userId: input.userId },
        update: {},
      })
    ),

  /** Remove a person from a team; people left on no team are deleted. */
  removeMember: publicProcedure
    .input(z.object({ teamId: z.string(), userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.$transaction([
        ctx.prisma.teamMember.deleteMany({
          where: { teamId: input.teamId, userId: input.userId },
        }),
        ctx.prisma.user.deleteMany({ where: { teams: { none: {} } } }),
      ]);
    }),

  /**
   * Several teams at once, for the compare view. People on more than one of the teams
   * appear once. Unknown slugs are reported in `missing`; if none exist the call fails.
   */
  getMany: publicProcedure
    .input(z.array(z.string().min(1)).min(1).max(MAX_COMPARED_TEAMS))
    .query(async ({ ctx, input }) => {
      const found = await ctx.prisma.team.findMany({
        where: { slug: { in: input } },
        include: { members: { include: { user: true } } },
      });
      if (found.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "No matching teams found" });
      }
      // Keep the order the caller asked for.
      const ordered = input.flatMap((slug) => found.filter((t) => t.slug === slug));
      const people = mergePeople(ordered.map((t) => t.members.map((m) => m.user)));
      return {
        teams: ordered.map((t) => ({ id: t.id, slug: t.slug, name: t.name })),
        missing: input.filter((slug) => !found.some((t) => t.slug === slug)),
        people,
        timezones: groupByTimezones(people),
      };
    }),

  getBySlug: publicProcedure.input(z.string()).query(async ({ ctx, input }) => {
    const team = await ctx.prisma.team.findUnique({
      where: { slug: input },
      include: { members: { include: { user: true } } },
    });

    if (!team) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Team not found" });
    }

    const people = team.members.map((m) => m.user);
    return {
      id: team.id,
      slug: team.slug,
      name: team.name,
      people,
      timezones: groupByTimezones(people),
    };
  }),
});
