"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui";
import { learningQuestions, learningVideoId } from "@/lib/data";
import { fmtDate } from "@/lib/docs";
import { useI18n } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { usePortal } from "@/lib/store";
import DemoFill from "@/components/DemoFill";
import { useConfirm } from "@/components/ConfirmDialog";
import { fillDemoLearning } from "@/lib/demo";
import ResultTiles from "./ResultTiles";
import YouTubeWatch from "./YouTubeWatch";

/** "tiles": result headline with score / percentage / result tiles; "ring": score ring with a pass/fail badge. */
const QUIZ_RESULT_LAYOUT: "ring" | "tiles" = "tiles";
const POLICY_PDF = "/docs/sustainable-sourcing-policy.pdf";
const POLICY_URL = "https://www.cpfworldwide.com/th/sustainability/policy";

interface QuizResult {
  score: number;
  passed: boolean;
  answers: Record<number, number>;
}

const STEP_TITLES = ["E-learning video", "Consent / Accept document", "Questionnaire"];

function StepHeading({ number, title, complete, available, headingRef }: { number: number; title: string; complete: boolean; available: boolean; headingRef: RefObject<HTMLHeadingElement | null> }) {
  const { t } = useI18n();
  return (
    <div className="learning-module-heading">
      <div>
        <span className="eyebrow">{t("STEP {n}/3", { n: number })}</span>
        <h3 id="learning-step-title" tabIndex={-1} ref={headingRef}>
          {t(title)}
        </h3>
      </div>
      <Badge status={complete ? "Completed" : available ? "In Progress" : "Not Started"} />
    </div>
  );
}

