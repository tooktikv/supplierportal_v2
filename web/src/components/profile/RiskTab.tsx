"use client";

import { Badge } from "@/components/ui";
import { riskTopics } from "@/lib/onboarding";
import { useI18n } from "@/lib/i18n";
import { inherentRisk } from "@/lib/risk";
import { usePortal } from "@/lib/store";

/** Read-only preview of the Inherent Risk per area; the assessment itself is done from the onboarding task. */
export default function RiskTab() {
  const { db } = usePortal();
  const { t } = useI18n();
  const levels = inherentRisk(db.profile.onboardingCategory);

  return (
    <>
      <h2>{t("Sustainability risk assessment")}</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("Risk area")}</th>
              <th>{t("Inherent risk")}</th>
            </tr>
          </thead>
          <tbody>
            {riskTopics.map(([key, label]) => (
              <tr key={key}>
                <td>
                  <strong>{t(label)}</strong>
                </td>
                <td>
                  <Badge status={levels[key]} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
