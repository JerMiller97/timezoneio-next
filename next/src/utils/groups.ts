import type { User } from "@prisma/client";

/** Returns the most common non-empty location among `people`, or "" if none. */
export function getMostPopularCity(people: Pick<User, "location">[]): string {
  const counts = new Map<string, number>();
  for (const { location } of people) {
    if (location) {
      counts.set(location, (counts.get(location) ?? 0) + 1);
    }
  }

  let best = "";
  let bestCount = 0;
  for (const [city, count] of counts) {
    if (count > bestCount) {
      best = city;
      bestCount = count;
    }
  }
  return best;
}
