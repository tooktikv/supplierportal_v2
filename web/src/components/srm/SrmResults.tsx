"use client";

import { useState } from "react";
import Select from "@/components/Select";
import type { PublishedScore } from "@/lib/use-srm-slm-demo";
import { useI18n } from "@/lib/i18n";

// Fictional published results for the localhost prototype.
const quarters = [
  { period: "2026 Q3", costScore: 16.25, qualityScore: 18 },
  { period: "2026 Q2", costScore: 14.22, qualityScore: 16 },
  { period: "2026 Q1", costScore: 13.75, qualityScore: 14 },
];
export function Scorecard({ scores = quarters }: { scores?: PublishedScore[] }) {
  const { lang } = useI18n();
  const th = lang === "th";
  const [period, setPeriod] = useState("");
  const result = scores.find((quarter) => quarter.period === period) ?? scores[0];
  return (
    <section className="card table-card" aria-labelledby="srm-score-title">
      <div className="srm-toolbar">
        <div>
          <h2 id="srm-score-title">{th ? "ผลประเมิน SRM รายไตรมาส" : "Quarterly SRM scorecard"}</h2>
          <small>{th ? "คะแนนที่เผยแพร่สำหรับผู้ขายรายนี้ · ข้อมูลเดโม" : "Published supplier scores · Demo data"}</small>
        </div>
        {result && <div>
          <label htmlFor="srm-quarter">{th ? "ไตรมาส" : "Quarter"}</label>
          <Select
            id="srm-quarter"
            ariaLabel={th ? "ไตรมาส" : "Quarter"}
            value={result.period}
            options={scores.map(({ period }) => ({ value: period, label: period }))}
            onChange={setPeriod}
          />
        </div>}
      </div>
      {result ? <div className="table-wrap">
        <table style={{ minWidth: 0 }}>
          <thead><tr><th scope="col">{th ? "ด้านที่ประเมิน" : "Assessment area"}</th><th scope="col">{th ? "คะแนนที่เผยแพร่" : "Published score"}</th></tr></thead>
          <tbody>
            <tr><th scope="row">Cost Competitiveness</th><td>{result ? `${result.costScore.toFixed(2)} / 20` : "—"}</td></tr>
            <tr><th scope="row">Quality</th><td>{result ? `${result.qualityScore.toFixed(2)} / 20` : "—"}</td></tr>
            {result && ([
              ["Supply Assurance", result.supplyScore],
              ["Innovation", result.innovationScore],
              ["Sustainability", result.sustainabilityScore],
            ] as const).map(([label, score]) => score === undefined ? null : (
              <tr key={label}><th scope="row">{label}</th><td>{score.toFixed(2)} / 20</td></tr>
            ))}
          </tbody>
        </table>
      </div> : <div className="table-empty"><p>{th ? "CPF ยังไม่มีผลคะแนนที่เผยแพร่" : "CPF has not published any scores yet."}</p></div>}
    </section>
  );
}
