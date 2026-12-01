/** A city from the bundled offline dataset. */
export type City = {
  name: string;
  province: string;
  country: string;
  iso2: string;
  lat: number;
  lng: number;
  pop: number;
  /** IANA timezone name. */
  timezone: string;
};

/** A city plus its precomputed, accent-free search strings. */
export type CityIndexEntry = { city: City; key: string; place: string };

/** Lowercases, strips accents and collapses whitespace: "São  Paulo" -> "sao paulo". */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** "Lisbon, Lisboa, Portugal"; the province is left out when it repeats the city or is empty. */
export function cityLabel(c: City): string {
  const province = c.province && c.province !== c.name ? c.province : "";
  return [c.name, province, c.country].filter(Boolean).join(", ");
}

export function buildCityIndex(cities: City[]): CityIndexEntry[] {
  return cities.map((city) => ({
    city,
    key: normalizeText(city.name),
    place: normalizeText(`${city.province} ${city.country} ${city.iso2}`),
  }));
}

/**
 * Autocomplete: cities whose name starts with the query (or has a word that does), biggest
 * first. "Lisbon, Port" also narrows by province, country or country code. Needs 2+ characters.
 */
export function searchCities(index: CityIndexEntry[], query: string, limit = 8): City[] {
  const [namePart = "", ...rest] = query.split(",");
  const name = normalizeText(namePart);
  const place = normalizeText(rest.join(" "));
  if (name.length < 2) return [];

  const ranked: { entry: CityIndexEntry; rank: number }[] = [];
  for (const entry of index) {
    const rank = entry.key.startsWith(name) ? 0 : entry.key.includes(` ${name}`) ? 1 : -1;
    if (rank < 0) continue;
    if (place && !entry.place.includes(place)) continue;
    ranked.push({ entry, rank });
  }
  ranked.sort((a, b) => a.rank - b.rank || b.entry.city.pop - a.entry.city.pop);
  return ranked.slice(0, limit).map((r) => r.entry.city);
}
