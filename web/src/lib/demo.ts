// TEMPORARY demo shortcuts: set DEMO_TOOLS to false (or delete this file and its callers) before production.
import { COMPANY, learningQuestions, REG_IMPORTED_DATA, supplierQuestionnaire, thaiLaborItems } from "./data";
import { highRiskTopics } from "./onboarding";
import { RISK_QUESTIONS } from "./risk";
import type { SampleSubmission } from "./sample-request-flow";
import { addTwoYears, HR_STANDARDS, PROJECT_TYPES, SCOPE3_CATEGORIES, SOURCING_OWNERS, type CfoEntry, type CfpEntry, type GhgRecord, type GovRecord, type HrRecord, type SrmProject } from "./srm";
import { TLS_QUESTIONS } from "./tls-assessment";
import type { Db, FileMeta } from "./types";
import { emptyLine, emptySkill, type QslRequest, type QslResponse } from "./qsl";

export const DEMO_TOOLS = true;

/** Mutates a rate card response so every rate-card field passes validation; evidence is left for the user to attach. */
export function fillDemoRateCard(request: QslRequest, response: QslResponse) {
  const year = new Date().getFullYear();
  Object.assign(response, {
    currency: request.currencies[0], rateBasis: request.rateBases.includes("Daily") ? "Daily" : request.rateBases[0],
    effectiveFrom: `${year}-01-01`, validUntil: `${year + 1}-12-31`, leadTimeDays: "14", paymentTermsDays: "45", overtimeWeekday: "1.5", overtimeHoliday: "3", escalationPct: "3",
  });
  let optionalKept = false;
  for (const criterion of request.criteria) {
    const keep = criterion.mandatory || !optionalKept;
    if (!criterion.mandatory && keep) optionalKept = true;
    const skill = (response.skills[criterion.id] ??= emptySkill());
    if (!keep) {
      Object.assign(skill, { offered: "No", selfRating: "", lines: [] });
      continue;
    }
    skill.offered = "Yes";
    skill.selfRating = "3";
    skill.lines = [[2, 6, 3, 1400], [3, 4, 6, 1900], [4, 2, 10, 2600]].map(([level, headcount, years, rate]) => ({ ...emptyLine(), level: String(level), headcount: String(headcount), avgYears: String(years), rate: String(rate) }));
  }
}

const file = (name: string, type = "application/pdf", expiry = "2027-12-31"): FileMeta => ({ name, size: 240000, type, ...(type === "application/pdf" ? { expiry } : {}) });

/** Simulates the other registration system reporting a different company type. */
export function toggleDemoCompanyType(db: Db) {
  const data = db.registration.data;
  data.companyType = data.companyType === "บุคคลธรรมดา" ? "นิติบุคคล" : "บุคคลธรรมดา";
  data.o_same = false;
}

/** Mutates db.registration so every registration step passes validation. */
export function fillDemoRegistration(db: Db) {
  const r = db.registration;
  r.cocAccepted = true;
  r.cocAt = r.cocAt || new Date().toISOString();
  const sameAsContact = r.data.companyType === "บุคคลธรรมดา" && r.data.o_same;
  r.data = {
    ...REG_IMPORTED_DATA,
    ...r.data,
    ...(sameAsContact
      ? {}
      : {
          o_prefix: "นาย", o_firstTh: "สมชาย", o_lastTh: "ใจดี", o_firstEn: "Somchai", o_lastEn: "Jaidee",
          o_position: "กรรมการผู้จัดการ", o_positionOther: "", o_dept: "ฝ่ายบริหาร", o_deptOther: "", o_phone: "022345678", o_mobileCc: "+66", o_mobile: "898765432", o_email: "somchai@asteron.example",
        }),
    lat: "13.7279", lng: "100.5241",
    f_companyInfo: [file("company-info.pdf")], f_certificate: [file("company-certificate.pdf")], f_vat20: [file("vat-pp20.pdf")],
    f_signerId: [file("signer-id.pdf")], f_idCopy: [file("id-card.pdf")], f_houseReg: [file("house-registration.pdf")],
    f_sitePhotos: [file("site-photo.png", "image/png")], photoConfirm: true,
  };
  r.categories = [{ main: "อะไหล่และอุปกรณ์", sub: "อุปกรณ์ความปลอดภัย", material: "อุปกรณ์ป้องกันส่วนบุคคล", details: "Demo category details.", files: [file("catalog.pdf")] }];
}

const now = () => new Date().toISOString();

export function fillDemoLearning(db: Db) {
  const answers = Object.fromEntries(learningQuestions.map((question, index) => [index, question.answer]));
  Object.assign(db.onboarding.learningFlow, {
    videoCompleted: true, consentAccepted: true, acceptedAt: now(), policyVersion: "1.0", quizVersion: 2, step: 2,
    answers, result: { score: learningQuestions.length, passed: true, answers: { ...answers } },
  });
  db.onboarding.tasks["sourcing-policy"] = 3;
}

export function fillDemoThaiLabor(db: Db) {
  db.onboarding.thaiLabor = { accepted: Object.fromEntries(thaiLaborItems.map((item) => [item.id, now()])), step: thaiLaborItems.length - 1 };
  db.onboarding.tasks["thai-labor-standard"] = thaiLaborItems.length;
}

export function fillDemoCommitment(db: Db) {
  Object.assign(db.onboarding.thaiCommitment, { accepted: true, acceptedAt: now(), method: "Signed", signedAt: now(), files: [] });
}

