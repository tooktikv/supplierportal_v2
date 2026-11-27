"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { BANGKOK, PICKED_ZOOM, fixCoord, parsePos, type MapCanvasProps } from "./map-shared";

const HEIGHT = 340;
const MIN_ZOOM = 10;
const MAX_ZOOM = 18;
const PIN_W = 28;
const PIN_H = 38;

type Kind = "map" | "satellite";
const PALETTE = {
  map: { ground: "#f1ede4", block: "#e9e4d8", park: "#c9e7bd", water: "#a8d5f2", minor: "#ffffff", minorEdge: "#ddd8ca", major: "#fde29b", majorEdge: "#e5b94d", highway: "#f6a04d", highwayEdge: "#d27d1f" },
  satellite: { ground: "#47563d", block: "#3d4a36", park: "#2f5a2f", water: "#1d3f5c", minor: "#8e8b80", minorEdge: "#5a584f", major: "#b5ae92", majorEdge: "#6e6a55", highway: "#d1c9a6", highwayEdge: "#7b7557" },
};

const worldSize = (z: number) => 256 * 2 ** z;
const toWorld = (lat: number, lng: number, z: number): [number, number] => {
  const s = worldSize(z);
  const sin = Math.sin((lat * Math.PI) / 180);
  return [((lng + 180) / 360) * s, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s];
};
const fromWorld = (x: number, y: number, z: number): [number, number] => {
  const s = worldSize(z);
  return [(180 / Math.PI) * Math.atan(Math.sinh(Math.PI - (2 * Math.PI * y) / s)), (x / s) * 360 - 180];
};
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Deterministic pseudo-random 0..1 for a map cell, so the fake city stays the same while panning. */
function cellRand(i: number, j: number) {
  let x = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

interface View {
  center: [number, number];
  zoom: number;
}

/**
 * Google-Maps-style mock-up with no API key and no network: a generated street grid, river and expressway
 * whose pin is fixed at the centre: panning, zooming, clicking or searching moves the map and the pin position is the map centre. It follows the same MapCanvasProps contract as the real map.
 */
export default function RegMapMock({ lat, lng, onPick, focus }: MapCanvasProps) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const pos = parsePos(lat, lng);
  const posKey = pos ? `${pos[0]},${pos[1]}` : "";
  const [view, setView] = useState<View>(() => ({ center: pos ?? BANGKOK, zoom: pos ? PICKED_ZOOM : 13 }));
  const [width, setWidth] = useState(540);
  const [kind, setKind] = useState<Kind>("map");
  const drag = useRef<{ x: number; y: number; moved: boolean; world: [number, number] } | null>(null);
  const viewRef = useRef(view);

  useEffect(() => {
    viewRef.current = view;
  });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth || 540));
    observer.observe(el);
    setWidth(el.clientWidth || 540);
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Date.now() - last < 160) return;
      last = Date.now();
      setView((v) => ({ ...v, zoom: clamp(v.zoom + (e.deltaY < 0 ? 1 : -1), MIN_ZOOM, MAX_ZOOM) }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  const screenOf = (p: [number, number], v: View = view): [number, number] => {
    const [wx, wy] = toWorld(p[0], p[1], v.zoom);
    const [cx, cy] = toWorld(v.center[0], v.center[1], v.zoom);
    return [width / 2 + wx - cx, HEIGHT / 2 + wy - cy];
  };
  const latLngAt = (sx: number, sy: number): [number, number] => {
    const [cx, cy] = toWorld(view.center[0], view.center[1], view.zoom);
    return fromWorld(cx + sx - width / 2, cy + sy - HEIGHT / 2, view.zoom);
  };

  // Typing coordinates recentres the map on them (the pin stays at the centre).
  useEffect(() => {
    if (!pos) return;
    const v = viewRef.current;
    if (Math.abs(v.center[0] - pos[0]) > 1e-6 || Math.abs(v.center[1] - pos[1]) > 1e-6) setView({ center: pos, zoom: v.zoom });
    // posKey is the stable identity of pos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posKey]);

  // A search result moves the map there; the fields follow because the pin is always the map centre.
  const [seenFocus, setSeenFocus] = useState(focus);
  if (focus !== seenFocus) {
    setSeenFocus(focus);
    if (focus) setView({ center: focus.pos, zoom: PICKED_ZOOM });
  }
  useEffect(() => {
    if (focus) onPick(fixCoord(focus.pos[0]), fixCoord(focus.pos[1]));
    // Only a new search result should write the fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  const local = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  const report = (center: [number, number]) => onPick(fixCoord(clamp(center[0], -85, 85)), fixCoord(center[1]));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(".reg-mock-ui")) return;
    box.current!.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, moved: false, world: toWorld(view.center[0], view.center[1], view.zoom) };
  };

  // Dragging the map moves its centre, and the centre is the pin, so the fields change as the map moves.
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 3) d.moved = true;
    if (!d.moved) return;
    const center = fromWorld(d.world[0] - (e.clientX - d.x), d.world[1] - (e.clientY - d.y), view.zoom);
    setView((v) => ({ ...v, center }));
    report(center);
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (box.current?.hasPointerCapture(e.pointerId)) box.current.releasePointerCapture(e.pointerId);
    if (d && !d.moved) {
      const [sx, sy] = local(e);
      const center = latLngAt(sx, sy);
      setView((v) => ({ ...v, center }));
      report(center);
    }
  };

  const zoomBy = (delta: number) => setView((v) => ({ ...v, zoom: clamp(v.zoom + delta, MIN_ZOOM, MAX_ZOOM) }));

  // Scene: everything is derived from geographic grid lines so it stays consistent at any zoom.
  const c = PALETTE[kind];
  const z = view.zoom;
  const [tlLat, tlLng] = latLngAt(0, 0);
  const [brLat, brLng] = latLngAt(width, HEIGHT);
  const major = z >= 13 ? 0.01 : z >= 11 ? 0.05 : 0.2;
  const minor = z >= 14 ? 0.0025 : 0;
  const alley = z >= 16 ? 0.00125 : 0;
  const cell = alley || minor || major;
  const sxOfLng = (g: number) => screenOf([view.center[0], g])[0];
  const syOfLat = (a: number) => screenOf([a, view.center[1]])[1];
  const lines = (step: number) => {
    let h = "";
    for (let g = Math.floor(tlLng / step); g <= Math.ceil(brLng / step); g++) h += `M${sxOfLng(g * step).toFixed(1)} -10V${HEIGHT + 10}`;
    for (let a = Math.floor(brLat / step); a <= Math.ceil(tlLat / step); a++) h += `M-10 ${syOfLat(a * step).toFixed(1)}H${width + 10}`;
    return h;
  };
  const blocks: { x: number; y: number; w: number; h: number; type: "park" | "water" | "block" }[] = [];
  for (let i = Math.floor(tlLng / cell); i <= Math.ceil(brLng / cell); i++) {
    for (let j = Math.floor(brLat / cell); j <= Math.ceil(tlLat / cell); j++) {
      const r = cellRand(i, j);
      const type = r < 0.07 ? "park" : r < 0.09 ? "water" : r < 0.4 ? "block" : null;
      if (!type) continue;
      const x = sxOfLng(i * cell);
      const y = syOfLat((j + 1) * cell);
      blocks.push({ x: x + 2, y: y + 2, w: sxOfLng((i + 1) * cell) - x - 4, h: syOfLat(j * cell) - y - 4, type });
    }
  }
  const scale = 2 ** (z - 14);
  const curve = (f: (a: number) => number) => {
    let d = "";
    for (let k = 0; k <= 48; k++) {
      const a = brLat + ((tlLat - brLat) * k) / 48;
      const [sx, sy] = screenOf([a, f(a)]);
      d += `${k ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)}`;
    }
    return d;
  };
  const river = curve((a) => 100.5 + 0.03 * Math.sin(a * 55));
  const highway = curve((a) => 100.45 + (a - 13.6) * 0.9);

  return (
    <div
      className="reg-mock-map"
      ref={box}
      role="application"
      aria-label={t("แผนที่ตำแหน่งที่ตั้ง")}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ height: HEIGHT, background: c.ground }}
    >
      <svg width={width} height={HEIGHT} aria-hidden="true">
        {blocks.map((b, k) => (
          <rect key={k} x={b.x} y={b.y} width={Math.max(0, b.w)} height={Math.max(0, b.h)} rx={3} fill={b.type === "park" ? c.park : b.type === "water" ? c.water : c.block} />
        ))}
        <path d={river} fill="none" stroke={c.water} strokeWidth={Math.max(5, 22 * scale)} strokeLinecap="round" strokeLinejoin="round" />
        {alley > 0 && <path d={lines(alley)} stroke={c.minor} strokeWidth={Math.max(1.5, 2.2 * scale)} fill="none" opacity={0.85} />}
        {minor > 0 && <path d={lines(minor)} stroke={c.minorEdge} strokeWidth={Math.max(2.5, 5 * scale) + 1.5} fill="none" />}
        {minor > 0 && <path d={lines(minor)} stroke={c.minor} strokeWidth={Math.max(2.5, 5 * scale)} fill="none" />}
        <path d={lines(major)} stroke={c.majorEdge} strokeWidth={Math.max(3, 9 * scale) + 1.5} fill="none" />
        <path d={lines(major)} stroke={c.major} strokeWidth={Math.max(3, 9 * scale)} fill="none" />
        <path d={highway} stroke={c.highwayEdge} strokeWidth={Math.max(4, 12 * scale) + 2} fill="none" strokeLinecap="round" />
        <path d={highway} stroke={c.highway} strokeWidth={Math.max(4, 12 * scale)} fill="none" strokeLinecap="round" />
      </svg>
      {pos && (
        <div className="reg-mock-pin" style={{ left: width / 2 - PIN_W / 2, top: HEIGHT / 2 - PIN_H }}>
          <span />
        </div>
      )}
      <div className="reg-mock-ui reg-mock-type" role="group" aria-label={t("รูปแบบแผนที่")}>
        <button type="button" className={kind === "map" ? "on" : ""} onClick={() => setKind("map")}>
          {t("แผนที่")}
        </button>
        <button type="button" className={kind === "satellite" ? "on" : ""} onClick={() => setKind("satellite")}>
          {t("ดาวเทียม")}
        </button>
      </div>
      <div className="reg-mock-ui reg-mock-zoom">
        <button type="button" aria-label={t("ขยาย")} onClick={() => zoomBy(1)} disabled={z >= MAX_ZOOM}>
          +
        </button>
        <button type="button" aria-label={t("ย่อ")} onClick={() => zoomBy(-1)} disabled={z <= MIN_ZOOM}>
          −
        </button>
      </div>
      <span className="reg-mock-ui reg-mock-tag">{t("แผนที่จำลอง (ไม่ใช่ข้อมูลจริง)")}</span>
    </div>
  );
}
