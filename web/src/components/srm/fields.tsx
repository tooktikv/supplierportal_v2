"use client";

import type { ReactNode } from "react";
import Select from "@/components/Select";
import { useI18n } from "@/lib/i18n";

type Span = 1 | 2 | 3 | 4;

/** Numbered form card, same structure as the registration sections. */
export function Section({ num, title, hint, extra, children }: { num?: number; title: ReactNode; hint?: ReactNode; extra?: ReactNode; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <section className="card reg-section">
      <header className="reg-section-head">
        {num ? <span className="reg-sec-num">{num}</span> : null}
        <div className="reg-section-title">
          <h2>{typeof title === "string" ? t(title) : title}</h2>
          {hint ? <p>{typeof hint === "string" ? t(hint) : hint}</p> : null}
        </div>
        {extra ? <div className="srm-head-extra">{extra}</div> : null}
      </header>
      <div className="reg-grid">{children}</div>
    </section>
  );
}

export function Field({ label, name, span = 2, required, error, hint, children }: { label: ReactNode; name: string; span?: Span; required?: boolean; error?: string; hint?: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className={`form-field reg-field reg-s${span} ${error ? "has-error" : ""}`} data-field={name}>
      <label htmlFor={name}>{typeof label === "string" ? t(label) : label}{required && <span className="required"> *</span>}</label>
      {children}
      {hint && <small>{t(hint)}</small>}
      <span className="form-error" role={error ? "alert" : undefined}>{error ? t(error) : error}</span>
    </div>
  );
}

interface InputProps {
  name: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date" | "month" | "textarea" | "select";
  options?: readonly string[];
  placeholder?: string;
  span?: Span;
  required?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
}

export function Input({ name, label, value, onChange, type = "text", options, placeholder, span, required, error, hint, disabled }: InputProps) {
  const { t } = useI18n();
  const control =
    type === "select" ? (
      <Select id={name} value={value} disabled={disabled} clearable placeholder={t(placeholder || "Select")} options={(options ?? []).map((option) => ({ value: option, label: t(option) }))} onChange={onChange} />
    ) : type === "textarea" ? (
      <textarea className="field-control" id={name} rows={3} value={value} disabled={disabled} placeholder={placeholder ? t(placeholder) : undefined} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input className="field-control" id={name} type={type} value={value} disabled={disabled} placeholder={placeholder ? t(placeholder) : undefined} autoComplete="off" onChange={(e) => onChange(e.target.value)} />
    );
  return <Field label={label} name={name} span={span ?? (type === "textarea" ? 4 : 2)} required={required} error={error} hint={hint}>{control}</Field>;
}

export function Radios<T extends string>({ name, label, options, value, onChange, span, required, error, hint, disabled, renderLabel }: {
  name: string; label: ReactNode; options: readonly T[]; value: string; onChange: (value: T) => void; span?: Span; required?: boolean; error?: string; hint?: string; disabled?: boolean;
  /** Overrides the visible text of an option; the stored value stays unchanged. */
  renderLabel?: (option: T) => string;
}) {
  const { t } = useI18n();
  return (
    <Field label={label} name={name} span={span ?? 4} required={required} error={error} hint={hint}>
      <div className="reg-radio-row" role="radiogroup" aria-label={typeof label === "string" ? t(label) : name}>
        {options.map((option) => (
          <label className="reg-radio" key={option}>
            <input type="radio" name={name} checked={value === option} disabled={disabled} onChange={() => onChange(option)} />
            <span>{renderLabel ? renderLabel(option) : t(option)}</span>
          </label>
        ))}
      </div>
    </Field>
  );
}

export { default as Upload } from "@/components/FileUpload";

/** Dashed full-width add action used between repeatable sets. */
export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="srm-add" onClick={onClick}>{children}</button>;
}

/** Sticky-free footer card with a status note and the main actions. */
export function Footer({ note, children }: { note?: ReactNode; children: ReactNode }) {
  return (
    <div className="card srm-footer">
      <span className="reg-footer-note">{note}</span>
      <div className="srm-footer-actions">{children}</div>
    </div>
  );
}