export default function LearningFlow() {
  const { db, mutate, toast } = usePortal();
  const { t } = useI18n();
  const confirm = useConfirm();
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusOnStep = useRef(false);

  const flow = db.onboarding.learningFlow;
  const result = (flow.result as QuizResult | null) ?? null;
  const locked = !flow.consentAccepted;
  const completed = [Boolean(flow.videoCompleted), Boolean(flow.consentAccepted), Boolean(result?.passed)];
  const availableStep = flow.consentAccepted ? 2 : flow.videoCompleted ? 1 : 0;
  const activeStep = Number.isInteger(flow.step) ? Math.max(0, Math.min(flow.step as number, availableStep)) : availableStep;

  useEffect(() => {
    if (!focusOnStep.current) return;
    focusOnStep.current = false;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "start" });
  }, [activeStep]);

  const total = learningQuestions.length;
  const passMark = Math.ceil(total * 0.8);
  const answers = flow.answers as Record<number, number>;
  const allAnswered = learningQuestions.every((_, index) => Number.isInteger(answers[index]));

  const setStep = (step: number) => {
    if (!Number.isInteger(step) || step < 0 || step > availableStep) return toast("Complete the current activity before continuing.");
    focusOnStep.current = true;
    mutate((d) => void (d.onboarding.learningFlow.step = step));
  };

  // The video must be played to the end before it can be acknowledged; this stays true after a reload.
  const markWatched = () => {
    if (flow.videoWatched || flow.videoCompleted) return;
    mutate((d) => void (d.onboarding.learningFlow.videoWatched = true));
    toast("Video finished. Tick the checkbox to continue.");
  };

  const completeVideo = () => {
    if (flow.videoCompleted) return;
    if (learningVideoId && !flow.videoWatched) return toast("Watch the video to the end before confirming.");
    mutate((d) => {
      d.onboarding.learningFlow.videoCompleted = true;
      d.onboarding.tasks["sourcing-policy"] = 1;
    });
    toast("Video completed. Progress: 1/3.");
  };

  const acceptConsent = () => {
    if (!flow.videoCompleted) return toast("Complete the e-learning video first.");
    if (flow.consentAccepted) return;
    mutate((d) => {
      const f = d.onboarding.learningFlow;
      f.consentAccepted = true;
      f.acceptedAt = new Date().toISOString();
      f.policyVersion = "1.0";
      d.onboarding.tasks["sourcing-policy"] = 2;
    });
    toast("Document accepted. Progress: 2/3.");
  };

  const setAnswer = (questionIndex: number, optionIndex: number) => {
    const question = learningQuestions[questionIndex];
    if (!flow.consentAccepted || flow.result) return;
    if (!question || optionIndex < 0 || optionIndex >= question.options.length) return;
    mutate((d) => void (d.onboarding.learningFlow.answers[questionIndex] = optionIndex));
  };

  const submitLesson = async () => {
    if (!flow.videoCompleted || !flow.consentAccepted || flow.result) return;
    if (learningQuestions.some((q, index) => !Number.isInteger(answers[index]) || !q.options[answers[index]])) return;
    if (!(await confirm({ message: "Submit your answers to the policy questionnaire?", confirmLabel: "Submit" }))) return;
    const score = learningQuestions.reduce((sum, q, index) => sum + (answers[index] === q.answer ? 1 : 0), 0);
    const passed = score >= Math.ceil(learningQuestions.length * 0.8);
    mutate((d) => {
      const f = d.onboarding.learningFlow;
      f.quizVersion = 2;
      f.result = { score, passed, answers: { ...f.answers } };
      d.onboarding.tasks["sourcing-policy"] = passed ? 3 : 2;
    });
  };

  const retryLesson = () => {
    if (!flow.result || flow.result.passed) return;
    mutate((d) => {
      d.onboarding.learningFlow.result = null;
      d.onboarding.learningFlow.answers = {};
    });
  };

  let section: ReactNode;
  if (activeStep === 0) {
    section = (
      <article className="card learning-module">
        <StepHeading number={1} title="E-learning video" complete={completed[0]} available headingRef={headingRef} />
        {learningVideoId && !flow.videoWatched && !flow.videoCompleted && <small className="video-rule">({t("Watch the video to the end to continue. Skipping ahead is not allowed.")})</small>}
        <div className="learning-video-placeholder">
          {learningVideoId ? (
            <YouTubeWatch videoId={learningVideoId} title={t("Sustainable Sourcing Policy and Supplier Guiding Principles video")} enforce={!flow.videoWatched && !flow.videoCompleted} onEnded={markWatched} />
          ) : (
            <>
              <span aria-hidden="true">▶</span>
              <strong>{t("Sustainable Sourcing Policy and Supplier Guiding Principles")}</strong>
              <p>{t("Add the course YouTube video ID in lib/data.ts to enable the in-page preview.")}</p>
            </>
          )}
        </div>
        {learningVideoId ? (
          <>
            <label className="commitment-row">
              <input
                id="video-consent"
                type="checkbox"
                checked={Boolean(flow.videoCompleted)}
                disabled={!flow.videoWatched || flow.videoCompleted}
                onChange={completeVideo}
              />
              <span>{t("I have watched this video and acknowledge it.")}</span>
            </label>
          </>
        ) : (
          <button className="button primary" onClick={completeVideo} disabled={flow.videoCompleted}>
            {flow.videoCompleted ? t("Video demo completed") : t("Mark video complete (demo)")}
          </button>
        )}
      </article>
    );
  } else if (activeStep === 1) {
    section = (
      <article className="card learning-module">
        <StepHeading number={2} title="Consent / Accept document" complete={completed[1]} available={Boolean(flow.videoCompleted)} headingRef={headingRef} />
        <h4>{t("Sustainable Sourcing Policy and Supplier Guiding Principles")}</h4>
        <div className="policy-pdf">
          <iframe src={`${POLICY_PDF}#view=FitH`} title={t("Sustainable sourcing policy preview")} />
        </div>
        <label className="commitment-row">
          <input
            id="policy-consent"
            type="checkbox"
            checked={Boolean(flow.consentAccepted)}
            disabled={!flow.videoCompleted || flow.consentAccepted}
            onChange={acceptConsent}
          />
          <span>
            {t("I acknowledge and confirm that I will comply with the Sustainable Sourcing Policy and Business Partner Guidelines of Charoen Pokphand Foods Public Company Limited and its subsidiaries (the Company), as announced on the Company’s website (")}
            <a href={POLICY_URL} target="_blank" rel="noopener noreferrer">{POLICY_URL}</a>
            {t(") correctly and completely in the conduct of business.")}
          </span>
        </label>
        {flow.consentAccepted && <p className="mock-note">{t("Accepted on {date}", { date: fmtDate(flow.acceptedAt) })}</p>}
      </article>
    );
  } else {
    section = (
      <article className="card learning-module">
        <StepHeading number={3} title="Questionnaire" complete={completed[2]} available={!locked} headingRef={headingRef} />
        {result ? (
          QUIZ_RESULT_LAYOUT === "tiles" ? (
          <ResultTiles
            passed={result.passed}
            title={result.passed ? t("Questionnaire passed") : t("Not passed")}
            tiles={[
              { label: t("Score"), value: `${result.score}/${total}` },
              { label: t("Percentage"), value: `${Math.round((result.score / total) * 100)}%` },
              { label: t("Result"), value: result.passed ? t("Passed") : t("Not passed"), tone: true },
            ]}
          />
          ) : (
          <div className={`quiz-result ${result.passed ? "passed" : "failed"}`} role="status">
            <div className="quiz-ring" style={{ "--pct": `${Math.round((result.score / total) * 100)}%` } as CSSProperties}>
              <div className="quiz-ring-inner">
                <strong>
                  {result.score}/{total}
                </strong>
                <span>{t("Score")}</span>
              </div>
            </div>
            <div className="quiz-result-body">
              <span className="quiz-result-badge">{result.passed ? `✓ ${t("Passed")}` : `✕ ${t("Not passed")}`}</span>
              <div className="quiz-result-percent">{Math.round((result.score / total) * 100)}%</div>
            </div>
          </div>
          )
        ) : (
          <>
            <p className="lesson-summary">{t("Questions from Sustainable Sourcing Policy and Supplier Guiding Principles.")}</p>
            <div className="quiz-heading">
              <h4>{t("Knowledge check · {total} questions", { total })}</h4>
              <span>
                {t("Pass mark: {pass}/{total} (80%)", { pass: passMark, total })}
              </span>
            </div>
            {learningQuestions.map((question, index) => (
              <fieldset className="quiz-question" disabled={locked} key={question.text}>
                <legend>
                  {index + 1}. {t(question.text)}
                </legend>
                <div className="quiz-options">
                  {question.options.map((option, optionIndex) => (
                    <label className="quiz-option" key={option}>
                      <input type="radio" name={`policy-q${index}`} value={optionIndex} checked={answers[index] === optionIndex} onChange={() => setAnswer(index, optionIndex)} />
                      <span>{t(option)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <button className="button primary" onClick={submitLesson} disabled={locked || !allAnswered}>
              {t("Submit answers")}
            </button>
          </>
        )}
        {result && !result.passed && (
          <button className="button primary" onClick={retryLesson}>
            {t("Try again")}
          </button>
        )}
      </article>
    );
  }

  return (
    <>
      {!result?.passed && <DemoFill onFill={() => mutate(fillDemoLearning)} />}
      <div className="notice">{t("Complete one activity at a time, then select Next. Progress and answers are saved only in this browser for this fictional course.")}</div>
      <nav className="learning-stepper" aria-label={t("Learning steps")}>
        {STEP_TITLES.map((title, index) => (
          <button
            className={`learning-step ${index === activeStep ? "selected" : ""}`}
            key={title}
            disabled={index > availableStep}
            aria-current={index === activeStep ? "step" : undefined}
            onClick={() => setStep(index)}
          >
            <span className="learning-step-number">{completed[index] ? "✓" : index + 1}</span>
            <span>{t(title)}</span>
          </button>
        ))}
      </nav>
      <div className="learning-modules">{section}</div>
      <div className="wizard-footer learning-navigation">
        <button className="button" onClick={() => setStep(activeStep - 1)} disabled={activeStep === 0}>
          {t("Back")}
        </button>
        <span className="mock-note">{t("Step {n} of 3", { n: activeStep + 1 })}</span>
        {activeStep < 2 ? (
          <button className="button primary" onClick={() => setStep(activeStep + 1)} disabled={!completed[activeStep]}>
            {t("Next →")}
          </button>
        ) : (
          <button className="button primary" onClick={() => router.push(routes.onboarding)} disabled={!result?.passed}>
            {t("Finish")}
          </button>
        )}
      </div>
    </>
  );
}
