"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { loadGoogleMaps, onGoogleAuthFailure } from "@/lib/google-maps";
import { BANGKOK, PICKED_ZOOM, fixCoord, parsePos, type MapCanvasProps } from "./map-shared";

const PROBLEMS = {
  load: "โหลด Google Maps ไม่สำเร็จ กรุณาตรวจสอบ API key และการเชื่อมต่อ",
  auth: "Google ไม่อนุญาต API key นี้ กรุณาตรวจสอบว่าเปิด Maps JavaScript API และอนุญาตโดเมนนี้แล้ว",
};

/** Google Maps engine. No geolocation control is added, so the device position is never read. */
export default function RegMapGoogle({ lat, lng, onPick, focus }: MapCanvasProps) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const marker = useRef<google.maps.Marker | null>(null);
  const onPickRef = useRef(onPick);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<"" | "load" | "auth">("");
  const pos = parsePos(lat, lng);
  const posKey = pos ? `${pos[0]},${pos[1]}` : "";

  useEffect(() => {
    onPickRef.current = onPick;
  });

  useEffect(() => {
    let cancelled = false;
    const start = pos;
    onGoogleAuthFailure(() => setProblem("auth"));
    loadGoogleMaps()
      .then((g) => {
        if (cancelled || !box.current) return;
        const m = new g.maps.Map(box.current, {
          center: { lat: (start ?? BANGKOK)[0], lng: (start ?? BANGKOK)[1] },
          zoom: start ? PICKED_ZOOM : 6,
          clickableIcons: false,
          streetViewControl: false,
          fullscreenControl: true,
          mapTypeControl: true,
        });
        // The pin is always the map centre: dragging the map or clicking a spot moves the centre and the fields follow.
        const report = () => {
          const c = m.getCenter();
          if (c) onPickRef.current(fixCoord(c.lat()), fixCoord(c.lng()));
        };
        m.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (!e.latLng) return;
          m.setCenter(e.latLng);
          report();
        });
        m.addListener("drag", report);
        m.addListener("center_changed", () => {
          const c = m.getCenter();
          if (c) marker.current?.setPosition(c);
        });
        map.current = m;
        setReady(true);
      })
      .catch(() => !cancelled && setProblem("load"));
    return () => {
      cancelled = true;
      marker.current?.setMap(null);
      marker.current = null;
      map.current = null;
      setReady(false);
    };
    // The map is created once; later position changes are applied by the sync effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    if (!pos) {
      marker.current?.setMap(null);
      marker.current = null;
      return;
    }
    const at = { lat: pos[0], lng: pos[1] };
    if (!marker.current) {
      marker.current = new google.maps.Marker({ position: at, map: m, clickable: false });
      m.setZoom(Math.max(m.getZoom() ?? 0, PICKED_ZOOM));
    }
    const c = m.getCenter();
    if (!c || Math.abs(c.lat() - at.lat) > 1e-6 || Math.abs(c.lng() - at.lng) > 1e-6) m.setCenter(at);
    // posKey is the stable identity of pos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, posKey]);

  useEffect(() => {
    const m = map.current;
    if (!ready || !m || !focus) return;
    m.setCenter({ lat: focus.pos[0], lng: focus.pos[1] });
    m.setZoom(PICKED_ZOOM);
    onPickRef.current(fixCoord(focus.pos[0]), fixCoord(focus.pos[1]));
  }, [ready, focus]);

  return (
    <div className="reg-map-canvas" ref={box} role="application" aria-label={t("แผนที่ตำแหน่งที่ตั้ง")}>
      {problem && <div className="reg-map-empty">{t(PROBLEMS[problem])}</div>}
    </div>
  );
}
