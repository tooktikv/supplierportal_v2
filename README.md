# Northstar Supplier Portal prototype

## Run locally

The app lives in [web/](web) (Next.js). It has no backend; all data is fictional and saved in the brows.

```bash
npm install
npm run dev      # http://localhost:3000
```

Every command runs from the repository root and is forwarded to [web/](web): `npm run dev`, `build`, `start`, `lint`, `typecheck`, `build:offline`, and `check` (lint + typecheck + build). `npm install` at the root also installs the `web/` dependencies.

The location map in registration uses Google Maps. Create `web/.env.local` (git-ignored) with a browser key that has the **Maps JavaScript API** and **Geocoding API** enabled, then restart `npm run dev`:

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-key
```

Without it the map shows a "not configured" message and coordinates can still be typed.

## Supplier-facing features

- Supplier onboarding landing page with progress stages and task actions
- A five-stage onboarding tracker with persistent learning, risk assessment, and supplier questionnaire tasks
- Sample request list with combined search, status, category, sample-type, and date filters
- Buyer-driven sample requests: the Buyer opens a request and the supplier provides sample information (draft, submit, resubmit)
- Request detail pages, status history, evaluator feedback, and response/resubmission history
- Company profile tabs for company/owner information, contacts, manufacturing sites, documents, products, and risk assessment; document status filters
- Documents live only in Company Profile > Important documents (the separate Documents menu was removed). The tab has status filters (All, Under Review, Approved, Expiring Soon, Expired, Required) and an Add document button; View opens one modal that holds the preview, the details and the version history (pick a version to preview it, Upload new version adds one). Columns: Upload source (Supplier registration, Pre-screening, Sample request, Manual upload), Latest upload and Expiry. Every upload screen (registration documents, questionnaire PDFs, sample request attachments/responses, Add document) has an optional per-file expiry date; documents within 30 days of expiry show Expiring Soon and past dates show Expired. Questionnaire and sample-request files are added to the list on submit.
- Upload history is per document: uploading again under the same document name and type (Add document with the same name and type, or Upload new version in the modal) adds a new version and keeps the older ones, each with its own Preview.
- Each Preview opens in a modal. Every preview is overlaid with a "Copy" stamp showing the signed-in email and the preview time (ICT). Files uploaded in the current browser session show the real PDF/image; seeded records and files from earlier sessions show a mock page, because file contents are not stored.
- Manufacturing sites: "＋ เพิ่มข้อมูลโรงงาน" opens a modal (ชื่อโรงงาน, ประเทศ, ที่อยู่, จังหวัด/เขต/แขวง, รหัสไปรษณีย์, ละติจูด/ลองจิจูด, ค้นหาสถานที่ + แผนที่) with validation; Save adds a row, Back/×/Esc closes without saving. The map is only an embed driven by the coordinates or search text; there is no real geocoding.
- Local profile editing, contact registration, document metadata upload/history, and structured supplier questionnaire responses
- Responsive navigation and layouts
- Qualification & Skill Rate Card (`/qualification`): Buyer-driven requests from SLM; per-skill self-rating plus rate lines (level, headcount, average years, rate) and commercial terms; evidence linked to documents in Company Profile; read-only snapshot of the Shared Supplier Profile; submit, additional-information replies and revisions; status, released result (outcome, tier, verified ratings) and history. Self-rating and verified rating are stored apart, and a submitted version is never overwritten.

## Mock behavior and assumptions

- Supplier Registration is the first item under Your tasks on the Supplier Onboarding page (the landing page) while the supplier is unregistered, and opens as a sub page rather than a menu item. Until it is submitted, the other tasks and the Sample Request, Company Profile and Notifications menus stay visible but disabled. The form has a step/section navigator with live required-field progress. Flow: accept CoC / T&D, then four steps (general information with contact, owner, address and coordinates; important documents; product categories with repeatable category groups; review and submit). Validation follows the supplied field rules (required, length, Thai/English-only, phone 9-15 digits, DD-MM-YYYY, latitude/longitude ranges, PDF or PNG/JPG up to 5 MB and 5 files). Conditional fields: branch name only for "สาขา", other position/department only for "อื่นๆ", ภ.พ.20 only when VAT-registered, and the document list switches between juridical and natural person. Submitting populates the Company Profile and Documents and unlocks the rest of the portal.
- Province/district/sub-district, country, position, department and product category lists are small sample data; replace them with the real master data. Map search is an embedded Google Maps view driven by the search text or coordinates (no Maps API key); file uploads store metadata only. The CoC / T&D text is placeholder content. The "same as system user" option fills only English name, phone and email from the fictional account.

- All supplier, product, document, and evaluation records are fictional and live in `web/src/lib/data.ts`.
- `CATEGORIES` is the configurable mock source for `sampleRequired` and `approvalRequired`. The selected onboarding category is currently `Industrial Components`.
- e-Learning and self-registration step statuses are fictional values in the `onboarding` mock record.
- The learning task follows three sequential activities: an in-page YouTube preview placeholder (1/3), a scrollable policy preview and required consent (2/3), and a 10-question/four-option quiz (3/3). The quiz requires at least 8/10 (80%) and allows retries after a failed attempt. No video URL or official policy PDF was provided, so the preview and policy content remain clearly marked prototype content; completion is simulated and stored locally. Previous module-based quiz completions and old quiz results are not treated as completion of the updated flow.
- Learning displays one section at a time with a three-step indicator and Back / Next controls. Next unlocks only after completing the current activity; completed sections remain available for review. The selected step and quiz answers persist across navigation and refresh. Finish returns to Supplier Onboarding after passing the questionnaire.
- New Supplier Selection Questionnaire remains visible but disabled with Pending learning until all three learning activities are complete (3/3, including a passing policy quiz). Direct navigation, answer changes, and submission enforce the same prerequisite. Existing saved questionnaire responses are preserved but cannot be accessed until learning is complete; additional risk assessment also remains locked until then.
- The new-supplier questionnaire has 12 items. Supplier-entered items use Yes/No; selecting Yes reveals required PDF evidence (5 MB maximum per file, one or ten files according to the item) and document-type selections where specified. Each supplier-entered item has an optional 5,000-character note. Items 7 and 8 are read-only system-generated responses derived from Task 2 and Task 1. Selected files are metadata only and are not uploaded.
- The supplied Task 2 requirements do not include the upstream Inherent Risk scoring source, its calculation bands, or the topic quiz questions. The prototype therefore keeps a clearly labeled demo risk-level form and does not claim to implement the required system-calculated High-risk gate or official topic quizzes. Questionnaire answers, scores, consent, risk ratings, and profile changes are local demo data, not official training, a real risk verdict, legal acceptance, or a submission to procurement.
- Learning themes were informed by public guidance from the [UN Global Compact Ten Principles](https://unglobalcompact.org/what-is-gc/mission/principles), [ISO 20400 sustainable procurement guidance](https://www.iso.org/standard/63026.html), and the [Global Compact Network Thailand sustainable supplier toolkit](https://globalcompact-th.com/en/publications/navigating-your-esg-journey-a-toolkit-for-sustainable-suppliers/). Lesson wording and quiz questions are original prototype content, not copied assessments or official requirements.
- Company profile tabs, factory/contact records, required-document status filters, and supplier risk answers use fictional data. Company information can be edited and contacts/sites can be added locally. Document selection records file metadata and a local upload-history entry; PDF/image previews are session-only in the browser. Binary files are not persisted or uploaded, and verification/status changes are not connected.
- A sample gate is `Exempt` if a category does not require a sample or does not require sample approval. A recorded approval satisfies the sample gate; a rejection fails it. Neither outcome determines overall supplier qualification.
- The prototype represents internal review and evaluation using seeded records only. Suppliers cannot set receipt, approval, rejection, or qualification outcomes.
- Requests and document entries are saved in browser `localStorage`. Use **Reset fictional demo data** in the sidebar to restore the seeded scenario.
- File selection is simulated. The browser stores file names, types, and sizes only; PDF/image previews are generated locally for the current browser session. File content is not persisted, downloaded, or shared with an internal evaluator.
- The supplier identity is prefilled from the fictional account and is not editable in the request form.
- The attached supplier-portal UI reference was used to align workflow coverage (supplier registration and owner/contact details, manufacturing locations, e-learning, questionnaires, documents, product categories, and risk results). The prototype retains its existing visual design and uses original fictional data rather than copying the reference screen contents.

## Backend integration and decisions still needed

Qualification: `lib/qsl-service.ts` holds the supplier-side operations (ownership, role and editability checks, audit log) and `lib/qsl-slm-mock.ts` is a clearly separated mock of SLM (seed requests, rating scale, simulated review and result release, driven by the temporary demo tools). Replace the mock with SLM API calls and enforce the same checks on the server. Rules still to confirm with the Business Owner (configurable in `QSL_RULES` in `lib/qsl.ts`): whether a Supplier User may submit, whether a late submission is blocked or only warned, whether acknowledging a request is mandatory, whether a supplier may withdraw, the rating scale and level definitions, tier names and assignment rules, which verified ratings are visible to suppliers, the rate cap and currencies, and the document types accepted as evidence.

No authentication, authorization service, server-side persistence, real file storage, evaluator workflow, physical receipt confirmation, or supplier qualification service is connected. A production version must enforce supplier-company ownership and access controls on the server.

Confirm the product-category master data, which categories require samples and approvals, authorized exceptions, onboarding gate criteria, response/resubmission limits, cancellation policy, required document types, and real support channels before connecting this prototype to production systems.
hhhhhhhhhh