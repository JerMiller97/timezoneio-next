import { PrismaClient } from "@prisma/client";

import { randomAvatarColor } from "../src/utils/avatar";

const prisma = new PrismaClient();

const people = [
  { name: "Ada Lovelace", tz: "Europe/London", location: "London, UK", lat: 51.51, long: -0.13 },
  { name: "Grace Hopper", tz: "America/New_York", location: "New York, NY", lat: 40.71, long: -74.01 },
  { name: "Linus Torvalds", tz: "America/Los_Angeles", location: "Portland, OR", lat: 45.52, long: -122.68 },
  { name: "Margaret Hamilton", tz: "America/New_York", location: "Boston, MA", lat: 42.36, long: -71.06 },
  { name: "Yukihiro Matsumoto", tz: "Asia/Tokyo", location: "Tokyo, Japan", lat: 35.69, long: 139.69 },
  { name: "Anita Borg", tz: "Australia/Sydney", location: "Sydney, Australia", lat: -33.87, long: 151.21 },
  { name: "Tim Berners-Lee", tz: "Europe/Zurich", location: "Geneva, Switzerland", lat: 46.2, long: 6.14 },
  {
    name: "Radia Perlman",
    tz: "Asia/Kolkata",
    location: "Bengaluru, India", lat: 12.97, long: 77.59,
    workStart: 600, // 10:00
    workEnd: 1140, // 19:00
  },
];

/**
 * Safe to run again at any time (`npm run db:seed`): it never deletes anything. The demo team is
 * created if missing, missing demo people are added, and existing demo people who have no map
 * pin yet get their city and coordinates filled in. Anything else you changed is left alone.
 */
async function main() {
  const team = await prisma.team.upsert({
    where: { slug: "demo" },
    update: {},
    create: { slug: "demo", name: "Demo Team" },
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
    } else if (existing.lat == null || existing.long == null) {
      await prisma.user.update({
        where: { id: existing.id },
        data: { lat: p.lat, long: p.long, location: existing.location ?? p.location },
      });
      located++;
    }
  }
  console.log(
    `Demo team ready: ${added} people added, ${located} given a map location, ` +
      `${people.length - added - located} already fine.`
  );
}

main().finally(() => prisma.$disconnect());
