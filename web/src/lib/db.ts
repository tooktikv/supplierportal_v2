/* eslint-disable @typescript-eslint/no-explicit-any -- records are JSON-like, as in the mock-up */
import { createInitialDb, initial, REG_IMPORTED_DATA } from "./data";
import { DEMO_VENDOR_CODE } from "./demo";
import { policyFields } from "./policy";
import type { Db } from "./types";
import { buyerRequestOf } from "./sample-request-flow";
import { migrateSrmRecords, normalizeScope3 } from "./srm";
import { migrateQsl } from "./qsl-slm-mock";
import { restoreRegistrationDraft } from "./registration-draft";

const DB_KEY = "northstar-supplier-portal-v1";

/** Saved portal data, with an unfinished registration restored from its own draft (it outlives a cleared session). */
export function loadDb(): Db {
  const db = loadSavedDb();
  restoreRegistrationDraft(db);
  return db;
}

/** Same migrations as the original mock-up so older saved data keeps working. */
function loadSavedDb(): Db {
  try {
    const saved = localStorage.getItem(DB_KEY);
    if (!saved) return createInitialDb();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed.requests) || !parsed.profile) throw new Error("Saved portal data is incomplete.");
    const clone = <T,>(value: T): T => structuredClone(value);
    parsed.profile.onboardingCategory = parsed.profile.onboardingCategory || "Industrial Components";
    parsed.profile.contacts = parsed.profile.contacts || clone(initial.profile.contacts);
    parsed.profile.factories = parsed.profile.factories || clone(initial.profile.factories);
    parsed.profile.products = parsed.profile.products || clone(initial.profile.products);
    parsed.registration = parsed.registration || clone(initial.registration);
    // Seed once, so the demo switch between legal entity and individual survives a reload.
    if (parsed.registration.status !== "Submitted" && !parsed.registration.data?._imported) parsed.registration.data = { ...parsed.registration.data, ...REG_IMPORTED_DATA };
    parsed.onboarding = parsed.onboarding || clone(initial.onboarding);
    parsed.onboarding.tasks = parsed.onboarding.tasks || clone(initial.onboarding.tasks);
    parsed.onboarding.learningQuizAnswers = parsed.onboarding.learningQuizAnswers || {};
    parsed.onboarding.learningQuizResults = parsed.onboarding.learningQuizResults || {};
    parsed.onboarding.learningFlow = parsed.onboarding.learningFlow || clone(initial.onboarding.learningFlow);
    parsed.onboarding.thaiLabor = parsed.onboarding.thaiLabor || clone(initial.onboarding.thaiLabor);
    parsed.onboarding.tasks["thai-labor-standard"] = Object.keys(parsed.onboarding.thaiLabor.accepted || {}).length;
    parsed.onboarding.thaiCommitment = parsed.onboarding.thaiCommitment || clone(initial.onboarding.thaiCommitment);
    const commitment = parsed.onboarding.thaiCommitment;
    if (!commitment.submittedAt && commitment.method && commitment.method !== "Signed" && commitment.method !== "Download") {
      Object.assign(commitment, { method: "", files: [], signedAt: undefined });
    }
    parsed.onboarding.tasks["thai-labor-commitment"] = parsed.onboarding.thaiCommitment.submittedAt ? 1 : 0;
    parsed.onboarding.thaiAssessment = parsed.onboarding.thaiAssessment || clone(initial.onboarding.thaiAssessment);
    parsed.onboarding.tasks["thai-labor-assessment"] = parsed.onboarding.thaiAssessment.submittedAt ? 1 : 0;
    const learning = parsed.onboarding.learningFlow;
    if (learning.quizVersion !== 2) {
      learning.answers = {};
      learning.result = null;
      learning.quizVersion = 2;
    }
    parsed.onboarding.tasks["sourcing-policy"] = learning.videoCompleted
      ? learning.consentAccepted
        ? learning.result?.passed
          ? 3
          : 2
        : 1
      : 0;
    if (parsed.onboarding.riskVersion !== 2) {
      parsed.onboarding.riskAssessment = { answers: {} };
      parsed.onboarding.riskVersion = 2;
    }
    parsed.onboarding.riskAssessment = parsed.onboarding.riskAssessment || { answers: {} };
    parsed.onboarding.riskAssessment.answers = parsed.onboarding.riskAssessment.answers || {};
    // Older saves submitted every area at once.
    if (!parsed.onboarding.riskAssessment.submitted) {
      const at = parsed.onboarding.riskAssessment.submittedAt;
      parsed.onboarding.riskAssessment.submitted = at ? Object.fromEntries(Object.keys(parsed.onboarding.riskAssessment.answers).map((topic) => [topic, at])) : {};
    }
    parsed.onboarding.tasks["sustainability-risk"] = parsed.onboarding.riskAssessment.submittedAt ? 1 : 0;
    parsed.onboarding.questionnaireAnswers = parsed.onboarding.questionnaireAnswers || {};
    if (parsed.onboarding.questionnaireVersion !== 2) {
      parsed.onboarding.questionnaireAnswers = {};
      parsed.onboarding.tasks["supplier-questionnaire"] = 0;
      parsed.onboarding.questionnaireVersion = 2;
    }
    parsed.documents = parsed.documents || clone(initial.documents);
    parsed.documents.forEach((document: any, index: number) => {
      document.id = document.id || `DOC-${String(index + 1).padStart(4, "0")}`;
      document.history = document.history || [];
    });
    parsed.onboarding.procurementReview = parsed.onboarding.procurementReview || clone(initial.onboarding.procurementReview);
    if (parsed.onboarding.stageVersion !== 2) {
      parsed.onboarding.procurementReview = clone(initial.onboarding.procurementReview);
      parsed.onboarding.stageVersion = 2;
    }
    parsed.onboarding.announcement = parsed.onboarding.announcement || clone(initial.onboarding.announcement);
    parsed.onboarding.evaluation = parsed.onboarding.evaluation || clone(initial.onboarding.evaluation);
    parsed.onboarding.buyerInterest = parsed.onboarding.buyerInterest || clone(initial.onboarding.buyerInterest);
    // Demo only: an interest recorded before Vendor Codes existed gets the sample code (the real code will come from Sourcing).
    if (parsed.onboarding.buyerInterest.status === "Interested" && !parsed.onboarding.buyerInterest.vendorCode) parsed.onboarding.buyerInterest.vendorCode = DEMO_VENDOR_CODE;
    parsed.requests = parsed.requests.map(policyFields);
    parsed.srm = parsed.srm || clone(initial.srm);
    migrateSrmRecords(parsed.srm, initial.srm);
    parsed.qsl = migrateQsl(parsed.qsl, parsed.profile.id || initial.profile.id);
    for (const record of parsed.srm.ghg) for (const entry of record.cfo || []) entry.scope3Category = normalizeScope3(entry.scope3Category);
    for (const seeded of initial.requests) {
      if (!parsed.requests.some((request: Db["requests"][number]) => request.id === seeded.id)) parsed.requests.unshift(clone(seeded));
    }
    parsed.requests.forEach((request: Db["requests"][number]) => {
      if (!request.buyerRequest) request.buyerRequest = buyerRequestOf(request);
    });
    return parsed as Db;
  } catch (error) {
    console.error("Unable to load saved supplier portal data.", error);
    return createInitialDb();
  }
}

/** Returns false when the browser refused the write. */
export function saveDb(db: Db): boolean {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error("Unable to save supplier portal data.", error);
    return false;
  }
}

export function clearDb(): boolean {
  try {
    localStorage.removeItem(DB_KEY);
    return true;
  } catch (error) {
    console.error("Unable to clear saved supplier portal data.", error);
    return false;
  }
}