export function fillDemoAssessment(db: Db) {
  Object.assign(db.onboarding.thaiAssessment, {
    male: "70", female: "50", certified: "ไม่มี", certFiles: [], otherStandards: "ISO 9001",
    answers: Object.fromEntries(TLS_QUESTIONS.map((question) => [question.n, "ใช่"])), notes: "",
  });
}

export function fillDemoQuestionnaire(db: Db) {
  for (const [key, , documents] of supplierQuestionnaire) {
    if (documents === "system") continue;
    db.onboarding.questionnaireAnswers[key] = { answer: "Yes", documentType: Array.isArray(documents) ? documents[0] : "", files: [file(`${key}.pdf`)], note: "" };
  }
}

/** Answers every High-risk topic with the correct choices. */
export function fillDemoRisk(db: Db) {
  for (const topic of highRiskTopics(db)) {
    db.onboarding.riskAssessment.answers[topic] = Object.fromEntries(RISK_QUESTIONS[topic].map((item, index) => [index, item.answer]));
  }
}

/** Answers every High-risk topic wrongly, so the area stays High and SQM creates a CAR. */
export function fillDemoRiskFail(db: Db) {
  for (const topic of highRiskTopics(db)) {
    db.onboarding.riskAssessment.answers[topic] = Object.fromEntries(RISK_QUESTIONS[topic].map((item, index) => [index, (item.answer + 1) % 3]));
  }
}

// Stand-ins for the Sourcing-side system (SLM), which is not built yet.
const today = () => new Date().toISOString().slice(0, 10);

export function simulateProcurementReview(db: Db) {
  db.onboarding.procurementReview = { status: "Completed", updated: today() };
}

export function simulateAnnouncement(db: Db) {
  db.onboarding.announcement = { status: "Completed", updated: today() };
}

export function simulateEvaluation(db: Db) {
  db.onboarding.evaluation = { status: "Completed", updated: today() };
}

export const DEMO_VENDOR_CODE = "V100248";

export function simulateBuyerInterest(db: Db) {
  db.onboarding.buyerInterest = { status: "Interested", buyer: "Olivia Martin · Northstar Procurement", at: today(), vendorCode: DEMO_VENDOR_CODE };
}

export function resetSimulatedStages(db: Db) {
  db.onboarding.procurementReview = { status: "Pending", updated: "" };
  db.onboarding.announcement = { status: "Not Started" };
  db.onboarding.evaluation = { status: "Pending" };
  db.onboarding.buyerInterest = { status: "None" };
}

export function fillDemoProject(project: SrmProject) {
  Object.assign(project, {
    selectType: "Innovation", name: "Demo: lightweight packaging redesign", projectType: PROJECT_TYPES.Innovation[2], owner: SOURCING_OWNERS[0],
    objective: "Reduce packaging weight by redesigning the outer carton. Demo data.", benefit: "8.50", indicator: "%",
    startDate: "2026-11-01", endDate: addTwoYears("2026-11-01"), endEdited: false, files: [file("project-brief.pdf")],
    updateMonth: "2026-10", progress: "In progress", progressFiles: [], details: "Demo progress update.",
  });
}

export function fillDemoGhg(ghg: GhgRecord) {
  ghg.type = ghg.type || "CFO";
  ghg.cfo.forEach((entry: CfoEntry) =>
    Object.assign(entry, { certNo: "TGO CFO FY26-01-001", standard: "ISO 14064", scopeDate: "2025-12-31", scope1: "120.50", scope2: "80.25", scope3: "340.00", scope3Category: SCOPE3_CATEGORIES[0], production: "15000", unit: "tonne", files: [file("cfo-certificate.pdf")] }),
  );
  ghg.cfp.forEach((entry: CfpEntry) =>
    Object.assign(entry, { certNo: "TGO CFP FY26-01-001", standard: "ISO 14067", product: "Demo certified product", perUnit: "0.85", unit: "kg", scope: "B2B", period: "2026-01-01", files: [file("cfp-certificate.pdf")] }),
  );
}

export function fillDemoHumanRights(record: HrRecord) {
  Object.assign(record, { standard: HR_STANDARDS[0], other: "", expiry: "2027-12-31", files: [file("human-rights-certificate.pdf")] });
}

export function fillDemoGovernance(gov: GovRecord) {
  Object.assign(gov, { cac: "Yes", cacExpiry: "2027-06-30", cacFiles: [file("cac-membership.pdf")], coc: "Yes", cocFiles: [file("code-of-conduct.pdf")] });
}

export function demoSampleSubmission(current: SampleSubmission, options: { onsite: boolean; documentsRequired: boolean }): SampleSubmission {
  const visit = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  return {
    ...current,
    productCode: current.productCode || "DEMO-001",
    specification: current.specification || "Demo specification: material, dimensions and performance as requested by Buyer.",
    contactName: current.contactName || COMPANY.contact,
    contactEmail: current.contactEmail || COMPANY.email,
    files: options.documentsRequired && !current.files.length ? [file("sample-specification.pdf")] : current.files,
    ...(options.onsite
      ? { quantity: current.quantity || "2", unit: current.unit || "pieces", siteName: "Asteron Portland Manufacturing", siteAddress: "2400 Harbor Way, Suite 100, Portland, OR 97201", visitDate: visit, visitTime: "10:00", visitNotes: "", contactPhone: COMPANY.phone.replace(/[^\d+]/g, "") }
      : {}),
  };
}
