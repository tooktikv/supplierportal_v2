"use client";

import { useState } from "react";
import { searchAddresses, type AddressPlace } from "@/lib/address-search";
import { GOOGLE_MAPS_KEY } from "@/lib/google-maps";
import { MOCK_ADDRESS_EXAMPLES } from "@/lib/map-mock";
import { useI18n } from "@/lib/i18n";

/** Address search: the supplier picks a result and the caller fills the address fields and the pin from it. */
export default function AddressSearch({ onSelect, picked }: { onSelect: (place: AddressPlace) => void; picked?: string }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AddressPlace[] | null>(null);
  const [status, setStatus] = useState<"" | "busy" | "error">("");

  const search = async () => {
    if (!query.trim()) return;
    setStatus("busy");
    try {
      setResults(await searchAddresses(query));
      setStatus("");
    } catch {
      setResults(null);
      setStatus("error");
    }
  };

  return (
    <div className="addr-search">
      <label htmlFor="addr-search-input">{t("Search address")}</label>
      <div className="reg-map-search">
        <input
          className="field-control"
          id="addr-search-input"
          type="text"
          name="addr-search-find"
          placeholder={t("Search an address or place name")}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-1p-ignore="true"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void search();
            }
          }}
        />
        <button type="button" className="button" onClick={() => void search()} disabled={status === "busy" || !query.trim()}>
          {t("ค้นหา")}
        </button>
      </div>
      {picked ? (
        <p className="addr-picked" role="status">
          ✓ {t("Filled from search")}: {picked}
        </p>
      ) : (
        <p className="reg-map-hint">{t("Pick a result to fill the address and place the pin. You can still edit the details afterwards.")}</p>
      )}
      {status === "error" && <p className="reg-map-hint warn">{t("ค้นหาไม่สำเร็จ กรุณาลองใหม่")}</p>}
      {results && results.length === 0 && (
        <p className="reg-map-hint warn">
          {t("No address found")}
          {!GOOGLE_MAPS_KEY && ` · ${t("The mock-up only knows sample places such as")} ${MOCK_ADDRESS_EXAMPLES.join(", ")}`}
        </p>
      )}
      {results && results.length > 0 && (
        <ul className="addr-results" aria-label={t("Search results")}>
          {results.map((place) => (
            <li key={place.label}>
              <button
                type="button"
                onClick={() => {
                  onSelect(place);
                  setResults(null);
                  setQuery("");
                }}
              >
                {place.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
