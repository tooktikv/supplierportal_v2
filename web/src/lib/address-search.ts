import { GOOGLE_MAPS_KEY, loadGoogleMaps } from "./google-maps";
import { MOCK_ADDRESSES } from "./map-mock";

/** One address a search can return: the address parts that fill the form, plus where it is on the map. */
export interface AddressPlace {
  label: string;
  line1: string;
  subdistrict: string;
  district: string;
  province: string;
  postal: string;
  country: string;
  pos: [number, number];
}

const bare = (s: string) => s.replace(/^(ประเทศ|จังหวัด|อำเภอ|เขต|แขวง|ตำบล)\s*/, "").trim();

/** Geocoding API results, split into the parts the address form uses. Thai admin prefixes (เขต, แขวง, ...) are dropped to match the master data. */
async function searchGoogle(query: string): Promise<AddressPlace[]> {
  const g = await loadGoogleMaps();
  const { results } = await new g.maps.Geocoder().geocode({ address: query, region: "th" }).catch(() => ({ results: [] }));
  return results.slice(0, 5).map((r) => {
    const part = (...types: string[]) => r.address_components.find((c) => types.some((type) => c.types.includes(type)))?.long_name ?? "";
    const at = r.geometry.location;
    return {
      label: r.formatted_address,
      line1: [part("street_number"), part("route")].filter(Boolean).join(" "),
      subdistrict: bare(part("sublocality_level_2", "locality")),
      district: bare(part("sublocality_level_1", "administrative_area_level_2")),
      province: bare(part("administrative_area_level_1")),
      postal: part("postal_code"),
      country: bare(part("country")),
      pos: [at.lat(), at.lng()] as [number, number],
    };
  });
}

/** Searches an address or place name: the Geocoding API with a Google key, a few sample addresses without one. */
export async function searchAddresses(query: string): Promise<AddressPlace[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  if (GOOGLE_MAPS_KEY) return searchGoogle(query);
  await new Promise((resolve) => setTimeout(resolve, 250));
  return MOCK_ADDRESSES.filter((p) => p.names.some((n) => q.includes(n) || n.includes(q))).map((p) => ({ label: p.label, line1: p.line1, subdistrict: p.subdistrict, district: p.district, province: p.province, postal: p.postal, country: p.country, pos: p.pos }));
}
