"use client";

import { Fragment, useState } from "react";
import { Badge } from "@/components/ui";
import DemoFill from "@/components/DemoFill";
import FileUpload from "@/components/FileUpload";
import ResultTiles from "./ResultTiles";
import { useConfirm } from "@/components/ConfirmDialog";
import { Footer, Input, Radios, Section } from "@/components/srm/fields";
import { supplierQuestionnaire } from "@/lib/data";
import { fillDemoQuestionnaire } from "@/lib/demo";
import { fmtDate, pushDocument } from "@/lib/docs";
import { useI18n } from "@/lib/i18n";
import {
  questionnaireAvailable,
  questionnaireComplete,
  questionnaireSystemAnswer,
  taskBlockedMessage,
  taskCount,
} from "@/lib/onboarding";
import { usePortal } from "@/lib/store";
import type { FileMeta } from "@/lib/types";

const stripNumber = (question: string) => question.replace(/^\d+\.\s*/, "");
/** Question index where each group of the form starts. */
const GROUPS: Record<number, string> = { 0: "Quality and food safety", 6: "Sustainability", 8: "Other areas" };

export default function SupplierQuestionnaire({ done }: { done: number }) {
  const { db, mutate, toast } = usePortal();
  const { t, lang } = useI18n();
  const confirm = useConfirm();
  const answers = db.onboarding.questionnaireAnswers;
  const userQuestions = supplierQuestionnaire.filter(([, , type]) => type !== "system");
  const answered = userQuestions.filter(([key]) => ["Yes", "No"].includes(answers[key]?.answer)).length;
  const locked = done >= 1;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setOpen((o) => ({ ...o, [key]: !o[key] }));
  const yesNo = (value: string) => (lang === "th" ? (value === "Yes" ? "มี" : "ไม่มี") : value);
  const complete = questionnaireComplete(db);
  const yesCount = userQuestions.filter(([key]) => answers[key]?.answer === "Yes").length;
  const fileCount = userQuestions.reduce((sum, [key]) => sum + (answers[key]?.answer === "Yes" ? (answers[key]?.files || []).length : 0), 0);

  const setAnswer = (key: string, value: "Yes" | "No") => {
    if (!questionnaireAvailable(db)) return toast(taskBlockedMessage(db, "supplier-questionnaire"));
    if (taskCount(db, "supplier-questionnaire")) return toast("The questionnaire has already been submitted.");
    mutate((d) => {
      const response = d.onboarding.questionnaireAnswers[key] || { documentType: "", files: [], note: "" };
      response.answer = value;
      if (value === "No") {
        response.documentType = "";
        response.files = [];
      }
      d.onboarding.questionnaireAnswers[key] = response;
    });
  };

  const setDocumentType = (key: string, value: string) => {
    if (taskCount(db, "supplier-questionnaire")) return;
    const documents = supplierQuestionnaire.find(([k]) => k === key)?.[2];
    if (!Array.isArray(documents) || !documents.includes(value)) return;
    if (answers[key]?.answer !== "Yes") return;
    mutate((d) => void (d.onboarding.questionnaireAnswers[key].documentType = value));
  };

  const setFiles = (key: string, files: FileMeta[]) => {
    if (taskCount(db, "supplier-questionnaire") || answers[key]?.answer !== "Yes") return;
    mutate((d) => void (d.onboarding.questionnaireAnswers[key].files = files));
  };

  const setNote = (key: string, value: string) => {
    if (taskCount(db, "supplier-questionnaire")) return;
    mutate((d) => {
      const response = d.onboarding.questionnaireAnswers[key] || { answer: "", documentType: "", files: [], note: "" };
      response.note = value.slice(0, 5000);
      d.onboarding.questionnaireAnswers[key] = response;
    });
  };

  const submit = async () => {
    if (!questionnaireAvailable(db)) return toast(taskBlockedMessage(db, "supplier-questionnaire"));
    if (taskCount(db, "supplier-questionnaire")) return toast("The questionnaire has already been submitted.");
    if (!complete) return toast("Answer every required question and attach the conditional PDF documents before submitting.");
    if (!(await confirm({ message: "Submit your questionnaire? You cannot change your answers after submitting.", confirmLabel: "Submit" }))) return;
    mutate((d) => {
      supplierQuestionnaire.forEach(([key, question]) => {
        const response = d.onboarding.questionnaireAnswers[key];
        if (response?.answer === "Yes")
          pushDocument(d, response.files || [], {
            name: response.documentType || question.replace(/^\d+\.\s*/, ""),
            type: "Questionnaire Evidence",
            group: "Pre-Screening",
          });
      });
      d.onboarding.tasks["supplier-questionnaire"] = 1;
      d.onboarding.questionnaireSubmittedAt = new Date().toISOString();
    });
    toast("Questionnaire submitted.");
    window.scrollTo({ top: 0 });
  };

  /** A question is done when it is answered and, for Yes, its documents are in place. */
  const questionDone = (key: string, documents: unknown, limit: number) => {
    const response = answers[key];
    if (!response || !["Yes", "No"].includes(response.answer)) return false;
    if (response.answer === "No") return true;
    const files: FileMeta[] = response.files || [];
    return (!Array.isArray(documents) || Boolean(response.documentType)) && files.length > 0 && files.length <= limit;
  };

  return (
    <div className="reg-main">
      {!locked && <DemoFill onFill={() => mutate((d) => fillDemoQuestionnaire(d))} />}
      {locked ? (
        <div className="card section-card qn-summary">
          <ResultTiles
            passed
            title={t("Questionnaire submitted")}
            tiles={[
              { label: t("Answered"), value: `${answered}/${userQuestions.length}` },
              { label: t("Answered Yes"), value: String(yesCount) },
              { label: t("Documents attached"), value: String(fileCount) },
            ]}
          />
          <p className="helper">
            {db.onboarding.questionnaireSubmittedAt ? `${t("Submitted on {date}", { date: fmtDate(db.onboarding.questionnaireSubmittedAt) })} · ` : ""}
            {t("Your answers and attached documents are below. They can no longer be edited.")}
          </p>
        </div>
      ) : (
        <div className="card section-card qn-summary">
          <div className="qn-summary-top">
            <div>
              <h2>{t("{answered} / {total} answered", { answered, total: userQuestions.length })}</h2>
              <p className="helper">{t("Answer Yes or No. When Yes is selected, provide the required PDF evidence. Files are represented by metadata only in this browser and are not uploaded.")}</p>
            </div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${(answered / userQuestions.length) * 100}%` }} /></div>
        </div>
      )}

      {locked ? (
        <Section title="Your answers" hint="Select a question to see its answer, documents and note.">
          <div className="reg-s4 qn-readonly">
            {supplierQuestionnaire.map(([key, question, documents], index) => {
              const system = documents === "system";
              const response = answers[key] || {};
              const value: string = system ? questionnaireSystemAnswer(db, key) : response.answer || "";
              const files: FileMeta[] = system ? [] : response.files || [];
              const isOpen = Boolean(open[key]) && !system;
              return (
                <div className={`risk-item qn-item ${isOpen ? "open" : ""}`} key={key}>
                  <button type="button" className={`risk-item-head qn-item-head ${system ? "static" : ""}`} disabled={system} aria-expanded={system ? undefined : isOpen} aria-controls={`qn-body-${key}`} onClick={() => toggle(key)}>
                    <strong>{index + 1}. {stripNumber(question)}</strong>
                    <span className={`status ${value === "Yes" ? "green" : "gray"}`}>{yesNo(value) || "—"}</span>
                    <small>{system ? t("System generated") : files.length ? t("{n} documents", { n: files.length }) : t("No documents")}</small>
                    <span className="qn-item-toggle">{system ? "" : <>{t(isOpen ? "Hide details" : "View details")} <span className="risk-chevron" aria-hidden="true">▾</span></>}</span>
                  </button>
                  {isOpen && (
                    <div className="risk-item-body qn-item-body" id={`qn-body-${key}`}>
                      {response.documentType && <p><small>{t("Document type")}</small><strong>{response.documentType}</strong></p>}
                      {files.length > 0 && (
                        <div>
                          <small className="qn-body-label">{t("Supporting document")}</small>
                          <div className="file-list">
                            {files.map((file, fileIndex) => (
                              <div className="file-row" key={file.uid || `${file.name}-${fileIndex}`}>
                                <span className="file-name">▤ &nbsp;{file.name} <small>({((file.size || 0) / 1024).toFixed(0)} KB)</small></span>
                                <span className="file-expiry">{t("Expiry date")}: {file.expiry ? fmtDate(file.expiry) : "—"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <p><small>{t("Note")}</small><strong>{response.note || "—"}</strong></p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      ) : (
      <>
      {supplierQuestionnaire.map(([key, question, documents, maxFiles], index) => {
        const title = stripNumber(question);
        const heading = GROUPS[index] ? <h3 className="qn-group">{t(GROUPS[index])}</h3> : null;
        if (documents === "system") {
          const value = questionnaireSystemAnswer(db, key);
          return (
            <Fragment key={key}>
              {heading}
              <Section num={index + 1} title={title} hint="System generated · not editable" extra={<span className={`status ${value === "Yes" ? "green" : "amber"}`}>{lang === "th" ? (value === "Yes" ? "มี" : "ไม่มี") : value}</span>}>
                {null}
              </Section>
            </Fragment>
          );
        }
        const response = answers[key] || { answer: "", documentType: "", files: [], note: "" };
        const limit = maxFiles || 1;
        const files: FileMeta[] = response.files || [];
        const note: string = response.note || "";
        const ok = questionDone(key, documents, limit);
        return (
          <Fragment key={key}>
          {heading}
          <Section num={index + 1} title={title} extra={<Badge status={ok ? "Completed" : "Pending"} />}>
            <Radios name={`qn-${key}`} label="Your answer" required options={["Yes", "No"] as const} value={response.answer || ""} disabled={locked} renderLabel={(option) => (lang === "th" ? (option === "Yes" ? "มี" : "ไม่มี") : option)} onChange={(value) => setAnswer(key, value)} />
            {response.answer === "Yes" && Array.isArray(documents) && (
              <Input name={`qn-${key}-doctype`} label="Document type" type="select" options={documents} value={response.documentType || ""} placeholder="Select a document type" required disabled={locked} onChange={(value) => setDocumentType(key, value)} />
            )}
            {response.answer === "Yes" && (
              <FileUpload name={`qn-${key}-files`} label="Supporting document" files={files} max={limit} expiry required disabled={locked} hint={t(limit === 1 ? "PDF only · maximum 5 MB per file · up to 1 file" : "PDF only · maximum 5 MB per file · up to {limit} files", { limit })} onChange={(next) => setFiles(key, next)} />
            )}
            <Input name={`qn-${key}-note`} label="Note" type="textarea" value={note} hint={t("Optional · {n}/5000 characters", { n: note.length })} placeholder="Describe additional details about the product or service" disabled={locked} onChange={(value) => setNote(key, value)} />
          </Section>
          </Fragment>
        );
      })}

      </>
      )}

      {!locked && (
      <Footer note={t("{n} of {total} supplier responses completed · Conditional documents: {state}", { n: answered, total: userQuestions.length, state: complete ? t("complete") : t("incomplete") })}>
        <button className="button primary" onClick={submit} disabled={!complete || locked}>{t("Submit questionnaire")}</button>
      </Footer>
      )}
    </div>
  );
}
