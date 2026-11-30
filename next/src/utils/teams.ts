import type { User } from "@prisma/client";

export const MAX_COMPARED_TEAMS = 20;

/** Parses the `?t=a,b,c` query value into unique, trimmed slugs (capped at `MAX_COMPARED_TEAMS`). */
export function parseSlugs(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(",") : value ?? "";
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    const slug = part.trim();
    if (slug) seen.add(slug);
  }
  return Array.from(seen).slice(0, MAX_COMPARED_TEAMS);
}

export function serializeSlugs(slugs: string[]): string {
  return slugs.join(",");
}

/** Adds `slug` if absent, removes it if present. Order of the other slugs is kept. */
export function toggleSlug(slugs: string[], slug: string): string[] {
  return slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug];
}

/** Merges several teams' people into one list; a person on more than one team appears once. */
export function mergePeople(lists: User[][]): User[] {
  const byId = new Map<string, User>();
  for (const list of lists) {
    for (const person of list) {
      if (!byId.has(person.id)) byId.set(person.id, person);
    }
  }
  return Array.from(byId.values());
}
