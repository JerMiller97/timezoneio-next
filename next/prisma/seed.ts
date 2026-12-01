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
