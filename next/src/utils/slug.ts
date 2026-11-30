const MAX_SLUG_LENGTH = 60;

/**
 * URL slug for a team name. Port of legacy `TeamModel.slugify`, plus: accents are
 * stripped ("Café" -> "cafe"), length is capped, and names with no usable
 * characters fall back to "team" instead of an empty slug.
 */
export function slugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .toLowerCase()
    .replace(/\s+/g, "-") // spaces -> -
    .replace(/[^\w-]+/g, "") // remove all non-word chars
    .replace(/--+/g, "-") // collapse repeated -
    .replace(/^-+/, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/, "");
  return slug || "team";
}

/** `base` if free, otherwise `base-2`, `base-3`, ... (first one not in `taken`). */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base}-${n}`;
    if (!used.has(candidate)) return candidate;
  }
}
