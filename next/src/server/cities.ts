import * as cityTimezones from "city-timezones";

import { buildCityIndex, type City, type CityIndexEntry } from "src/utils/cities";
import { isValidTimezone } from "src/utils/person";

/** Row shape of the `city-timezones` dataset (bundled in the package, no network needed). */
type RawCity = {
  city: string;
  lat: number;
  lng: number;
  pop: number;
  country: string;
  iso2: string;
  province: string;
  timezone: string;
};

let index: CityIndexEntry[] | null = null;

/** The searchable city index; built on first use and kept for the life of the server. */
export function getCityIndex(): CityIndexEntry[] {
  if (!index) {
    const raw = (cityTimezones as unknown as { cityMapping: RawCity[] }).cityMapping;
    const cities: City[] = raw
      .filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lng) && isValidTimezone(c.timezone))
      .map((c) => ({
        name: c.city,
        province: c.province ?? "",
        country: c.country,
        iso2: c.iso2,
        lat: c.lat,
        lng: c.lng,
        pop: c.pop,
        timezone: c.timezone,
      }));
    index = buildCityIndex(cities);
  }
  return index;
}
