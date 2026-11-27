"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { GOOGLE_MAPS_KEY, geocodeGoogle } from "@/lib/google-maps";
import { locationKey, locationMismatch, verifyLocation, type AddressKeys } from "@/lib/location-check";
import { MOCK_PLACE_NAMES, mockGeocode } from "@/lib/map-mock";
import type { MapCanvasProps } from "./map-shared";
import RegMapGoogle from "./RegMapGoogle";
import RegMapMock from "./RegMapMock";

/** Lets the map check the pin against the address in `data`; the result is stored back through onResult (loc_key / loc_err). */
export interface LocationVerify {
  data: Record<string, unknown>;
  keys: AddressKeys;
  onResult: (key: string, error: string) => void;
}

/**
 * Pin map: the pin and the latitude/longitude fields always show the same position. Clicking the map or
 * dragging the pin writes the fields; typing valid coordinates moves the pin. Uses Google Maps when
 * NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set, otherwise a key-free mock-up. The device location is never requested.
 */
export default function RegMap({ id, lat, lng, onPick, children, verify, hideSearch }: { id?: string; children?: ReactNode; verify?: LocationVerify; /** Hides the place search when the form has its own address search. */ hideSearch?: boolean } & Pick<MapCanvasProps, "lat" | "lng" | "onPick">) {
  const { t } = useI18n();
  const key = verify ? locationKey(verify.data, verify.keys) : null;
  const verified = verify?.data.loc_key === key;
  const verifyRef = useRef(verify);
  useEffect(() => {
    verifyRef.current = verify;
  });
  useEffect(() => {
    if (!key || verified) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const v = verifyRef.current;
      if (!v) return;
      const error = await verifyLocation(v.data, v.keys);
      if (!stale) v.onResult(key, error);
    }, 400);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [key, verified]);
  const mismatch = verify ? locationMismatch(verify.data, verify.keys) : "";
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"" | "busy" | "none" | "error">("");
  const Canvas = GOOGLE_MAPS_KEY ? RegMapGoogle : RegMapMock;
  const [focus, setFocus] = useState<MapCanvasProps["focus"]>(null);

  const search = async () => {
    const q = query.trim();
    if (!q) return;
    setStatus("busy");
    try {
      const pos = await (GOOGLE_MAPS_KEY ? geocodeGoogle(q) : mockGeocode(q));
      if (!pos) return setStatus("none");
      // The map moves to the result and the pin (map centre) follows; the user then drags the map to the exact spot.
      setFocus({ pos, n: Date.now() });
      setStatus("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="reg-map" id={id}>
      {!hideSearch && <div className="reg-map-search">
        <input
          className="field-control"
          type="text"
          name={`${id ?? "map"}-find`}
          aria-label={t("ค้นหาสถานที่")}
          placeholder={t("ค้นหาสถานที่")}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-1p-ignore="true"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void search();
            }
          }}
        />
        <button type="button" className="button" onClick={() => void search()} disabled={status === "busy" || !query.trim()}>
          {t("ค้นหา")}
        </button>
      </div>}
      <p className="reg-map-hint">{t("ลากแผนที่หรือคลิกบนแผนที่ให้หมุดอยู่ตรงตำแหน่งที่ตั้งจริง ระบบจะกรอกละติจูด/ลองจิจูดให้ตามหมุด")}</p>
      {!hideSearch && status === "none" && (
        <p className="reg-map-hint warn">
          {t("ไม่พบสถานที่ที่ค้นหา")}
          {!GOOGLE_MAPS_KEY && ` · ${t("แผนที่จำลองค้นหาได้เฉพาะตัวอย่าง เช่น")} ${MOCK_PLACE_NAMES.join(", ")}`}
        </p>
      )}
      {!hideSearch && status === "error" && <p className="reg-map-hint warn">{t("ค้นหาไม่สำเร็จ กรุณาลองใหม่")}</p>}
      {children}
      {mismatch && (
        <p className="reg-map-hint warn" role="alert">
          {mismatch}
        </p>
      )}
      <Canvas lat={lat} lng={lng} onPick={onPick} focus={focus} />
    </div>
  );
}
