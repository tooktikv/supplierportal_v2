"use client";

import { Badge, ExternalLinkIcon } from "@/components/ui";
import { riskTopics } from "@/lib/onboarding";
import { useI18n } from "@/lib/i18n";
import { inherentRisk, sqmCarUrl } from "@/lib/risk";
import { usePortal } from "@/lib/store";

/** Read-only preview of the Inherent Risk per area; the assessment itself is done from the onboarding task. Areas still High after the assessment also show their SQM CAR stage. */
export default function RiskTab() {
  const { db } = usePortal();
  const { t } = useI18n();
  const levels = inherentRisk(db.profile.onboardingCategory);
  const cars = db.onboarding.riskAssessment.car ?? {};

  return (
    <>
      <h2>{t("Sustainability risk assessment")}</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("Risk area")}</th>
              <th>{t("Inherent risk")}</th>
              <th>CAR/CAP</th>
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
                <td>
                  {cars[key] ? (
                    <>
                      <Badge status={cars[key].stage} />{" "}
                      <a href={sqmCarUrl(cars[key].carNo)} target="_blank" rel="noopener noreferrer">
                        {cars[key].carNo} <ExternalLinkIcon size={12} />
                      </a>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
