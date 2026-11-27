"use client";

import { useEffect, useRef, useState } from "react";
import { regFieldError, regOptions, regSetValue, siteRecord, SITE_FIELDS, type RegData } from "@/lib/registration";
import type { AddressPlace } from "@/lib/address-search";
import AddressSearch from "@/components/registration/AddressSearch";
import { useI18n } from "@/lib/i18n";
import { usePortal } from "@/lib/store";
import RegField, { focusFirstRegError, type RegFormApi } from "@/components/registration/RegField";
import RegMap from "@/components/registration/RegMap";
import { SITE_ADDRESS_KEYS } from "@/lib/location-check";
import { useRegUi } from "@/components/registration/useRegUi";
import DemoFill from "@/components/DemoFill";

const DEMO_SITE: RegData = {
  siteType: "โรงงานผลิต", name: "Asteron Demo Factory", contactName: "คุณสมศักดิ์ รักงาน", contactMobileCc: "+66", contactMobile: "812345678", country: "ไทย", address: "88 หมู่ 4 ถนนบางนา-ตราด", province: "สมุทรปราการ", district: "บางพลี", subdistrict: "บางพลีใหญ่", postal: "10540", lat: "13.6000", lng: "100.7000",
};


function SiteDialog({ onClose }: { onClose: () => void }) {
  const { db, mutate, toast } = usePortal();
  const { t } = useI18n();
  const ui = useRegUi();
  const [draft, setDraft] = useState<RegData>({ country: "ไทย" });
  const dialogRef = useRef<HTMLDivElement>(null);

  // A site is identified by its name and type; the same pair cannot be added twice.
  const fields = SITE_FIELDS.map((f) =>
    f.k === "name"
      ? { ...f, check: (v: string, d: RegData) => (db.profile.factories.some((s) => String(s.name).trim().toLowerCase() === v.toLowerCase() && s.type === d.siteType) ? t("A site with this name and type already exists.") : "") }
      : f,
  );
  const field = (k: string) => fields.find((f) => f.k === k)!;

  useEffect(() => {
    // Focus the dialog, not a field: focusing "Site name" would flag it as empty as soon as the supplier goes to the address search.
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (ui.focusTick && dialogRef.current) focusFirstRegError(dialogRef.current);
  }, [ui.focusTick]);

  const form: RegFormApi = {
    scope: "site",
    data: draft,
    showError: (k) => ui.showError(`site|${k}`),
    input: (k, value) => setDraft((prev) => ({ ...prev, [k]: value })),
    set: (k, value) => {
      setDraft((prev) => {
        const next = { ...prev };
        regSetValue(fields, next, k, value);
        return next;
      });
      ui.touch(`site|${k}`);
    },
    check: (k, checked) => setDraft((prev) => ({ ...prev, [k]: checked })),
    blur: (k) => {
      ui.touch(`site|${k}`);
    },
    dateNative: () => {},
    files: () => {},
    removeFile: () => {},
    fileExpiry: () => {},
  };

  const save = () => {
    if (fields.some((f) => regFieldError(f, draft))) {
      ui.setShowAll(true);
      ui.requestFocus();
      return toast("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนและถูกต้อง");
    }
    mutate((db) => void db.profile.factories.push(siteRecord(draft)));
    onClose();
    toast("เพิ่มข้อมูลสถานที่เรียบร้อยแล้ว");
  };

  // A search result fills the address parts and moves the pin; values the master data does not list are left empty to be chosen by hand.
  const [picked, setPicked] = useState("");
  const pickPlace = (place: AddressPlace) => {
    setDraft((prev) => {
      const next: RegData = { ...prev, country: place.country, address: place.line1, postal: place.postal, lat: place.pos[0].toFixed(7), lng: place.pos[1].toFixed(7) };
      if (!regOptions(field("country"), next).includes(place.country)) next.country = "";
      for (const [k, value] of [["province", place.province], ["district", place.district], ["subdistrict", place.subdistrict]] as const) next[k] = regOptions(field(k), next).includes(value) ? value : "";
      return next;
    });
    setPicked(place.label);
    for (const k of ["country", "address", "province", "district", "subdistrict", "postal", "lat", "lng"]) ui.touch(`site|${k}`);
  };

  const render = (k: string) => <RegField key={k} field={field(k)} form={form} />;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog form-dialog" role="dialog" aria-modal="true" aria-labelledby="site-modal-title" ref={dialogRef} tabIndex={-1}>
        <button type="button" className="modal-close" aria-label={t("ปิด")} onClick={onClose}>
          ×
        </button>
        <div className="modal-body">
          <DemoFill onFill={() => { setDraft({ ...DEMO_SITE }); setPicked(""); }} />
          <h2 id="site-modal-title">{t("ข้อมูลสถานที่")}</h2>
          <div className="reg-grid">{["siteType", "name"].map(render)}</div>
          <h3 className="modal-subtitle">{t("ที่อยู่สถานที่")}</h3>
          <AddressSearch onSelect={pickPlace} picked={picked} />
          <div className="reg-grid">{["country", "address", "province", "district", "subdistrict", "postal"].map(render)}</div>
          <h3 className="modal-subtitle">{t("พิกัดที่ตั้งสถานที่")}</h3>
          <p className="modal-hint">{t("The pin must match the address above: it has to be within 1 km of it.")}</p>
          <RegMap id="site-map" hideSearch lat={draft.lat} lng={draft.lng} onPick={(lat, lng) => setDraft((prev) => ({ ...prev, lat, lng }))} verify={{ data: draft, keys: SITE_ADDRESS_KEYS, onResult: (loc_key, loc_err) => setDraft((prev) => ({ ...prev, loc_key, loc_err })) }}>
            <div className="reg-grid">{["lat", "lng"].map(render)}</div>
          </RegMap>
          <h3 className="modal-subtitle">{t("ผู้ติดต่อสถานที่")}</h3>
          <div className="reg-grid">{["contactName", "contactMobile"].map(render)}</div>
        </div>
        <div className="modal-footer">
          <button type="button" className="button" onClick={onClose}>
            {t("Cancel")}
          </button>
          <button type="button" className="button primary" onClick={save}>
            {t("บันทึก")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Add-manufacturing-site dialog. The draft lives in local state and reaches db.profile.factories only on save. */
export default function SiteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <SiteDialog onClose={onClose} /> : null;
}
