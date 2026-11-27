"use client";

import { Badge } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { buyerInterested, vendorCodeOf } from "@/lib/onboarding";
import { usePortal } from "@/lib/store";

const REGISTERED_STATUS = "Registered vendor";

/** Compact badge plus Vendor Code for places that are always on screen (sidebar, profile). */
export function BuyerInterestBadge({ showCode }: { showCode?: boolean }) {
  const { db } = usePortal();
  const { t } = useI18n();
  if (!buyerInterested(db)) return null;
  const code = vendorCodeOf(db);
  return (
    <>
      <Badge status={REGISTERED_STATUS} />
      {showCode && code && <small className="vendor-code-line">{t("Vendor Code")} <b>{code}</b></small>}
    </>
  );
}

/** Shown at the top of the first page once the Sourcing team has registered this supplier as a CPF vendor. */
export function BuyerInterestBanner() {
  const { db } = usePortal();
  const { t } = useI18n();
  if (!buyerInterested(db)) return null;
  const code = vendorCodeOf(db);
  return (
    <div className="card interest-banner" role="status">
      <span className="interest-icon" aria-hidden="true">✓</span>
      <div>
        <strong>{t("You are now registered as a CPF vendor")}</strong>
        <p>{t("Your company has been registered as a vendor with CPF and your Vendor Code has been issued.")}</p>
      </div>
      {code && (
        <div className="vendor-code-box">
          <small>{t("Vendor Code")}</small>
          <strong>{code}</strong>
        </div>
      )}
    </div>
  );
}
