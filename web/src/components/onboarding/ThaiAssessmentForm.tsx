"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import FormField from "@/components/sample-requests/FormField";
import FileUpload from "@/components/FileUpload";
import { fmtDate, pushDocument } from "@/lib/docs";
import { useI18n } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { usePortal } from "@/lib/store";
import { useConfirm } from "@/components/ConfirmDialog";
import DemoFill from "@/components/DemoFill";
import ResultTiles from "./ResultTiles";
import { fillDemoAssessment } from "@/lib/demo";
import { TLS_CRITERIA, TLS_QUESTIONS, tlsErrors, tlsResult, type TlsAnswer, type TlsAssessment } from "@/lib/tls-assessment";

const TASK_ID = "thai-labor-assessment";
const STEPS = ["ข้อมูลทั่วไป", "แบบประเมินตนเอง 21 ข้อ", "สรุปผล"];
const stepOf = (key: string) => (/^q\d+$/.test(key) || key === "notes" ? 1 : 0);

export default function ThaiAssessmentForm() {
  const { db, mutate, toast } = usePortal();
  const { t } = useI18n();
  const router = useRouter();
  const confirm = useConfirm();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The total headcount comes from the company registration data and is not editable here.
  const registeredTotal = String(db.registration.data.employees || "");
  const state = { ...(db.onboarding.thaiAssessment as TlsAssessment), total: registeredTotal };
  const submitted = Boolean(state.submittedAt);
  const result = tlsResult(state.answers);
  const answered = TLS_QUESTIONS.filter((question) => state.answers[question.n]).length;
  const allErrors = tlsErrors(state);
  const stepDone = [
    !Object.keys(allErrors).some((key) => stepOf(key) === 0),
    result.complete && !Object.keys(allErrors).some((key) => stepOf(key) === 1),
    result.complete,
  ];
  // The male/female check shows as soon as either is typed; everything else waits for submit.
  const err = (key: string) => {
    const message = errors[key] || (key === "male" || key === "female" ? allErrors[key] : undefined);
    return { hasError: Boolean(message), error: message };
  };

  const update = (change: (value: TlsAssessment) => void) => {
    if (submitted) return;
    setErrors({});
    mutate((d) => change(d.onboarding.thaiAssessment as TlsAssessment));
  };
  const text = (key: "male" | "female" | "otherStandards" | "notes") => ({
    name: key, value: state[key], onChange: (value: string) => update((draft) => void (draft[key] = value)), ...err(key),
  });

  // Moving forward (Next or a later step tab) needs every step on the way to be valid; going back is always allowed.
  const goTo = (next: number) => {
    if (next > step && !submitted) {
      const found = tlsErrors(state);
      const blocked = Object.keys(found).filter((key) => stepOf(key) >= step && stepOf(key) < next);
      if (blocked.length) {
        const at = Math.min(...blocked.map(stepOf));
        setErrors(Object.fromEntries(blocked.map((key) => [key, found[key]])));
        toast(t("Complete the highlighted items in “{section}” before continuing.", { section: t(STEPS[at]) }));
        setStep(at);
        window.scrollTo({ top: 0 });
        return;
      }
    }
    setErrors({});
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const submit = async () => {
    const next = tlsErrors(state);
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      toast(t("Complete the highlighted items in “{section}” before submitting.", { section: STEPS[stepOf(first)] }));
      setStep(stepOf(first));
      return;
    }
    if (!(await confirm({ message: "Submit your F-TLS-01 self-assessment?", confirmLabel: "Submit" }))) return;
    mutate((d) => {
      const value = d.onboarding.thaiAssessment as TlsAssessment;
      value.total = registeredTotal;
      value.submittedAt = new Date().toISOString();
      d.onboarding.tasks[TASK_ID] = 1;
      if (value.certified === "มี") pushDocument(d, value.certFiles, { name: "TLS 8001 certificate", type: "Quality Certification", group: "Pre-Screening" });
    });
    toast("Self-assessment submitted.");
    router.push(routes.onboarding);
  };

  return (
    <>
      {!submitted && <DemoFill onFill={() => { setErrors({}); mutate(fillDemoAssessment); }} />}
      <div className="notice">{t("F-TLS-01 · Part 3 of มาตรฐานแรงงานไทย (มรท.). Fill in your details, answer the self-assessment, then review the result. Progress is saved only in this browser.")}</div>
      <nav className="learning-stepper" aria-label={t("F-TLS-01 sections")}>
        {STEPS.map((title, index) => (
          <button className={`learning-step ${index === step ? "selected" : ""}`} key={title} aria-current={index === step ? "step" : undefined} onClick={() => goTo(index)}>
            <span className="learning-step-number">{stepDone[index] ? "✓" : index + 1}</span>
            <span>{t(title)}</span>
          </button>
        ))}
      </nav>

      <article className="card learning-module commitment-form">
        {step === 0 && (
          <>
            <div className="learning-module-heading"><div><span className="eyebrow">{t("SECTION 1/3 · FILL IN")}</span><h3>{t("ข้อมูลทั่วไป")}</h3></div></div>
            <div className="form-grid headcount-grid">
              <FormField label="จำนวนพนักงานรวม (ดึงข้อมูลจากการลงทะเบียนบริษัท)" name="total" value={registeredTotal} onChange={() => {}} type="number" disabled required {...err("total")} />
              <FormField label="จำนวนพนักงานชาย" {...text("male")} type="number" min="0" />
              <FormField label="จำนวนพนักงานหญิง" {...text("female")} type="number" min="0" />
            </div>
            <fieldset className="quiz-question" disabled={submitted} data-field="certified">
              <legend>ได้รับการรับรอง TLS 8001 <span className="required">*</span></legend>
              <div className="quiz-options tls-options">
                {(["มี", "ไม่มี"] as const).map((option) => (
                  <label className="quiz-option" key={option}>
                    <input type="radio" name="tls-certified" checked={state.certified === option} onChange={() => update((draft) => { draft.certified = option; if (option === "ไม่มี") draft.certFiles = []; })} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {errors.certified && <p className="sample-field-error" role="alert">{t(errors.certified)}</p>}
            {state.certified === "มี" && (
              <FileUpload name="certFiles" label="Upload TLS 8001 certificate" files={state.certFiles} max={1} required disabled={submitted} error={errors.certFiles} onChange={(files) => update((draft) => void (draft.certFiles = files))} />
            )}
            <FormField label="ได้รับการรับรองมาตรฐานสากล อื่นๆ (ระบุเพิ่มเติม)" {...text("otherStandards")} textarea full hint="Optional · max 5000 characters" />
          </>
        )}

        {step === 1 && (
          <>
            <div className="learning-module-heading"><div><span className="eyebrow">{t("SECTION 2/3 · CHOOSE & NOTE")}</span><h3>{t("แบบประเมินตนเอง 21 ข้อ")}</h3></div></div>
            <div className="tls-progress">
              <span>ตอบแล้ว {answered}/{TLS_QUESTIONS.length} ข้อ</span>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${(answered / TLS_QUESTIONS.length) * 100}%` }} /></div>
            </div>
            <p className="helper">ใช่ = 5 คะแนน · ไม่ใช่ = 0 คะแนน · ไม่เกี่ยวข้อง = 5 คะแนน (เลือกได้เฉพาะข้อ 13, 16 และ 20) · ข้อ 21 ไม่นับคะแนน</p>
            <div className="tls-matrix" role="group" aria-label={t("Self-assessment questions")}>
              <div className="tls-head" aria-hidden="true"><span>#</span><span>ข้อประเมิน</span><span>ใช่</span><span>ไม่ใช่</span><span>ไม่เกี่ยวข้อง</span></div>
              {TLS_QUESTIONS.map((question, index) => {
                const key = `q${question.n}`;
                return (
                  <Fragment key={question.n}>
                    {question.section !== TLS_QUESTIONS[index - 1]?.section && <div className="tls-group-head">{question.section}</div>}
                    <fieldset className={`tls-row ${errors[key] ? "has-error" : ""} ${state.answers[question.n] ? "answered" : ""}`} id={`tls-${key}`} disabled={submitted}>
                      <legend className="sr-only">ข้อ {question.n}</legend>
                      <span className="tls-num">{question.n}</span>
                      <span className="tls-text">{question.text}{errors[key] && <em className="sample-field-error" role="alert">{t(errors[key])}</em>}</span>
                      {(["ใช่", "ไม่ใช่", "ไม่เกี่ยวข้อง"] as TlsAnswer[]).map((answer) =>
                        answer === "ไม่เกี่ยวข้อง" && !question.na ? (
                          <span className="tls-cell tls-cell-off" key={answer} aria-hidden="true" />
                        ) : (
                          <label className="tls-cell" key={answer}>
                            <input type="radio" name={`tls-${key}`} aria-label={`ข้อ ${question.n}: ${answer}`} checked={state.answers[question.n] === answer} onChange={() => update((draft) => void (draft.answers[question.n] = answer))} />
                            <span className="tls-opt-label">{answer}</span>
                          </label>
                        ),
                      )}
                    </fieldset>
                  </Fragment>
                );
              })}
            </div>
            <FormField label="หมายเหตุเพิ่มเติม" {...text("notes")} textarea full hint="Optional · max 5000 characters" />
          </>
        )}

        {step === 2 && (
          <>
            <div className="learning-module-heading"><div><span className="eyebrow">{t("SECTION 3/3 · REVIEW")}</span><h3>{t("สรุปผล")}</h3></div></div>
            <>
              {result.complete ? (
                <ResultTiles
                  passed={result.passed}
                  title={result.passed ? "ผ่านการประเมิน" : "ไม่ผ่านการประเมิน"}
                  tiles={[
                    { label: "คะแนนรวม", value: `${result.score}/100` },
                    { label: "ระดับคะแนน", value: result.level },
                    { label: "ผลประเมิน", value: result.passed ? "ผ่าน" : "ไม่ผ่าน", tone: true },
                  ]}
                />
              ) : (
                <div className="notice warning">ตอบแบบประเมินให้ครบ 21 ข้อเพื่อคำนวณคะแนน (ตอบแล้ว {answered}/21) <button className="text-link" onClick={() => goTo(1)}>ไปที่แบบประเมิน →</button></div>
              )}
              <p className="mock-note">เกณฑ์: {TLS_CRITERIA.map((item) => `${item.label} ${item.level}`).join(" · ")}</p>
            </>
          </>
        )}

        <div className="wizard-footer">
          {step === 0 ? <button className="button" onClick={() => router.push(routes.onboarding)}>{t("Back")}</button> : <button className="button" onClick={() => goTo(step - 1)}>{t("Back")}</button>}
          <span className="mock-note">{submitted ? t("Submitted on {date}", { date: fmtDate(state.submittedAt) }) : t("Section {n} of {total}", { n: step + 1, total: STEPS.length })}</span>
          {step < STEPS.length - 1 ? <button className="button primary" onClick={() => goTo(step + 1)}>{t("Next →")}</button> : submitted ? <button className="button primary" onClick={() => router.push(routes.onboarding)}>{t("Finish")}</button> : <button className="button primary" onClick={submit}>{t("Submit")}</button>}
        </div>
      </article>
    </>
  );
}
