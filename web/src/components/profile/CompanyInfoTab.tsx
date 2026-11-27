"use client";

import { InfoItem } from "@/components/ui";
import { reviewValue } from "@/components/registration/RegReview";
import { useI18n } from "@/lib/i18n";
import { vendorCodeOf } from "@/lib/onboarding";
import { REG_STEP1 } from "@/lib/registration";
import { usePortal } from "@/lib/store";

/** Contact channels stay on the Contacts tab, so the company details leave them out. */
const HIDDEN = new Set(["phone", "email"]);
const GENERAL = REG_STEP1[0];
const ADDRESS = REG_STEP1[3];

/** Company details as submitted at onboarding: imported from the other supplier registration system, so read-only. */
export default function CompanyInfoTab() {
  const { db } = usePortal();
  const { t } = useI18n();
  const data = db.registration.data;
  const vendorCode = vendorCodeOf(db);
  const items = (fields: typeof GENERAL.fields) =>
    fields.filter((f) => !HIDDEN.has(f.k)).map((f) => {
      const value = reviewValue(f, data);
      return value === null ? null : <InfoItem key={f.k} label={f.label.replace(/ \(ไม่บังคับ\)$/, "")} value={value} />;
    });

  return (
    <>
      <h2>{t("Company information")}</h2>
      <p className="helper">{t(GENERAL.hint!)}</p>
      <div className="info-grid">
        <InfoItem label="Supplier ID" value={db.profile.id} />
        {vendorCode && <InfoItem label="Vendor Code" value={vendorCode} />}
        {items(GENERAL.fields)}
      </div>
      <h3 className="modal-subtitle">{t(ADDRESS.title)}</h3>
      <div className="info-grid">{items(ADDRESS.fields)}</div>
    </>
  );
}
