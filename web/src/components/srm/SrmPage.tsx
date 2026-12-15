"use client";

import { useState } from "react";
import { PageHeading } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import GhgTab from "./GhgTab";
import GovernanceTab from "./GovernanceTab";
import HumanRightsTab from "./HumanRightsTab";
import ProjectTab from "./ProjectTab";
import { useSrmSlmDemo } from "@/lib/use-srm-slm-demo";
import { usePortal } from "@/lib/store";
import { hasCpfSrmAccess } from "@/lib/srm-access";
import { registrationDone } from "@/lib/onboarding";
import { Scorecard } from "./SrmResults";

const TABS = ["Scorecard", "Project Management", "GHG Emission Reduction", "Human Rights", "Governance"] as const;

export default function SrmPage() {
  const { t, lang } = useI18n();
  const { db } = usePortal();
  const slm = useSrmSlmDemo(db.profile.id);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Scorecard");
  const label = (name: typeof TABS[number]) => name === "Scorecard" && lang === "th" ? "คะแนนรายไตรมาส" : t(name);

  if (!registrationDone(db) || !(slm?.granted ?? hasCpfSrmAccess(db))) {
    return <PageHeading title={t("Supplier Relationship Management")} desc={lang === "th" ? "รอ CPF เปิดสิทธิ์ให้ผู้ขายรายนี้เข้าร่วม SRM" : "Waiting for CPF to grant this supplier access to SRM."} />;
  }

  return (
    <>
      <PageHeading title={t("Supplier Relationship Management")} desc={lang === "th" ? "ดูคะแนนรายไตรมาสและงาน SRM" : "View quarterly scores and SRM tasks."} />
      <div className="document-tabs" role="tablist" aria-label={t("SRM sections")}>
        {TABS.map((name) => (
          <button key={name} className={`document-tab ${tab === name ? "selected" : ""}`} role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>
            {label(name)}
          </button>
        ))}
      </div>
      {tab === "Scorecard" && <Scorecard scores={slm?.scores} />}
      {tab === "Project Management" && <ProjectTab />}
      {tab === "GHG Emission Reduction" && <GhgTab />}
      {tab === "Human Rights" && <HumanRightsTab />}
      {tab === "Governance" && <GovernanceTab />}
    </>
  );
}
