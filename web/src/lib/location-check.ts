import { GOOGLE_MAPS_KEY, geocodeGoogle } from "./google-maps";
import { getLang, translate } from "./i18n";
import { MOCK_DISTRICTS } from "./map-mock";

const tr = (text: string, vars?: Record<string, string | number>) => translate(text, getLang(), vars);

type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Pos = [number, number];

/** Form keys that hold each part of the address (they differ between the registration form and the site form). */
export interface AddressKeys {
  line1: string;
  line2?: string;
  country: string;
  province: string;
  district: string;
  subdistrict: string;
  postal: string;
}

export const REG_ADDRESS_KEYS: AddressKeys = { line1: "a_line1", line2: "a_line2", country: "a_country", province: "a_province", district: "a_district", subdistrict: "a_sub", postal: "a_postal" };
export const SITE_ADDRESS_KEYS: AddressKeys = { line1: "address", country: "country", province: "province", district: "district", subdistrict: "subdistrict", postal: "postal" };

const coord = (v: unknown, limit: number) => {
  const s = String(v ?? "").trim();
  return /^-?\d+(\.\d+)?$/.test(s) && Math.abs(Number(s)) <= limit ? Number(s) : null;
};

type Address = Record<keyof AddressKeys, string>;

/** The pin must lie within this distance of the address entered in the form. */
export const MAX_DISTANCE_KM = 1;

function target(d: Data, keys: AddressKeys) {
  const lat = coord(d.lat, 90);
  const lng = coord(d.lng, 180);
  const address = Object.fromEntries(Object.entries(keys).map(([part, k]) => [part, String(d[k] ?? "").trim()])) as Address;
  if (lat === null || lng === null || !address.country || !address.province || !address.district) return null;
  return { pos: [lat, lng] as Pos, address };
}

/** Identifies the coordinate + address pair that was verified; null while either side is incomplete or invalid. */
export function locationKey(d: Data, keys: AddressKeys): string | null {
  const t = target(d, keys);
  return t ? [...t.pos, ...Object.values(t.address)].join("|") : null;
}

/** Message to show once the pin has been checked against the address and does not match; "" otherwise. */
export function locationMismatch(d: Data, keys: AddressKeys): string {
  const key = locationKey(d, keys);
  return key && d.loc_key === key ? String(d.loc_err ?? "") : "";
}

/** Validation message for the coordinate fields: a mismatch, or "still checking" until the check for the current values has run. */
export function locationIssue(d: Data, keys: AddressKeys): string {
  const key = locationKey(d, keys);
  if (!key) return "";
  return d.loc_key === key ? String(d.loc_err ?? "") : tr("กำลังตรวจสอบพิกัดกับที่อยู่ กรุณารอสักครู่");
}

const distanceKm = ([lat1, lng1]: Pos, [lat2, lng2]: Pos) => {
  const rad = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
};

const tooFar = (km: number) =>
  tr("พิกัดไม่ตรงกับที่อยู่: พิกัดห่างจากที่อยู่ที่ระบุประมาณ {km} กม. ต้องไม่เกิน {max} กม.", { km: km < 10 ? km.toFixed(1) : Math.round(km), max: MAX_DISTANCE_KM });

/** Where the address entered in the form is: the Geocoding API with a Google key, the sample district centre in the mock-up; null when unknown. */
async function locateAddress(a: Address): Promise<Pos | null> {
  if (GOOGLE_MAPS_KEY) return geocodeGoogle([a.line1, a.line2, a.subdistrict, a.district, a.province, a.postal, a.country].filter(Boolean).join(" "));
  await new Promise((resolve) => setTimeout(resolve, 150));
  return MOCK_DISTRICTS.find((x) => x.province === a.province && x.district === a.district)?.pos ?? null;
}

/** Checks that the pin is within MAX_DISTANCE_KM of the address. Resolves to "" when it is, or when the address cannot be located. */
export async function verifyLocation(d: Data, keys: AddressKeys): Promise<string> {
  const t = target(d, keys);
  if (!t) return "";
  try {
    const at = await locateAddress(t.address);
    const km = at ? distanceKm(t.pos, at) : 0;
    return km > MAX_DISTANCE_KM ? tooFar(km) : "";
  } catch {
    return "";
  }
}
