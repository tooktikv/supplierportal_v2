/* eslint-disable @typescript-eslint/no-explicit-any -- records are JSON-like, as in the mock-up */
// Loose domain types: the mock-up stores JSON-like records, so a few index signatures are kept on purpose.

/** Stage of a CAR/CAP in SQM; SQM owns the stage and pushes every change back to the Supplier Portal. */
export type CarStage = "CAR Issued" | "CAP Submitted" | "CAP Revision Required" | "CAR Closed";

/** Mirror of a CAR held in SQM (Supplier Quality Management). */
interface CarRecord {
  carNo: string;
  stage: CarStage;
  createdAt: string;
  /** Last time SQM sent a stage change back to the portal. */
  updatedAt: string;
}

export interface FileMeta {
  name: string;
  size?: number;
  type?: string;
  expiry?: string;
  /** Session-only key for the object URL used by previews (see lib/docs.ts). */
  uid?: string;
}

export interface RequestRec {
  buyerRequest?: import("./sample-request-flow").BuyerSampleRequest;
  supplierSubmission?: import("./sample-request-flow").SampleSubmission;
  supplierSubmissionHistory?: import("./sample-request-flow").SampleSubmission[];
  id: string;
  name: string;
  code: string;
  category: string;
  type: string;
  status: string;
  created: string;
  updated: string;
  history: [string, string][];
  files?: FileMeta[];
  revisions?: { date: string; comments?: string; files?: FileMeta[]; quantity?: string; delivery?: string }[];
  [key: string]: any;
}

export interface DocVersion {
  version: number;
  date: string;
  files: FileMeta[];
}

export interface DocRecord {
  id?: string;
  name: string;
  type: string;
  related: string;
  issue: string;
  expiry: string;
  status: string;
  group: string;
  history?: any[];
}

export interface Question {
  text: string;
  options: string[];
  answer: number;
  explanation: string;
}

/** [key, question, documentTypes | "system", maxFiles] */
export type QuestionnaireItem = [string, string, (string[] | "system")?, number?];

export interface Db {
  requests: RequestRec[];
  registration: {
    status: string;
    cocAccepted: boolean;
    cocAt?: string;
    submittedAt?: string;
    step: number;
    data: Record<string, any>;
    categories: Record<string, any>[];
  };
  profile: {
    company: string;
    id: string;
    registration: string;
    contact: string;
    email: string;
    phone: string;
    site: string;
    categories: string[];
    onboardingCategory: string;
    contacts: Record<string, any>[];
    factories: Record<string, any>[];
    products: Record<string, any>[];
  };
  onboarding: Record<string, any> & {
    tasks: Record<string, number>;
    riskAssessment: {
      answers: Record<string, Record<number, number>>;
      submittedAt?: string;
      /** Time each High-rated area was submitted; an area is locked once it is here. */
      submitted?: Record<string, string>;
      /** CAR auto-created in SQM for each area that is still High after the assessment (keyed by topic). */
      car?: Record<string, CarRecord>;
    };
    questionnaireAnswers: Record<string, any>;
    learningFlow: Record<string, any>;
  };
  documents: DocRecord[];
  srm: import("./srm").SrmState;
  cpfSrmGrant?: { supplierId: string };
  qsl: import("./qsl").QslState;
}
