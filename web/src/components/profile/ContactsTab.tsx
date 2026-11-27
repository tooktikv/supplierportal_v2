"use client";

import { Badge } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { usePortal } from "@/lib/store";

export default function ContactsTab({ onAdd, onEdit }: { onAdd: () => void; onEdit: (index: number) => void }) {
  const { db } = usePortal();
  const { t } = useI18n();

  return (
    <>
      <h2>
        {t("Contact persons")}{" "}
        <button className="button" onClick={onAdd}>
          ＋ {t("Add contact")}
        </button>
      </h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("Name")}</th>
              <th>{t("Role")}</th>
              <th>{t("Contact type")}</th>
              <th>{t("Status")}</th>
              <th>{t("Email")}</th>
              <th>{t("Mobile number")}</th>
              <th aria-label={t("Edit")} />
            </tr>
          </thead>
          <tbody>
            {db.profile.contacts.map((c, i) => (
              <tr key={i}>
                <td>
                  <strong>{c.name}</strong>
                  {c.nameEn && <small className="cell-sub">{c.nameEn}</small>}
                </td>
                <td>{t(c.role)}</td>
                <td>{t(c.type || (i === 0 ? "Company owner" : "Contact person"))}</td>
                <td>
                  <Badge status={c.status} />
                </td>
                <td>{c.email}</td>
                <td>{c.mobile ? `${c.mobileCc || "+66"} ${c.mobile}` : c.phone}</td>
                <td className="cell-actions">
                  <button className="button small" onClick={() => onEdit(i)} aria-label={t("Edit contact")}>
                    {t("Edit")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
