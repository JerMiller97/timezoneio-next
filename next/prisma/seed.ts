import { PrismaClient } from "@prisma/client";

import { randomAvatarColor } from "../src/utils/avatar";

const prisma = new PrismaClient();

const people = [
  { name: "Ada Lovelace", tz: "Europe/London", location: "London, UK" },
  { name: "Grace Hopper", tz: "America/New_York", location: "New York, NY" },
  { name: "Linus Torvalds", tz: "America/Los_Angeles", location: "Portland, OR" },
  { name: "Margaret Hamilton", tz: "America/New_York", location: "Boston, MA" },
  { name: "Yukihiro Matsumoto", tz: "Asia/Tokyo", location: "Tokyo, Japan" },
  { name: "Anita Borg", tz: "Australia/Sydney", location: "Sydney, Australia" },
  { name: "Tim Berners-Lee", tz: "Europe/Zurich", location: "Geneva, Switzerland" },
  {
    name: "Radia Perlman",
    tz: "Asia/Kolkata",
    location: "Bengaluru, India",
    workStart: 600, // 10:00
    workEnd: 1140, // 19:00
  },
];

async function main() {
  await prisma.team.deleteMany({ where: { slug: "demo" } });
  await prisma.team.create({
    data: {
      slug: "demo",
      name: "Demo Team",
      members: {
        create: people.map((p) => ({
          user: { create: { ...p, avatarColor: randomAvatarColor() } },
        })),
      },
    },
  });
  console.log(`Seeded team "demo" with ${people.length} people.`);
}

main().finally(() => prisma.$disconnect());
