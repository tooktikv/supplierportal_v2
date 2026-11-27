"use client";

import { useState } from "react";
import { kb } from "@/components/sample-requests/sample-utils";
import { todayIso, trackFile } from "@/lib/docs";
import { useI18n } from "@/lib/i18n";
import { usePortal } from "@/lib/store";
import type { FileMeta } from "@/lib/types";

type Span = 1 | 2 | 3 | 4;

interface FileUploadProps {
  name: string;
  label: string;
  files: FileMeta[];
  onChange: (files: FileMeta[]) => void;
  /** Maximum number of files; omit for no limit. */
  max?: number;
  /** Accepted extensions without the dot. */
  accept?: string[];
  maxMb?: number;
  /** Extra per-file check; return a message to reject the file (`{mb}` is replaced with `maxMb`). */
  validate?: (file: File) => string | null;
  /** Adds an optional expiry date to every uploaded file. */
  expiry?: boolean;
  span?: Span;
  required?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
}

const EXT_LABEL: Record<string, string> = { pdf: "PDF", docx: "DOCX", jpg: "JPG", jpeg: "JPG", png: "PNG" };
const extOf = (fileName: string) => (fileName.split(".").pop() ?? "").toLowerCase();

function ExpiryInput({ value, disabled, onChange }: { value?: string; disabled?: boolean; onChange: (value: string) => void }) {
  const { toast } = usePortal();
  const { t } = useI18n();
  return (
    <label className="file-expiry">
      {t("Expiry date")}
      <input
        type="date"
        min={todayIso()}
        value={value || ""}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.value && e.target.value < todayIso()) return toast("Expiry date cannot be in the past.");
          onChange(e.target.value);
        }}
      />
    </label>
  );
}

/** The portal's single upload card: drop zone, per-file validation, file list with Remove and optional expiry dates. */
export default function FileUpload({ name, label, files, onChange, max, accept = ["pdf"], maxMb = 5, validate, expiry, span = 4, required, error, hint, disabled }: FileUploadProps) {
  const { toast } = usePortal();
  const { t } = useI18n();
  const [over, setOver] = useState(false);
  const full = max !== undefined && files.length >= max;
  const locked = full || Boolean(disabled);
  const multiple = max === undefined || max > 1;
  const types = Array.from(new Set(accept.map((ext) => EXT_LABEL[ext] || ext.toUpperCase()))).join(", ");
  const defaultHint = max === 1 ? t("{types} · 1 file · max {mb} MB", { types, mb: maxMb })
    : max ? t("{types} · up to {max} files · max {mb} MB per file", { types, max, mb: maxMb })
    : t("{types} · max {mb} MB per file", { types, mb: maxMb });

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    if (max !== undefined && files.length + list.length > max) return toast(t(max > 1 ? "Upload up to {max} files." : "Upload up to 1 file.", { max }));
    const picked: FileMeta[] = [];
    for (const file of Array.from(list)) {
      if (!accept.includes(extOf(file.name)) || (accept.length === 1 && accept[0] === "pdf" && file.type && file.type !== "application/pdf")) {
        return toast(t("{name} is not a supported file type.", { name: file.name }));
      }
      if (file.size > maxMb * 1024 * 1024) return toast(t("{name} exceeds the {mb} MB limit.", { name: file.name, mb: maxMb }));
      const problem = validate?.(file);
      if (problem) return toast(t(problem, { mb: maxMb }));
      picked.push(trackFile(file, file.type || extOf(file.name)));
    }
    onChange([...files, ...picked]);
  };

  return (
    <div className={`form-field reg-field reg-s${span} ${error ? "has-error" : ""}`} data-field={name}>
      <div className={`doc-card ${files.length ? "done" : ""}`}>
        <div className="doc-card-head">
          <span className="doc-icon">▤</span>
          <div>
            <strong>{t(label)}{required && <span className="required"> *</span>}</strong>
            <small>{hint ? t(hint) : defaultHint}</small>
          </div>
          <span className="doc-state">
            {files.length ? (max === undefined ? t("✓ Uploaded {n}", { n: files.length }) : t("✓ Uploaded {n}/{max}", { n: files.length, max })) : required ? t("Not uploaded") : t("Optional")}
          </span>
        </div>
        <label className={`doc-drop ${locked ? "full" : ""} ${over ? "over" : ""}`} onDragEnter={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={() => setOver(false)}>
          <input type="file" accept={accept.map((ext) => `.${ext}`).join(",")} multiple={multiple} disabled={locked} aria-label={t(label)} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
          <span className="doc-drop-icon">↑</span>
          <span>
            <b>
              {full ? t(max === 1 ? "Maximum 1 file uploaded" : "Maximum {max} files uploaded", { max }) : <>{t(multiple ? "Drag files here or" : "Drag a file here or")} <u>{t(multiple ? "choose files" : "choose a file")}</u></>}
            </b>
          </span>
        </label>
        {files.length > 0 && (
          <div className="file-list">
            {files.map((file, index) => (
              <div className="file-row" key={file.uid || `${file.name}-${index}`}>
                <span className="file-ico">{extOf(file.name).toUpperCase().slice(0, 4)}</span>
                <span className="file-name">{file.name}<small>{kb(file.size)} KB</small></span>
                {!disabled && <button type="button" aria-label={t("Remove {name}", { name: file.name })} onClick={() => onChange(files.filter((_, position) => position !== index))}>{t("Remove")}</button>}
                {expiry && <ExpiryInput value={file.expiry} disabled={disabled} onChange={(value) => onChange(files.map((item, position) => (position === index ? { ...item, expiry: value } : item)))} />}
              </div>
            ))}
          </div>
        )}
      </div>
      <span className="form-error" role={error ? "alert" : undefined}>{error ? t(error) : error}</span>
    </div>
  );
}
