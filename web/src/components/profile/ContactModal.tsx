"use client";

import { useEffect, useRef, useState } from "react";
import DemoFill from "@/components/DemoFill";
import RegField, { focusFirstRegError, type RegFormApi } from "@/components/registration/RegField";
import { useRegUi } from "@/components/registration/useRegUi";
import { useI18n } from "@/lib/i18n";
import { contactFormData, contactRecord, PROFILE_CONTACT_FIELDS, regFieldError, regId, regSetValue, type RegData } from "@/lib/registration";
import { usePortal } from "@/lib/store";

const DEMO_CONTACT: RegData = {
  ctype: "Contact person", prefix: "นาย", firstTh: "สมศักดิ์", lastTh: "รักงาน", firstEn: "Somsak", lastEn: "Rakngan",
  position: "ผู้จัดการ", dept: "ฝ่ายขาย", mobileCc: "+66", mobile: "812345678", email: "somsak@asteron.example",
};

/** Add (index === null) or edit a contact on the Company Profile. The draft reaches the database only on save. */
export default function ContactModal({ index, onClose }: { index: number | null; onClose: () => void }) {
  const { db, mutate, toast } = usePortal();
  const { t } = useI18n();
  const ui = useRegUi();
  const editing = index !== null;
  const [draft, setDraft] = useState<RegData>(() => (editing ? contactFormData(db.profile.contacts[index]) : { ctype: "Contact person", mobileCc: "+66" }));
  const dialogRef = useRef<HTMLDivElement>(null);

  // Extra conditions on top of the onboarding rules, checked against the contacts already saved (the one being edited is skipped).
  const others = db.profile.contacts.filter((_, i) => i !== index);
  const fields = PROFILE_CONTACT_FIELDS.map((f) => {
    if (f.k === "email")
      return { ...f, check: (v: string, d: RegData) => f.check?.(v, d) || (others.some((c) => String(c.email).toLowerCase() === v.toLowerCase()) ? t("This email is already used by another contact.") : "") };
    if (f.k === "ctype")
      return { ...f, check: (v: string) => (v === "Company owner" && others.some((c) => c.type === "Company owner") ? t("A company owner already exists. Edit that contact instead.") : "") };
    return f;
  });

  useEffect(() => {
    document.getElementById(regId("contact", "ctype"))?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (ui.focusTick && dialogRef.current) focusFirstRegError(dialogRef.current);
  }, [ui.focusTick]);

  const form: RegFormApi = {
    scope: "contact",
    data: draft,
    showError: (k) => ui.showError(`contact|${k}`),
    input: (k, value) => setDraft((prev) => ({ ...prev, [k]: value })),
    set: (k, value) => {
      setDraft((prev) => {
        const next = { ...prev };
        regSetValue(fields, next, k, value);
        return next;
      });
      ui.touch(`contact|${k}`);
    },
    check: () => {},
    blur: (k) => ui.touch(`contact|${k}`),
    dateNative: () => {},
    files: () => {},
    removeFile: () => {},
    fileExpiry: () => {},
  };

  const save = () => {
    if (fields.some((f) => regFieldError(f, draft))) {
      ui.setShowAll(true);
      ui.requestFocus();
      return toast("Complete the highlighted fields.");
    }
    mutate((d) => {
      const record = contactRecord(draft, editing ? d.profile.contacts[index] : { status: "Pending review" });
      if (editing) d.profile.contacts[index] = record;
      else d.profile.contacts.push(record);
      if (record.type === "Company owner") Object.assign(d.profile, { contact: record.name, email: record.email });
    });
    onClose();
    toast("Profile information saved locally for this prototype.");
  };

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog form-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" ref={dialogRef}>
        <button type="button" className="modal-close" aria-label={t("Close")} onClick={onClose}>×</button>
        <div className="modal-body">
          <DemoFill onFill={() => setDraft({ ...DEMO_CONTACT })} />
          <h2 id="contact-modal-title">{t(editing ? "Edit contact" : "Add contact")}</h2>
          <div className="reg-grid">
            {fields.filter((f) => !f.show || f.show(draft)).map((f) => <RegField key={f.k} field={f} form={form} />)}
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="button" onClick={onClose}>{t("Cancel")}</button>
          <button type="button" className="button primary" onClick={save}>{t("Save")}</button>
        </div>
      </div>
    </div>
  );
}
