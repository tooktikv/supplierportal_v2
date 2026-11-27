/** Browser API key for the Google Maps JavaScript and Geocoding APIs (NEXT_PUBLIC_GOOGLE_MAPS_API_KEY). */
export const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

const CALLBACK = "__initGoogleMaps";
type GoogleWindow = Window & { google?: typeof google; gm_authFailure?: () => void; [CALLBACK]?: () => void };

let loading: Promise<typeof google> | null = null;

/** Google calls gm_authFailure when it rejects the key (wrong key, API not enabled, referrer not allowed). */
export function onGoogleAuthFailure(handler: () => void) {
  (window as GoogleWindow).gm_authFailure = handler;
}

export function loadGoogleMaps(): Promise<typeof google> {
  const w = window as GoogleWindow;
  if (w.google?.maps?.Map) return Promise.resolve(w.google);
  loading ??= new Promise((resolve, reject) => {
    w[CALLBACK] = () => resolve(w.google!);
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&language=th&callback=${CALLBACK}`;
    script.async = true;
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Google Maps failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** First geocoding match for a free-text place, or null. */
export async function geocodeGoogle(query: string): Promise<[number, number] | null> {
  const g = await loadGoogleMaps();
  const { results } = await new g.maps.Geocoder().geocode({ address: query, region: "th" }).catch(() => ({ results: [] }));
  const at = results[0]?.geometry.location;
  return at ? [at.lat(), at.lng()] : null;
}
