import type { Db } from "./types";

type Registration = Db["registration"];

/** What is kept for an unfinished registration: everything the supplier typed, and where they were. */
export interface RegistrationDraft {
  savedAt: string;
  step: number;
  cocAccepted: boolean;
  cocAt?: string;
  data: Registration["data"];
  categories: Registration["categories"];
}

/**
 * Where drafts live. The prototype keeps them in the browser; a real backend only has to provide these three calls
 * (for example PUT/GET/DELETE of the draft for the signed-in supplier) and pass it to setDraftStorage.
 */
export interface DraftStorage {
  load: () => RegistrationDraft | null;
  save: (draft: RegistrationDraft) => boolean;
  remove: () => boolean;
}

const DRAFT_KEY = "northstar-registration-draft-v1";
/** A draft nobody came back to is dropped after this long. */
export const DRAFT_MAX_AGE_DAYS = 30;

/** Own key, separate from the portal db, so the draft survives when the portal data is cleared or the session ends. */
const browserStorage: DraftStorage = {
  load() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? (JSON.parse(raw) as RegistrationDraft) : null;
    } catch {
      return null;
    }
  },
  save(draft) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      return true;
    } catch (error) {
      console.error("Unable to save the registration draft.", error);
      return false;
    }
  },
  remove() {
    try {
      localStorage.removeItem(DRAFT_KEY);
      return true;
    } catch {
      return false;
    }
  },
};

let storage: DraftStorage = browserStorage;

export function setDraftStorage(next: DraftStorage) {
  storage = next;
}

// Verification results are derived from the pin and the address, so they are recomputed after a restore.
const TRANSIENT_KEYS = ["loc_key", "loc_err"];

function isUsable(draft: RegistrationDraft | null): draft is RegistrationDraft {
  if (!draft || typeof draft !== "object" || !draft.data || !Array.isArray(draft.categories)) return false;
  const age = Date.now() - new Date(draft.savedAt).getTime();
  return Number.isFinite(age) && age <= DRAFT_MAX_AGE_DAYS * 86_400_000;
}

/** Keeps the draft in step with the registration: saved while it is unfinished, removed once it is submitted. */
export function syncRegistrationDraft(r: Registration) {
  if (r.status === "Submitted") {
    storage.remove();
    return;
  }
  const data = { ...r.data };
  TRANSIENT_KEYS.forEach((k) => delete data[k]);
  storage.save({ savedAt: new Date().toISOString(), step: r.step, cocAccepted: r.cocAccepted, cocAt: r.cocAt, data, categories: structuredClone(r.categories) });
}

/** Puts a saved draft back into db.registration when it is still unfinished. Returns true when something was restored. */
export function restoreRegistrationDraft(db: Db): boolean {
  const r = db.registration;
  if (r.status === "Submitted") return false;
  const draft = storage.load();
  if (!isUsable(draft)) {
    if (draft) storage.remove();
    return false;
  }
  r.data = { ...r.data, ...draft.data };
  r.categories = draft.categories.length ? draft.categories : r.categories;
  r.step = Math.max(1, Math.min(4, Number(draft.step) || 1));
  r.cocAccepted = Boolean(draft.cocAccepted);
  if (draft.cocAt) r.cocAt = draft.cocAt;
  return true;
}

export function clearRegistrationDraft() {
  storage.remove();
}
