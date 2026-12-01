/**
 * Imports a team from a JSON file:  npm run db:import -- ../tools/data/cir-team.json
 *   { "team": { "name": "...", "slug": "..." },
 *     "people": [ { "name", "tz", "location", "lat", "long", "workStart"?, "workEnd"? } ] }
 * Safe to run again: it creates the team if missing, adds people who are not on it yet (matched by
 * name) and fills in a missing map pin. It never deletes or overwrites anything.
 * Keep real data files out of git (the repo's tools/ folder is ignored).
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

import { randomAvatarColor } from "../src/utils/avatar";
import { slugify } from "../src/utils/slug";

const fileSchema = z.object({
  team: z.object({ name: z.string().min(1), slug: z.string().min(1).optional() }),
  people: z.array(
    z.object({
      name: z.string().min(1),
      tz: z.string().min(1),
      location: z.string().nullish(),
      lat: z.number().min(-90).max(90).nullish(),
      long: z.number().min(-180).max(180).nullish(),
      workStart: z.number().int().min(0).max(1439).optional(),
      workEnd: z.number().int().min(1).max(1440).optional(),
    })
  ),
});

const prisma = new PrismaClient();

async function main() {
  const path = process.argv[2];
  if (!path) throw new Error("Usage: npm run db:import -- <file.json>");
  const { team: t, people } = fileSchema.parse(JSON.parse(readFileSync(path, "utf8")));

  const slug = t.slug ?? slugify(t.name);
  const team = await prisma.team.upsert({
    where: { slug },
    update: {},
    create: { slug, name: t.name },
  });
  const members = await prisma.teamMember.findMany({
    where: { teamId: team.id },
    include: { user: true },
  });

  let added = 0;
  let located = 0;
  for (const p of people) {
    const existing = members.find((m) => m.user.name === p.name)?.user;
    if (!existing) {
      await prisma.user.create({
        data: { ...p, avatarColor: randomAvatarColor(), teams: { create: { teamId: team.id } } },
      });
      added++;
    } else if ((existing.lat == null || existing.long == null) && p.lat != null && p.long != null) {
      await prisma.user.update({
        where: { id: existing.id },
        data: { lat: p.lat, long: p.long, location: existing.location ?? p.location ?? null },
      });
      located++;
    }
  }
  console.log(
    `Team "${team.name}" (/team/${team.slug}): ${added} people added, ${located} given a map pin, ` +
      `${people.length - added - located} unchanged.`
  );
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
