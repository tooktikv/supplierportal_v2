"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DemoFill from "@/components/DemoFill";
import { useConfirm } from "@/components/ConfirmDialog";
import { Section } from "@/components/srm/fields";
import { Badge, ExternalLinkIcon } from "@/components/ui";
import { fillDemoRisk, fillDemoRiskFail } from "@/lib/demo";
import { useI18n } from "@/lib/i18n";
import { highRiskTopics, riskAssessmentMessage, riskAssessmentState, riskTopics, taskCount } from "@/lib/onboarding";
import { CAR_STAGE_HINT, CAR_STAGES, carNeedsSupplierAction, inherentRisk, newCarNo, RISK_QUESTIONS, sqmCarUrl, topicAnswered, topicScore } from "@/lib/risk";
import { routes } from "@/lib/routes";
import { usePortal } from "@/lib/store";
import type { CarStage } from "@/lib/types";


export default function RiskAssessment() {
  const { db, mutate, toast } = usePortal();
  const { t, lang } = useI18n();
  const router = useRouter();
  const confirm = useConfirm();
  const answers = db.onboarding.riskAssessment.answers;
  const levels = inherentRisk(db.profile.onboardingCategory);
  const high = highRiskTopics(db);
  const locked = taskCount(db, "sustainability-risk") >= 1;
  const submitted = db.onboarding.riskAssessment.submitted ?? {};
  const isSubmitted = (topic: string) => locked || Boolean(submitted[topic]);
  const submittedCount = high.filter(isSubmitted).length;
  const pick = (text: { en: string; th: string }) => (lang === "th" ? text.th : text.en);
  const answeredIn = (topic: string) => RISK_QUESTIONS[topic].filter((_, index) => Number.isInteger(answers[topic]?.[index])).length;
  // The first area still to assess starts open; the rest are collapsed until the supplier opens them.
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const first = high.find((topic) => !isSubmitted(topic));
    return first ? { [first]: true } : {};
  });
  const toggle = (topic: string) => setOpen((o) => ({ ...o, [topic]: !o[topic] }));
  const openAll = () => setOpen(Object.fromEntries(high.map((topic) => [topic, true])));

  const setAnswer = (topic: string, index: number, option: number) => {
    if (riskAssessmentState(db) !== "required") return toast(riskAssessmentMessage(db));
    if (isSubmitted(topic) || !high.includes(topic) || !RISK_QUESTIONS[topic]?.[index] || ![0, 1, 2].includes(option)) return;
    if (db.onboarding.riskAssessment.answers[topic]?.[index] === option) return;
    mutate((d) => void (d.onboarding.riskAssessment.answers[topic] = { ...d.onboarding.riskAssessment.answers[topic], [index]: option }));
  };

  const submitTopic = async (topic: string) => {
    if (riskAssessmentState(db) !== "required") return toast(riskAssessmentMessage(db));
    if (isSubmitted(topic)) return toast("This area has already been submitted.");
    if (!topicAnswered(topic, answers)) return toast("Answer every question before submitting.");
    if (!(await confirm({ message: "Submit your answers for this area? You cannot change them after submitting.", confirmLabel: "Submit" }))) return;
    const now = new Date().toISOString();
    const finished = high.every((x) => x === topic || submitted[x]);
    mutate((d) => {
      const ra = d.onboarding.riskAssessment;
      ra.submitted = { ...ra.submitted, [topic]: now };
      // Still High after scoring: send the result to SQM, which auto-creates the CAR the supplier answers there.
      if (topicScore(topic, ra.answers).level === "High") {
        const car = ra.car ?? {};
        car[topic] = { carNo: newCarNo(Object.keys(car).length), stage: "CAR Issued", createdAt: now, updatedAt: now };
        ra.car = car;
      }
      if (finished) {
        ra.submittedAt = now;
        d.onboarding.tasks["sustainability-risk"] = 1;
      }
    });
    // The result now shows in the area's own row; open the next area still to do.
    const next = high.find((x) => x !== topic && !submitted[x]);
    setOpen((o) => ({ ...o, [topic]: false, ...(next ? { [next]: true } : {}) }));
    toast(finished ? "Sustainability risk assessment submitted." : "Assessment area submitted.");
  };

  const cars = Object.values(db.onboarding.riskAssessment.car ?? {});
  // Demo stand-in for the SQM callback that pushes a new CAR stage back to the portal (applies to every CAR).
  const simulateSqm = (stage: CarStage) =>
    mutate((d) => {
      for (const car of Object.values(d.onboarding.riskAssessment.car ?? {})) Object.assign(car, { stage, updatedAt: new Date().toISOString() });
    });

  return (
    <div className="reg-main">
      {(!locked || cars.length > 0) && (
        <DemoFill
          onFill={
            locked
              ? undefined
              : () => {
                  mutate(fillDemoRisk);
                  openAll();
                  requestAnimationFrame(() => document.getElementById("risk-questions")?.scrollIntoView({ behavior: "smooth", block: "start" }));
                }
          }
          secondary={
            locked
              ? undefined
              : {
                  label: "Fill demo data (not passed)",
                  onFill: () => {
                    mutate(fillDemoRiskFail);
                    openAll();
                    requestAnimationFrame(() => document.getElementById("risk-questions")?.scrollIntoView({ behavior: "smooth", block: "start" }));
                  },
                }
          }
        >
          {cars.length > 0 && (
            <select className="demo-sqm-select" value="" aria-label={t("Demo: SQM update")} onChange={(e) => e.target.value && simulateSqm(e.target.value as CarStage)}>
              <option value="">{t("Demo: SQM update")}…</option>
              {CAR_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {t(stage)}
                </option>
              ))}
            </select>
          )}
        </DemoFill>
      )}
      <div className="notice">
        {t("Demo only: Inherent Risk and the assessment score are calculated with mock rules, and the questions are illustrative. The real scoring rules and question bank were not provided.")}
      </div>

      <div id="risk-questions" style={{ scrollMarginTop: 80 }} />
      <Section title="Inherent Risk result" hint="Calculated by the system from your product category. A topic assessment is required only for areas rated High.">
        <div className="reg-s4 risk-accordion">
          {[true, false].map((needsAssessment) => {
            const group = riskTopics.filter(([key]) => (levels[key] === "High") === needsAssessment);
            if (!group.length) return null;
            return (
              <div className="risk-group" key={String(needsAssessment)}>
                <h3 className={`risk-group-title ${needsAssessment ? "required" : ""}`}>
                  {needsAssessment ? t("High risk · assessment required") : t("Passed the risk check · no assessment required")} <span>{group.length}</span>
                </h3>
                {group.map(([key, name]) => {
            const isHigh = levels[key] === "High";
            if (!isHigh) {
              return (
                <div className="risk-item" key={key}>
                  <div className="risk-item-head static">
                    <strong>{t(name)}</strong>
                    <span className="risk-col-level">
                      <Badge status={levels[key]} />
                    </span>
                    <span className="risk-pad" />
                    <span className="risk-pad" />
                    <span className="risk-pad" />
                  </div>
                </div>
              );
            }
            const isOpen = Boolean(open[key]);
            const score = topicScore(key, answers);
            const done = topicAnswered(key, answers);
            const lockedTopic = isSubmitted(key);
            const passedTopic = score.level !== "High";
            if (lockedTopic) {
              // Already assessed: show the result in the row itself, nothing to expand.
              // Still High -> SQM created a CAR; the row also carries its stage and the link to answer the CAP in SQM.
              const car = passedTopic ? undefined : db.onboarding.riskAssessment.car?.[key];
              return (
                <div className="risk-item needs-assessment submitted" key={key}>
                  <div className="risk-item-head static result">
                    <strong>{t(name)}</strong>
                    <span className="risk-col-level">
                      <Badge status={levels[key]} />
                      <span className="risk-arrow" aria-hidden="true">→</span>
                      <Badge status={score.level} />
                    </span>
                    <small>{passedTopic ? t("Risk level changed to {level}", { level: t(score.level) }) : t("Did not pass · CAR/CAP required")}</small>
                    <span className="risk-col-status">
                      <Badge status="Questionnaire completed" />
                    </span>
                  </div>
                  {car && (
                    <div className="risk-car">
                      <div className="risk-car-info">
                        <Badge status={car.stage} />
                        <span className="risk-car-no">{car.carNo}</span>
                        <small>{t(CAR_STAGE_HINT[car.stage])}</small>
                      </div>
                      <a
                        className={`button ${carNeedsSupplierAction(car.stage) ? "primary" : ""}`}
                        href={sqmCarUrl(car.carNo)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {carNeedsSupplierAction(car.stage) ? t("Fill in CAP in SQM") : t("View in SQM")}
                        <ExternalLinkIcon />
                      </a>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <div className={`risk-item needs-assessment ${isOpen ? "open" : ""}`} key={key}>
                <button type="button" className="risk-item-head" aria-expanded={isOpen} aria-controls={`risk-body-${key}`} onClick={() => toggle(key)}>
                  <strong>{t(name)}</strong>
                  <span className="risk-col-level">
                    <Badge status={levels[key]} />
                  </span>
                  <small>{t("{answered} of {total} questions answered", { answered: answeredIn(key), total: RISK_QUESTIONS[key].length })}</small>
                  <span className="risk-col-status">
                    <Badge status={done ? "Completed" : "Pending"} />
                  </span>
                  <span className="risk-chevron" aria-hidden="true">▾</span>
                </button>
                {isOpen && (
                  <div className="risk-item-body" id={`risk-body-${key}`}>
                    {RISK_QUESTIONS[key].map((item, index) => (
                      <fieldset className="quiz-question risk-q" key={index}>
                        <legend>
                          {index + 1}. {pick(item.question)} <span className="required">*</span>
                        </legend>
                        <div className="quiz-options">
                          {item.options.map((option, optionIndex) => {
                            const selected = answers[key]?.[index] === optionIndex;
                            return (
                              <label className={`quiz-option ${selected ? "is-selected" : ""}`} key={optionIndex}>
                                <input type="radio" name={`risk-${key}-${index}`} checked={selected} onChange={() => setAnswer(key, index, optionIndex)} />
                                <span>{pick(option)}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ))}
                    <div className="risk-item-actions">
                      <span className="reg-footer-note">{t("{answered} of {total} questions answered", { answered: answeredIn(key), total: RISK_QUESTIONS[key].length })}</span>
                      <button className="button primary" onClick={() => void submitTopic(key)} disabled={!done}>
                        {t("Submit this area")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
              </div>
            );
          })}
        </div>
      </Section>

      <div className="card srm-footer">
        <button className="button" onClick={() => router.push(routes.task("sourcing-policy"))}>
          {t("Back")}
        </button>
        <span className="reg-footer-note">{t("{n} of {total} areas submitted", { n: submittedCount, total: high.length })}</span>
        <button className="button primary" onClick={() => router.push(routes.onboarding)} disabled={!locked}>
          {t("Finish")}
        </button>
      </div>
    </div>
  );
}
