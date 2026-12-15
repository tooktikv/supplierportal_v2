import { registrationDone } from "./onboarding";
import type { Db } from "./types";

export function hasCpfSrmAccess(db: Db) {
  return registrationDone(db) && Boolean(db.profile.id) && db.cpfSrmGrant?.supplierId === db.profile.id;
}
