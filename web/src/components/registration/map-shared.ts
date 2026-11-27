import { chkCoord } from "@/lib/registration";

export const BANGKOK: [number, number] = [13.7563, 100.5018];
export const PICKED_ZOOM = 16;

const lat90 = chkCoord(-90, 90, "");
const lng180 = chkCoord(-180, 180, "");

/** Valid coordinate pair from the text fields, or null while either one is empty or out of range. */
export function parsePos(lat?: string, lng?: string): [number, number] | null {
  const a = String(lat ?? "").trim();
  const b = String(lng ?? "").trim();
  return a && b && !lat90(a) && !lng180(b) ? [Number(a), Number(b)] : null;
}

export const fixCoord = (n: number) => n.toFixed(7);

/** Props shared by the map engines: the pin always mirrors lat/lng, and picks are reported through onPick. */
export interface MapCanvasProps {
  lat?: string;
  lng?: string;
  onPick: (lat: string, lng: string) => void;
  /** Moves the view (not the pin), e.g. after a place search. */
  focus: { pos: [number, number]; n: number } | null;
}
