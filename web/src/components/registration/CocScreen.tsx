"use client";

import { useState } from "react";
import { COMPANY } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { usePortal } from "@/lib/store";

const TERMS_META = { version: "1.2", effective: "01/05/2026" };
const TERMS_INTRO = "To use the CPF Supplier Portal, which Charoen Pokphand Foods Public Company Limited (\"CPF\") uses to store CPF's supplier information, the user acknowledges and agrees to comply with all of CPF's conditions as follows:";
const TERMS_ACCEPTANCE = "I (the user) have read and understood the above terms and conditions in full, and agree to comply with the CPF Supplier Portal registration terms and conditions as CPF specifies, both those in effect at the time of registration and any later changes.";

const TERMS = [
  [
    "Once the user agrees to these Terms and Conditions, CPF agrees to let the user use the CPF Supplier Portal as a channel for suppliers to offer initial products and services and as a platform for CPF's supplier management. The user must not cause damage, infringe the rights of others, or act contrary to the law or public morals.",
  ],
  [
    "The user warrants that the user's information, documents and any details shown or submitted to CPF, in any form or channel and whether submitted personally or by a person the user assigns, are complete, correct and authentic, and that CPF may use them to provide the service and to update information in CPF's systems.",
    "For data or documents uploaded to the CPF Supplier Portal, the user warrants that they are correct and have not been altered, modified or forged to mislead or to gain an improper benefit. If CPF can later prove that such data is incorrect and/or forged, the user consents to CPF suspending the user's access and removing the user from CPF's supplier accounts without prior notice, and to CPF claiming damages from the user (if any).",
    "The user acknowledges and accepts that CPF may verify and compare the user's legal entity data, company registration data, authorized signatory data and registered address with government sources or relevant agencies, such as the Department of Business Development (DBD), through system checks or by staff, to confirm accuracy and reliability and to support the registration or update of supplier information.",
  ],
  [
    "The login credentials for the CPF Supplier Portal (username and password) must be kept secure and must never be disclosed to or used by unauthorized persons. If they are used without authorization or lost for any reason, the user will notify CPF immediately. Any transaction made in the CPF Supplier Portal with these credentials, whether or not with the user's consent, is deemed made by the user and is binding on the user.",
  ],
  [
    "The user must not use the CPF Supplier Portal to improperly access others' data, or to disturb, intercept, damage, destroy, alter or add to others' data without permission.",
  ],
  [
    "The user warrants that the user has the authority to provide to CPF the personal data of directors, authorized signatories, attorneys and any other related persons, both at registration and afterwards. All such data subjects acknowledge and permit CPF to collect, use, disclose, transfer and/or process such personal data in the CPF Supplier Portal, including all data CPF receives directly and indirectly, for the use of the system and services from CPF and its affiliates. The user will give the Privacy Notice required by personal data protection law on CPF's behalf, obtain consent from data subjects in CPF's form (if any), submit the consent forms together with the personal data to CPF, and fully comply with personal data protection law.",
    "The user acknowledges that CPF may collect, use and verify personal data in government databases or official documents relating to the user's legal entity, such as data on directors, authorized signatories or attorneys, for identity verification, risk prevention and compliance with the company's supplier governance process.",
  ],
  [
    "Registration for the CPF Supplier Portal is complete only when the user has filled in and submitted all documents through the system as CPF requires. If the user fails to submit or provide additional information/documents within the specified period, CPF reserves the right not to consider that registration.",
  ],
  [
    "The user acknowledges and agrees that CPF needs to monitor, detect, record and retain computer traffic data and user data, and to disclose, copy and hand over such data to the relevant officials when there is reasonable cause to believe an offence has been committed.",
  ],
  [
    "CPF reserves the right to amend, change or cancel any terms and conditions of the CPF Supplier Portal service without prior notice to the user.",
  ],
];

export default function CocScreen() {
  const { mutate, toast } = usePortal();
  const { t } = useI18n();
  const [accepted, setAccepted] = useState(false);

  const start = () => {
    if (!accepted) return toast("กรุณายอมรับ CoC และ T&D");
    mutate((d) => {
      d.registration.cocAccepted = true;
      d.registration.cocAt = new Date().toISOString();
    });
  };

  return (
    <div className="reg-coc-wrap">
      <section className="card reg-section">
        <header className="reg-section-head">
          <span className="reg-sec-num">§</span>
          <div className="reg-section-title">
            <h2>{t("ข้อกำหนดและเงื่อนไข (CoC / T&D)")}</h2>
            <p>{t("อ่านและยอมรับก่อนเริ่มลงทะเบียนข้อมูลผู้ขาย")}</p>
          </div>
        </header>
        <div className="notice">{t("เข้าสู่ระบบด้วย {email} · ผู้ขายใหม่ต้องยอมรับ CoC และ T&D ก่อนลงทะเบียนข้อมูลผู้ขาย", { email: COMPANY.email })}</div>
        <div className="policy-document policy-preview" role="region" aria-label="CoC and T&amp;D">
          <h4>{t("CPF Supplier Portal Terms and Conditions of Use")}</h4>
          <p>{t(TERMS_INTRO)}</p>
          <ol className="tc-list">
            {TERMS.map((paragraphs) => (
              <li key={paragraphs[0]}>
                {paragraphs.map((text) => (
                  <p key={text}>{t(text)}</p>
                ))}
              </li>
            ))}
          </ol>
          <p>{t(TERMS_ACCEPTANCE)}</p>
          <p className="mock-note">
            {t("Version {version}", { version: TERMS_META.version })} · {t("Updated: added verification of data with DBD")} · {t("Effective date: {date}", { date: TERMS_META.effective })}
          </p>
        </div>
        <label className="commitment-row">
          <input id="reg-coc" type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          <span>
            {t("Accept CoC and T&D")} <span className="required">*</span>
          </span>
        </label>
        <div className="reg-actions">
          <button className="button primary" id="reg-coc-start" disabled={!accepted} onClick={start}>
            {t("ยอมรับและเริ่มลงทะเบียน")}
          </button>
        </div>
      </section>
    </div>
  );
}
