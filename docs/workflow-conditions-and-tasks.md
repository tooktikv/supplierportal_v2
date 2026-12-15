# Supplier Portal v2 – Workflow, Conditions และ Task Breakdown

เอกสารนี้ขยายความจาก [system-workflow.md](./system-workflow.md) โดยลงลึกเรื่อง **เงื่อนไข (conditions)** และ **การแตกงาน (task breakdown)** ของทุก module ข้อมูลทั้งหมดอ้างอิงจากโค้ดใน `web/src` (ระบุไฟล์ต้นทางไว้ท้ายทุกหัวข้อ) ถ้าโค้ดเปลี่ยน เอกสารนี้ต้องแก้ตาม

> **ข้อควรรู้:** prototype เก็บข้อมูลใน `localStorage` ของเบราว์เซอร์ ไม่มี backend ส่วนที่เป็นฝั่ง Procurement / Sourcing (SLM) / Buyer ถูกจำลองด้วยปุ่ม demo (`lib/demo.ts`, `DEMO_TOOLS = true`) ในระบบจริงขั้นตอนเหล่านี้จะมาจากระบบอื่น จึงทำเครื่องหมาย **[SIM]** ไว้ทุกจุดที่จำลอง และ **[PENDING]** ไว้ในจุดที่ Business Owner ยังไม่ยืนยัน

---

## สารบัญ

1. [ผู้เกี่ยวข้อง (Actors) และคำย่อ](#1-ผู้เกี่ยวข้อง-actors-และคำย่อ)
2. [ภาพรวมและเงื่อนไขระดับระบบ (Global Gates)](#2-ภาพรวมและเงื่อนไขระดับระบบ-global-gates)
3. [M1 Supplier Registration](#3-m1-supplier-registration)
4. [M2 Onboarding Stages](#4-m2-onboarding-stages)
5. [M3 Sourcing Tasks (Policy · Risk · Questionnaire)](#5-m3-sourcing-tasks)
6. [M4 Thai Labour Standard (TLS)](#6-m4-thai-labour-standard-tls)
7. [M5 Sample Request](#7-m5-sample-request)
8. [M6 Qualification & Skill Rate Card](#8-m6-qualification--skill-rate-card)
9. [M7 Company Profile](#9-m7-company-profile)
10. [M8 SRM](#10-m8-srm)
11. [Dependency Matrix ข้าม module](#11-dependency-matrix-ข้าม-module)
12. [Task Breakdown System (WBS)](#12-task-breakdown-system-wbs)
13. [Task state model กลาง](#13-task-state-model-กลาง)
14. [ข้อสมมติ / ประเด็นค้าง / ความเสี่ยง](#14-ข้อสมมติ--ประเด็นค้าง--ความเสี่ยง)
15. [Mapping กับ Figma](#15-mapping-กับ-figma)
16. [Validation ระดับฟิลด์](#16-validation-ระดับฟิลด์-registration--profile-modals--sample)

---

## 1. ผู้เกี่ยวข้อง (Actors) และคำย่อ

| Actor | บทบาท | ในระบบ prototype |
|---|---|---|
| **Supplier Admin** | ผู้ขายที่ทำได้ทุกอย่าง รวม submit | ผู้ใช้หลัก (Maya Chen) |
| **Supplier User** | แก้ไข/อัปโหลด/acknowledge ได้ แต่ **submit Qualification ได้เมื่อเปิดสิทธิ์เท่านั้น** | `QSL_RULES.userCanSubmitDefault = false` **[PENDING]** |
| **Supplier Viewer** | ดูอย่างเดียว | ใช้ใน Qualification |
| **Procurement / Sourcing** | review registration, ประกาศผล, ออก Vendor Code | **[SIM]** ปุ่ม demo |
| **Buyer** | สร้าง Sample Request / Qualification Request | **[SIM]** ข้อมูล seed |
| **SLM** | เจ้าของ criteria, workflow status, verification, result ของ Qualification | **[SIM]** `lib/qsl-slm-mock.ts` |
| **System** | คำนวณ Inherent Risk, คะแนน, สถานะ derived | โค้ดใน `lib/` |

| คำย่อ | ความหมาย |
|---|---|
| CoC / T&D | Code of Conduct / Terms and Conditions |
| TLS | Thai Labour Standard (มรท.8001) |
| QSL | Qualification & Skill rate card (ใน code ใช้ prefix `qsl`) |
| CAR/CAP | Corrective Action Request / Plan |
| `G-xx` | รหัสเงื่อนไขระดับระบบ (หัวข้อ 2) |
| `R-xx`, `P-xx`, `T-xx`, `S-xx`, `Q-xx`, `C-xx`, `M-xx` | รหัสเงื่อนไขของแต่ละ module (ใช้อ้างใน test case / ticket) |

---

## 2. ภาพรวมและเงื่อนไขระดับระบบ (Global Gates)

```mermaid
flowchart TD
    Login([Supplier sign in]) --> Onb["/onboarding"]
    Onb --> Reg{"G-01<br/>registration = Submitted?"}
    Reg -- ไม่ --> Locked["เมนูอื่นถูกล็อก<br/>เข้าได้เฉพาะ /onboarding และ /help"]
    Locked --> Wizard["/onboarding/registration"]
    Wizard --> Submit[Submit registration]
    Submit --> Reg
    Reg -- ใช่ --> Open

    subgraph Open["ปลดล็อกหลัง registration"]
        direction LR
        SrcTasks["Sourcing tasks<br/>ต้องรอ G-02"]
        TlsTasks["TLS tasks<br/>ไม่ต้องรอ G-02"]
        Sample["Sample Request"]
        Qual["Qualification"]
        Profile["Company Profile"]
        SRM["SRM"]
    end
```

| รหัส | เงื่อนไข | ผลเมื่อไม่ผ่าน | ที่มา |
|---|---|---|---|
| **G-01** | `registration.status === "Submitted"` | เมนู Sample Request / Qualification / Company Profile / SRM เป็น disabled (tooltip "Complete supplier registration first.") ทุก task แสดง "Pending registration" เข้า URL ตรงจะถูกบังคับกลับ `/onboarding` (อนุญาตแค่ `/onboarding*` และ `/help`) | `PortalShell.tsx`, `lib/onboarding.ts` |
| **G-02** | `buyerInterest.status === "Interested"` (Sourcing ลงทะเบียนเป็น vendor แล้ว) | task ในกลุ่ม *Sustainable sourcing & supplier selection* ล็อก ข้อความ "Opens once the procurement or sourcing team has expressed interest in your company." **กลุ่ม TLS ไม่ถูกผูกกับ G-02** | `awaitingBuyerInterest()` **[SIM]** |
| **G-03** | ถ้า registration แล้วเข้า `/onboarding/registration` | redirect ไป `/onboarding` | `PortalShell.tsx` |
| **G-04** | ไฟล์อัปโหลดทุกจุดเป็น **metadata เท่านั้น** (ชื่อ/ขนาด/ชนิด/วันหมดอายุ) ไม่มีการอัปโหลดจริง | — | `lib/types.ts` `FileMeta` |
| **G-05** | ทุกการ submit สำคัญผ่าน `ConfirmDialog` (ปุ่ม Cancel / Submit) | ยกเลิกแล้วไม่เปลี่ยน state | `ConfirmDialog.tsx` |
| **G-06** | validation ที่ล้มเหลว → แสดง error ใต้ field + toast "Please complete all required fields correctly" และ focus field แรก | ไม่ไปขั้นต่อ | แต่ละ form |
| **G-07** | ภาษา EN/TH สลับได้ทุกหน้า โดย state ไม่หาย | — | `lib/i18n.tsx` |
| **G-08** | **เมนู SRM ต้องผ่าน G-01 และ CPF เปิดสิทธิ์ SRM ให้ผู้ขายรายนี้** (`hasCpfSrmAccess`: `cpfSrmGrant.supplierId === profile.id`) | เมนู SRM disabled (tooltip “รอ CPF เปิดสิทธิ์ SRM” / “Waiting for CPF to grant SRM access”) และหน้า `/srm` แสดงเฉพาะหัวข้อ “Waiting for CPF to grant this supplier access to SRM.” **[SIM]** ปุ่ม demo (เฉพาะ dev) “Demo: grant / revoke CPF SRM access” ในแถบ demo ของหน้า Onboarding ถ้าเปิดผ่าน `localhost` และมี SLM demo ที่ `localhost:5173` สิทธิ์จะมาจาก SLM แทน | `PortalShell.tsx`, `SrmPage.tsx`, `lib/srm-access.ts`, `lib/use-srm-slm-demo.ts` |

**Sidebar badge:** Sample Request แสดงจำนวนงานที่ต้อง action, Qualification แสดงจำนวน request ที่ต้อง action เมื่อ registered และได้ Vendor Code จะขึ้น "Registered vendor" + Vendor Code

---

## 3. M1 Supplier Registration

**เส้นทาง:** `/onboarding/registration` · **ผู้ทำ:** Supplier Admin · **ผลลัพธ์:** profile / contacts / factories / products / documents ถูกสร้าง และ `registration.status = Submitted`

```mermaid
flowchart TD
    Start([กด Start registration]) --> Coc["CoC and T&D"]
    Coc --> A{"R-01 ติ๊กยอมรับ?"}
    A -- ไม่ --> Coc
    A -- ใช่ --> S1["Step 1 General information"]
    S1 --> V1{"R-02 ครบและถูกต้อง?"}
    V1 -- ไม่ --> E1[แสดง error] --> S1
    V1 -- ใช่ --> S2["Step 2 Important documents"]
    S2 --> V2{"R-03 เอกสารครบ?"}
    V2 -- ไม่ --> E2[แสดง error] --> S2
    V2 -- ใช่ --> S3["Step 3 Product category"]
    S3 --> V3{"R-04 ทุก category ถูกต้อง?"}
    V3 -- ไม่ --> E3[แสดง error] --> S3
    V3 -- ใช่ --> S4["Step 4 Review"]
    S4 -- Edit --> S1
    S4 --> Sub{"R-05 ตรวจทุก step อีกครั้ง"}
    Sub -- พบ error --> Jump["กระโดดไป step ที่ผิด"] --> S1
    Sub -- ผ่าน --> Cf["ConfirmDialog"] --> Apply["applyRegistration()"]
    Apply --> Done([Submitted → ปลดล็อกเมนู])
```

### 3.1 เงื่อนไข

| รหัส | เงื่อนไข | รายละเอียด |
|---|---|---|
| **R-01** | ต้องยอมรับ CoC/T&D ก่อน | ปุ่ม "Accept and start registration" disabled จนกว่าจะติ๊ก `#reg-coc` บันทึก `cocAccepted`, `cocAt` |
| **R-02** | Step 1 ผ่านเมื่อ `regStepErrors(r,1)` ว่าง | ฟิลด์ imported (ข้อมูลบริษัท, ผู้ติดต่อ, ที่อยู่) แก้ไม่ได้แต่ **ยังถูก validate** ต้องกรอก **ข้อมูลเจ้าของ/ผู้มีอำนาจลงนาม** (คำนำหน้า, ชื่อ-สกุลไทย, ตำแหน่ง, แผนก, มือถือ, อีเมล) และ **พิกัด lat/lng** ซึ่งต้องอยู่ในช่วงที่ถูกต้อง **และห่างจากที่อยู่ที่ระบุไม่เกิน 1 กม.** (`MAX_DISTANCE_KM = 1`) ระหว่างตรวจแสดง “กำลังตรวจสอบพิกัดกับที่อยู่ กรุณารอสักครู่” รายละเอียดทีละฟิลด์ดู §16.2–16.6 |
| **R-02a** | ประเภทบริษัท **นิติบุคคล** vs **บุคคลธรรมดา** | เปลี่ยนชุดฟิลด์ใน Step 1 และรายการเอกสารใน Step 2 ถ้าเป็นบุคคลธรรมดาและ `o_same = true` จะใช้ข้อมูลผู้ติดต่อเป็นเจ้าของ (ไม่ต้องกรอกซ้ำ) |
| **R-03** | Step 2 ผ่านเมื่อเอกสารที่ **required สำหรับประเภทบริษัท** ครบ | เอกสารเป็น **PDF**, รูปสถานที่เป็น **PNG/JPG**, ≤ 5 MB/ไฟล์, ≤ 5 ไฟล์/ช่อง, **ทุกไฟล์ PDF ต้องมีวันหมดอายุ** และต้องไม่ผ่านมาแล้ว (“วันหมดอายุต้องไม่เป็นวันที่ผ่านมาแล้ว”) |
| **R-03a** | VAT certificate (Por Por 20) | ต้องแนบเมื่อเลือก VAT = Registered |
| **R-03b** | สำเนาบัตรผู้มีอำนาจลงนาม | แสดงคำเตือนให้ปิดข้อมูลศาสนา ต้องเป็นบุคคลเดียวกับผู้ลงนาม |
| **R-03c** | รูปสถานที่ประกอบการ | PNG/JPG และต้องติ๊กยืนยัน `photoConfirm` ว่ารูปเป็นปัจจุบัน ≤ 6 เดือน |
| **R-04** | Step 3 ผ่านเมื่อ **ทุก category** ผ่าน `regCatFields()` | ต้องมีอย่างน้อย 1 category (เพิ่ม/ลบได้) ประกอบด้วย main / sub / material group, รายละเอียด, catalog |
| **R-05** | Submit ตรวจ step 1→3 ซ้ำ | ถ้ามี error ใน step ใดจะ set `step` ไปยัง step นั้น |
| **R-06** | ปุ่ม Next | `step < 4` และมี error → ไม่ไปต่อ; ปุ่ม Back ไปได้เสมอ; ข้อมูลบันทึกอัตโนมัติเป็น draft (`registration-draft.ts`) กลับมากรอกต่อได้ |
| **R-07** | ผลของ submit (`applyRegistration`) | เขียน profile, contacts, factories (site), categories→products, documents; ตั้ง `onboardingCategory` ซึ่งเป็นตัวกำหนด **Inherent Risk** ใน M3 |

### 3.2 Task breakdown

| Task | งานย่อย | Input | Validation | Output / Done when |
|---|---|---|---|---|
| **M1.1** CoC | แสดงข้อกำหนด, ติ๊กยอมรับ | — | R-01 | `cocAccepted = true` |
| **M1.2** General info | ตรวจข้อมูล imported; กรอกเจ้าของ; ระบุพิกัด (ค้นหา/ลากหมุด) | ฟอร์ม + แผนที่ | R-02, R-02a, latitude/longitude อยู่ในช่วงที่ถูกต้อง | progress "n/total" ครบ |
| **M1.3** Documents | แนบเอกสารตามประเภทบริษัท + วันหมดอายุ | ไฟล์ | R-03 | ทุกช่อง "Uploaded" |
| **M1.4** Categories | เพิ่ม/แก้/ลบ category | ฟอร์ม | R-04 | ≥ 1 category ถูกต้อง |
| **M1.5** Review | ตรวจสรุป, กด Edit กลับไปแก้ | — | — | พร้อม submit |
| **M1.6** Submit | ยืนยันและเขียน profile | — | R-05 | R-07 สำเร็จ, toast "ลงทะเบียนสำเร็จ…" |

**[SIM] ทางลัด demo:** `Fill demo data`, `Switch to individual/legal entity (demo)`, `Skip registration (demo)`

**ไฟล์:** `components/registration/*`, `lib/registration.ts`, `lib/registration-draft.ts`, `lib/location-check.ts`

---

## 4. M2 Onboarding Stages

**เส้นทาง:** `/onboarding` · แสดง 5 stage จาก `onboardingStages(db)`

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Registration
    Registration: 1 Supplier registration
    Review: 2 Procurement review
    Tasks: 3 Your tasks
    Announce: 4 Awaiting announcement
    Eval: 5 New supplier evaluation result

    Registration --> Review: submitted
    Registration --> Tasks: submitted
    Tasks --> Announce: ทุก required task ครบ
    Announce --> Eval: ประกาศผลแล้ว
    Eval --> [*]: Completed
```

| Stage | Completed เมื่อ | In Progress เมื่อ | Not Started เมื่อ |
|---|---|---|---|
| 1 Supplier registration | registered | ยังไม่ registered | — |
| 2 Procurement review | registered **และ** `procurementReview.status = Completed` **[SIM]** | registered แต่ยังไม่ review | ยังไม่ registered |
| 3 Your tasks | registered **และ** `allTasksComplete` | registered แต่ยังไม่ครบ | ยังไม่ registered |
| 4 Awaiting announcement | `tasksDone` **และ** `announcement = Completed` **[SIM]** | `tasksDone` แต่ยังไม่ประกาศ | อื่น ๆ |
| 5 Evaluation result | `evaluation = Completed` **[SIM]** | ประกาศแล้ว แต่ยังไม่มีผล | อื่น ๆ |

| รหัส | เงื่อนไข |
|---|---|
| **S-01** | `allTasksComplete` = ทุก task ใน `requiredOnboardingTasks` ครบ `required` จำนวน |
| **S-02** | task *Sustainability Risk Assessment* **ไม่นับ** เมื่อ `riskAssessmentState = not-required` (ไม่มี topic ที่ rated High) |
| **S-03** | **[SIM]** `Announce outcome` ต้องผ่าน S-01 ก่อน ("Complete every onboarding task first.") |
| **S-04** | **[SIM]** `Evaluation result` ต้อง announce ก่อน ("Announce the pre-screening outcome first.") |
| **S-05** | **[SIM]** `Sourcing registers vendor` ออก Vendor Code (demo = `V100248`) → ปลด G-02, แสดง banner "You are now registered as a CPF vendor" |

**ไฟล์:** `components/onboarding/OnboardingPage.tsx`, `lib/onboarding.ts`, `components/DemoOnboardingTools.tsx`

---

## 5. M3 Sourcing Tasks

ลำดับบังคับ: **Policy → Risk Assessment → Questionnaire** (ทุกงานต้องผ่าน G-01 และ G-02)

```mermaid
flowchart LR
    G{G-01 และ G-02} --> P["Task 1 Policy<br/>3 activities"]
    P --> Pp{"P-06 ผ่านครบ 3/3?"}
    Pp -- ใช่ --> R{"Inherent Risk<br/>มี topic High?"}
    R -- มี --> RA["Task 2 Risk Assessment<br/>ทำทุก topic ที่ High"]
    R -- ไม่มี --> NR["Task 2 = Not required"]
    RA --> Q["Task 3 Questionnaire"]
    NR --> Q
    Q --> Done([Task กลุ่ม Sourcing ครบ])
```

### 5.1 Task 1 – Sustainable Sourcing Policy (`/onboarding/tasks/sourcing-policy`, `required = 3`)

| รหัส | Activity | เงื่อนไข | ผล (`tasks["sourcing-policy"]`) |
|---|---|---|---|
| **P-01** | 1 E-learning video | ต้องดูวิดีโอ **จนจบ** (`YouTubeWatch` ห้ามเลื่อนข้าม) → `videoWatched = true` จึงจะติ๊ก "I have watched this video and acknowledge it." ได้ ถ้ายังไม่ดูจบกด → toast "Watch the video to the end before confirming." | ติ๊กแล้ว → `videoCompleted`, = **1** |
| **P-02** | 2 Consent / Accept document | ต้อง `videoCompleted` ก่อน อ่าน PDF แล้วติ๊กยอมรับ → บันทึก `acceptedAt`, `policyVersion = 1.0` | = **2** |
| **P-03** | 3 Questionnaire (10 ข้อ) | ต้อง `consentAccepted` ตอบครบทุกข้อจึงกด Submit answers ได้ (ผ่าน ConfirmDialog) | ผ่าน → **3** / ไม่ผ่าน → คง **2** |
| **P-04** | เกณฑ์ผ่าน | `score ≥ ceil(10 × 0.8) = 8` (80%) | `result.passed` |
| **P-05** | ไม่ผ่าน | ปุ่ม **Try again** ล้างคำตอบและ `result` ทำซ้ำได้ไม่จำกัด ปุ่ม Finish disabled | — |
| **P-06** | ผ่านแล้ว | คำตอบถูกล็อก (`setAnswer` ไม่ทำงานเมื่อมี `result`) ปุ่ม Finish enabled | ปลดล็อก Task 2/3 |
| **P-07** | การเดินระหว่าง step | `availableStep = consent ? 2 : video ? 1 : 0` กดข้ามไปไกลกว่า → toast "Complete the current activity before continuing." | — |
| **P-08** | quiz version | ถ้า `quizVersion !== 2` ในข้อมูลเก่า ระบบล้างคำตอบ | migrate ใน `db.ts` |

### 5.2 Task 2 – Sustainability Risk Assessment (`required = 1`, `conditional`)

| รหัส | เงื่อนไข | รายละเอียด |
|---|---|---|
| **RA-01** | ถูกล็อกจนกว่า Policy 3/3 | "Complete Step 1 · Sustainable Sourcing Policy (all 3 activities) first." |
| **RA-02** | **Inherent Risk** | ระบบคำนวณจาก `profile.onboardingCategory` (ตาราง `inherentRisk` ใน `lib/risk.ts`) 6 topic: climate, sourcing, workplace, labor, food-safety, ethics แต่ละ topic = Low/Medium/High |
| **RA-03** | topic ที่ต้องทำ | เฉพาะ topic ที่ rated **High** ตัวอย่าง Industrial Components = *climate*, *workplace*; Safety Equipment = *workplace*, *labor*; Packaging Materials = *sourcing*; **Office Supplies = ไม่มี → Task "Not required"** |
| **RA-04** | ทำทีละ topic | กางแต่ละ topic ตอบทุกข้อ แล้วกด "Submit this area" (ผ่าน ConfirmDialog) ปุ่ม disabled จนกว่าตอบครบ (`topicAnswered`) ห้าม submit topic ซ้ำ ("This area has already been submitted.") |
| **RA-05** | การให้คะแนน topic | `ratio = correct/total`: **≥ 0.8 → Low**, **≥ 0.6 → Medium**, **< 0.6 → High** |
| **RA-06** | ผล topic | level ≠ High → "Risk level changed to {level}" (ผ่าน ไม่มีอะไรต้องทำต่อ) · level = High → **“Did not pass · CAR/CAP required”** (ไม่ผ่าน แต่ยังนับว่า "submitted" และ **ส่งผลไป SQM ให้สร้าง CAR อัตโนมัติ** ดู RA-10) |
| **RA-07** | งานเสร็จ | ทุก topic ที่ High ถูก submit → `tasks["sustainability-risk"] = 1` ล็อกหน้า Finish enabled (**ไม่ต้องรอ CAR ปิด**) |
| **RA-08** | ไม่มี High | `riskAssessmentState = not-required` → ปุ่ม "Not required", ไม่นับใน S-01 และ **ไม่ขวาง** Questionnaire (`riskAssessmentDone` = true) |
| **RA-09** | ผลต่อโมดูลอื่น | แสดงที่ Company Profile › Risk assessment รวมคอลัมน์ **CAR/CAP** (stage + ลิงก์ SQM) |
| **RA-10** | CAR/CAP ใน SQM (มีใหม่) | topic ที่ยังเป็น High หลังให้คะแนน → สร้าง `riskAssessment.car[topic] = { carNo, stage = "CAR Issued", createdAt, updatedAt }` (เลขรูปแบบ `CAR-{ปี}-{ลำดับ 4 หลัก}`) ในแถวของ topic แสดง badge stage + เลข CAR + คำแนะนำ + ปุ่มลิงก์ไป SQM (เปิดแท็บใหม่) **portal ไม่ใช่ที่ตอบ CAP** ผู้ขายตอบ CAP ใน SQM |
| **RA-11** | Stage ของ CAR (SQM เป็นเจ้าของ ส่งกลับมาทุกครั้งที่เปลี่ยน) | **CAR Issued** → “Fill in the CAP in SQM.” (ปุ่ม primary “Fill in CAP in SQM”) · **CAP Submitted** → “CAP sent. Waiting for the customer to review it.” · **CAP Revision Required** → “The reviewer asked for changes. Update the CAP in SQM.” (ปุ่ม primary) · **CAR Closed** → “CAP accepted. No further action.” ปุ่มเป็น “View in SQM” เมื่อผู้ขายไม่ต้อง action (`carNeedsSupplierAction`: เฉพาะ CAR Issued และ CAP Revision Required) |
| **RA-12** | ปุ่ม demo **[SIM]** | “Fill demo data” ตอบถูกทุก topic · **“Fill demo data (not passed)”** ตอบผิดทุก topic เพื่อให้ยังเป็น High และเกิด CAR · ตัวเลือก “Demo: SQM update” จำลอง SQM ส่ง stage ใหม่มา (มีผลกับทุก CAR) แสดงเมื่อมี CAR แม้หน้าจะถูกล็อกแล้ว |

### 5.3 Task 3 – New Supplier Selection Questionnaire (`required = 1`)

| รหัส | เงื่อนไข | รายละเอียด |
|---|---|---|
| **Q-01** | เปิดได้เมื่อ | Policy 3/3 **และ** Risk done (RA-07 หรือ RA-08) |
| **Q-02** | ข้อประเภท `system` | `policy-accepted` = Yes เมื่อ Policy 3/3; `self-assessment` = Yes เมื่อ Risk done — **แก้ไม่ได้** (system generated) |
| **Q-03** | ข้อทั่วไป | ต้องตอบ **Yes / No** |
| **Q-04** | ตอบ **No** | ถือว่าครบ ไม่ต้องแนบเอกสาร |
| **Q-05** | ตอบ **Yes** | ต้องเลือก **Document type** (ถ้าข้อนั้นมีรายการให้เลือก) และแนบ PDF **1…limit ไฟล์** (limit ค่าเริ่มต้น 1) พร้อมวันหมดอายุ |
| **Q-06** | Note | optional ≤ 5,000 ตัวอักษร |
| **Q-07** | Submit | ปุ่มเปิดเมื่อ `questionnaireComplete` ครบทุกข้อ + ConfirmDialog ส่งแล้ว `questionnaireSubmittedAt` ถูกตั้ง และ **หน้าเปลี่ยนเป็นอ่านอย่างเดียว** ("They can no longer be edited.") แสดงสรุป Answered / Answered Yes / Documents attached |
| **Q-08** | ส่งซ้ำ | "The questionnaire has already been submitted." |

### 5.4 Task breakdown

| Task | งานย่อย | Done when |
|---|---|---|
| **M3.1** Policy video | ดูวิดีโอจบ → ติ๊กรับทราบ | `tasks = 1` |
| **M3.2** Policy consent | อ่าน PDF → ยอมรับ | `tasks = 2` |
| **M3.3** Policy quiz | ตอบ 10 ข้อ → Submit → (Try again ถ้าไม่ผ่าน) | `result.passed`, `tasks = 3` |
| **M3.4** Risk topic (×N) | กาง topic → ตอบครบ → Submit this area | topic อยู่ใน `submitted` |
| **M3.5** Risk finish | ทุก topic High ถูก submit | `tasks["sustainability-risk"] = 1` |
| **M3.6** Questionnaire answer | ตอบ Yes/No, เลือกชนิดเอกสาร, แนบไฟล์ | `questionnaireComplete = true` |
| **M3.7** Questionnaire submit | Confirm | `tasks["supplier-questionnaire"] = 1` + read-only |

**[SIM] ทางลัด demo:** `Fill demo data` ในแต่ละ task, `Procurement review done`, `Sourcing registers vendor`

**ไฟล์:** `components/onboarding/LearningFlow.tsx`, `RiskAssessment.tsx`, `SupplierQuestionnaire.tsx`, `lib/risk.ts`, `lib/onboarding.ts`, `lib/data.ts`

---

## 6. M4 Thai Labour Standard (TLS)

กลุ่ม *มาตรฐานแรงงานไทย (มรท.)* **ไม่ต้องรอ G-02** ผ่าน G-01 ก็ทำได้ ลำดับ: **e-Learning (5) → Self-Assessment F-TLS-01 → Commitment Letter F-TLS-02**

```mermaid
flowchart LR
    L["Step 1 TLS e-Learning<br/>5 items"] --> A["Step 2 F-TLS-01<br/>3 sections"] --> C["Step 3 F-TLS-02<br/>Commitment letter"] --> Doc[("Document ใน Company Profile<br/>Pre-Screening")]
```

### 6.1 Step 1 – TLS e-Learning (`required = 5`)

| รหัส | เงื่อนไข |
|---|---|
| **T-01** | 5 รายการ (วิดีโอ, infographic, PDF) ต้องกด **Accept ทีละรายการตามลำดับ** `availableStep` = จำนวนที่ accept แล้ว ข้ามไม่ได้ ("Accept the current item before continuing.") |
| **T-02** | รายการแบบวิดีโอ ต้อง **ดูจนจบ** ก่อน accept ("Watch the video to the end before accepting.") แล้ว toast "Video completed. You can now accept this item." |
| **T-03** | `tasks["thai-labor-standard"]` = จำนวน item ที่ accept (0–5) |
| **T-04** | รายการสุดท้าย accept แล้วปุ่ม **Submit** เปิด → ConfirmDialog → toast "TLS e-Learning completed." |

### 6.2 Step 2 – Self-Assessment F-TLS-01 (`required = 1`)

ล็อกจนกว่า e-Learning ครบ 5: "Complete Step 1 · TLS e-Learning (all 5 items) first."

| รหัส | Section | เงื่อนไข |
|---|---|---|
| **T-05** | 1 ข้อมูลทั่วไป | `total` (จำนวนพนักงาน) ต้องเป็น **จำนวนเต็ม > 0** |
| **T-06** | 1 ข้อมูลทั่วไป | `male`/`female` optional แต่ถ้ากรอกอย่างใดอย่างหนึ่ง **male + female (ช่องว่าง = 0) ต้องเท่ากับ total** |
| **T-07** | 1 ข้อมูลทั่วไป | `certified` ต้องเลือก **มี / ไม่มี** ถ้า **มี** ต้องแนบ **PDF 1 ไฟล์** (≤ 5 MB) |
| **T-08** | 1 ข้อมูลทั่วไป | `otherStandards`, `notes` ≤ 5,000 ตัวอักษร |
| **T-09** | 2 แบบประเมิน 21 ข้อ | ทุกข้อต้องตอบ **ใช่ / ไม่ใช่ / ไม่เกี่ยวข้อง** โดย "ไม่เกี่ยวข้อง" เลือกได้เฉพาะข้อที่ `na = true` |
| **T-10** | คะแนน | ข้อ 1–20 มีคะแนน (**ใช่ = 5, ไม่เกี่ยวข้อง = 5, ไม่ใช่ = 0**) ข้อ **21 ไม่นับคะแนน** รวมสูงสุด 100 |
| **T-11** | ระดับผล | **≥ 90 ดีมาก · 80–89 ดี · 70–79 พอใช้ (ผ่านทั้งหมด) · < 70 ไม่ผ่าน** |
| **T-12** | 3 สรุปผล | ถ้ายังตอบไม่ครบ แสดง "ตอบแบบประเมินให้ครบ 21 ข้อ… (ตอบแล้ว n/21)" พร้อมลิงก์กลับ |
| **T-13** | Submit | `tlsErrors` ต้องว่าง + ConfirmDialog → `submittedAt` ตั้ง, `tasks["thai-labor-assessment"] = 1`, ปุ่มเปลี่ยนเป็น Finish **[PENDING]** โค้ดปัจจุบัน **ไม่ block การ submit เมื่อคะแนน < 70** (แค่แสดงผล "ไม่ผ่าน") ให้ Business Owner ยืนยันว่าตั้งใจหรือไม่ |

### 6.3 Step 3 – Commitment Letter F-TLS-02 (`required = 1`)

ล็อกจนกว่า e-Learning 5/5 **และ** Assessment 1/1

| รหัส | เงื่อนไข |
|---|---|
| **T-14** | ต้องติ๊ก "I have read the commitment letter and accept it." (ชื่อผู้ลงนามและบริษัทดึงจาก registration แก้ไม่ได้) |
| **T-15** | ตัวเลือกวิธีเซ็นจะเปิดหลังติ๊กยอมรับเท่านั้น |
| **T-16** | วิธี **Signed** (AXONS Sign) ต้องกด "Sign with AXONS Sign (simulated)" ให้มี `signedAt` จึง submit ได้ (Sign again ได้ก่อน submit) **[SIM]** |
| **T-17** | วิธี **Download** กด Download PDF → เซ็นด้วยมือ → อัปโหลด **PDF 1 ไฟล์** (≤ 5 MB) |
| **T-18** | Submit: ต้องไม่มี error (`accepted`, `method`, `signature`/`files`) + ConfirmDialog → `submittedAt`, `tasks["thai-labor-commitment"] = 1`, สร้างเอกสาร "Commitment letter signature · F-TLS-02" ใน Company Profile (group Pre-Screening) แล้ว redirect `/onboarding` |

### 6.4 Task breakdown

| Task | งานย่อย | Done when |
|---|---|---|
| **M4.1** | Accept item 1…5 (ดูวิดีโอจบก่อนสำหรับ video) | `tasks = 5` |
| **M4.2** | Submit e-Learning | toast completed |
| **M4.3** | กรอกข้อมูลทั่วไป (total, male/female, certified + ไฟล์) | T-05–T-08 ผ่าน |
| **M4.4** | ตอบ 21 ข้อ | T-09 ผ่าน, คำนวณคะแนนได้ |
| **M4.5** | Review & Submit F-TLS-01 | `submittedAt` |
| **M4.6** | ยอมรับ + เลือกวิธีเซ็น + เซ็น/อัปโหลด | T-14–T-17 ผ่าน |
| **M4.7** | Submit F-TLS-02 | เอกสารถูกสร้างใน Profile |

**ไฟล์:** `components/onboarding/ThaiLaborFlow.tsx`, `ThaiAssessmentForm.tsx`, `ThaiCommitmentForm.tsx`, `lib/tls-assessment.ts`

---

## 7. M5 Sample Request

**เส้นทาง:** `/sample-requests`, `/sample-requests/:id`, `/sample-requests/:id/submit` · Buyer เป็นผู้สร้างคำขอ **Supplier ไม่ได้สร้างเอง** (`/sample-requests/new` redirect กลับหน้า list)

### 7.1 สถานะและการเปลี่ยนสถานะ

```mermaid
stateDiagram-v2
    [*] --> AwaitingSubmission
    [*] --> Draft
    AwaitingSubmission: Awaiting Submission
    UnderReview: Under Review
    ActionRequired: Action Required
    AwaitingSample: Awaiting Sample
    SampleReceived: Sample Received
    UnderEvaluation: Under Evaluation
    ResubmissionRequired: Resubmission Required

    AwaitingSubmission --> Draft: Supplier Save draft
    AwaitingSubmission --> UnderReview: Supplier Submit
    Draft --> UnderReview: Supplier Submit
    Draft --> Cancelled
    UnderReview --> ActionRequired: Buyer ขอข้อมูล
    UnderReview --> AwaitingSample: Buyer รับเรื่อง
    UnderReview --> UnderEvaluation
    UnderReview --> Approved
    UnderReview --> Rejected
    AwaitingSample --> SampleReceived
    AwaitingSample --> Cancelled
    SampleReceived --> UnderEvaluation
    UnderEvaluation --> ResubmissionRequired
    UnderEvaluation --> Approved
    UnderEvaluation --> Rejected
    ActionRequired --> UnderReview: Supplier ตอบ
    ResubmissionRequired --> UnderReview: Supplier ส่งใหม่
    Approved --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

(ตารางการเปลี่ยนสถานะทั้งหมดอยู่ใน `transition()` ของ `lib/policy.ts` และแผนภาพเต็มใน [system-workflow.md §5.1](./system-workflow.md))

| กลุ่ม (tab) | สถานะที่อยู่ในกลุ่ม |
|---|---|
| **All** | ทุกสถานะ |
| **Action required** | Awaiting Submission, Draft, Action Required, Resubmission Required (= `canSubmitSample`) |
| **Under review** | Submitted, Under Review, Awaiting Sample, Sample Received, Under Evaluation |
| **Completed** | Approved, Rejected, Cancelled |

**ใครเปลี่ยนสถานะ:** Supplier ทำได้เฉพาะ `Draft`, `Under Review` (ตอน submit/ตอบ) ที่เหลือเป็นของ Buyer **[SIM]** ผ่านข้อมูล seed

### 7.2 เงื่อนไขหน้า List / Detail

| รหัส | เงื่อนไข |
|---|---|
| **SR-01** | ปุ่มในตาราง: ถ้า `canSubmitSample` → ไปหน้า submit (primary) ถ้าสถานะอยู่ใน `RESPONSE_STATUSES` (Action Required, Resubmission Required) → หน้า submit เช่นกัน อื่น ๆ → หน้า detail |
| **SR-02** | Detail: ปุ่ม **Edit draft** (สถานะ Draft) หรือ **Provide sample information** (สถานะอื่นที่ submit ได้) แสดงเมื่อ `canSubmitSample` เท่านั้น |
| **SR-03** | Detail แสดง section ตามข้อมูล: Supplier sample information, Proposed onsite review (เมื่อ Onsite), Sample documents, Evaluation result (Approved/Rejected), Evaluator feedback + Requested corrections, Responses & revisions, Timeline |
| **SR-04** | สถานะ Under Review แสดง notice "Awaiting Buyer review." และถ้า Onsite เพิ่ม "การนัดหมายยังไม่ยืนยันจนกว่า Buyer จะตอบรับ" |
| **SR-05** | ถ้าเปิดหน้า submit แล้วคำขอแก้ไม่ได้ → notice "This request has already been submitted." พร้อมลิงก์ไป detail |
| **SR-06** | `saved === false` → toast "This request is no longer editable. Open the latest request details." |

### 7.3 เงื่อนไขฟอร์ม submit (`sampleSubmissionErrors`)

ประเภทการ review มาจาก Buyer (`reviewMode`: **Digital** หรือ **Onsite**) และ `documentsRequired` (ค่าเริ่มต้น = จริงเมื่อ Digital)

| รหัส | ใช้เมื่อ | เงื่อนไข |
|---|---|---|
| **SR-10** | ทุกแบบ | `productName`, `productCode`, `specification`, `contactName`, `contactEmail` ห้ามว่าง |
| **SR-11** | ทุกแบบ | `contactEmail` ต้องเป็นรูปแบบอีเมลที่ถูกต้อง |
| **SR-12** | `documentsRequired` | ต้องแนบเอกสารอย่างน้อย 1 ไฟล์ ("Attach at least one sample document.") ถ้าไม่ required ส่วนเอกสารเป็น (optional) |
| **SR-13** | Onsite | `quantity` > 0 และมี `unit` |
| **SR-14** | Onsite | `siteName`, `siteAddress` ห้ามว่าง |
| **SR-15** | Onsite | `visitDate` รูปแบบ `YYYY-MM-DD` และ **≥ วันนี้** |
| **SR-16** | Onsite | `visitTime` รูปแบบ `HH:MM` (00:00–23:59) |
| **SR-17** | Onsite | `contactPhone` ตาม regex `^\+?[\d\s().-]{7,25}$` |
| **SR-18** | ปุ่ม **Save draft** | บันทึกโดย **ไม่ validate** ครบ (สถานะ → Draft) |
| **SR-19** | ปุ่ม **Submit to Buyer** | validate (SR-10–SR-17) ถ้าผิด toast "Complete the highlighted sample information for the requested review method." ถ้าผ่าน ConfirmDialog "Submit your sample information for Buyer request {id}?" → สถานะ **Under Review** |
| **SR-20** | การนัด Onsite | เป็น **ข้อเสนอ** เท่านั้น ต้องรอ Buyer ยืนยัน |

### 7.4 Task breakdown

| Task | งานย่อย | Done when |
|---|---|---|
| **M5.1** ดูรายการ | เลือก tab, เรียง Request ID / Requested on | — |
| **M5.2** ตรวจรายละเอียด | อ่าน requirement, เอกสารที่ขอ, due date, feedback | — |
| **M5.3** กรอกข้อมูลตัวอย่าง | กรอก product/spec/contact (+ Onsite fields) | SR-10–SR-17 ผ่าน |
| **M5.4** แนบเอกสาร | อัปโหลด (ถ้า required) | SR-12 ผ่าน |
| **M5.5** Save draft (ถ้ายังไม่พร้อม) | กด Save draft | สถานะ Draft |
| **M5.6** Submit | Confirm | สถานะ Under Review |
| **M5.7** ตอบ Action Required / Resubmission | แก้ไขตาม Requested corrections แล้ว submit ใหม่ | กลับ Under Review, เพิ่ม revision ใน Responses & revisions |

**ไฟล์:** `components/sample-requests/*`, `lib/sample-request-flow.ts`, `lib/policy.ts`

---

## 8. M6 Qualification & Skill Rate Card

**เส้นทาง:** `/qualification`, `/qualification/:id` · **หลักการ:** **SLM เป็นเจ้าของ** criteria, workflow status, verification และ result — portal เก็บเฉพาะข้อมูลที่ supplier กรอก

### 8.1 Workflow status

```mermaid
stateDiagram-v2
    [*] --> Requested: Buyer/SLM ส่งคำขอ
    Requested --> Draft: Supplier กรอกและ Save draft
    Requested --> Submitted: Supplier Submit
    Draft --> Submitted: Supplier Submit
    Submitted --> UnderReview: SLM
    UnderReview --> AdditionalInfo: SLM ขอข้อมูลเพิ่ม
    AdditionalInfo --> Submitted: Supplier ส่ง Revision
    UnderReview --> Assessment: SLM
    Assessment --> CentralVerification: SLM
    CentralVerification --> QualApproval: SLM
    QualApproval --> ResultReleased: SLM ปล่อยผล
    Requested --> Withdrawn
    ResultReleased --> [*]
    Withdrawn --> [*]

    UnderReview: Under Review
    AdditionalInfo: Additional Information Required
    Assessment: Assessment In Progress
    CentralVerification: Pending Central Verification
    QualApproval: Pending Qualification Approval
    ResultReleased: Result Released
```

> ลำดับสถานะหลัง Submitted เป็น **ลำดับตามปกติจาก seed data/ชื่อสถานะ** portal ไม่ได้บังคับ เพราะ SLM เป็นเจ้าของ **[SIM]** ส่วนที่ portal บังคับจริงคือ **Supplier ทำอะไรได้ในแต่ละสถานะ** (`editScope`)

| สถานะ | Supplier ทำได้ | Tab "list" |
|---|---|---|
| Requested | Acknowledge, แก้ทุกส่วน, Save draft, Submit | Action required |
| Draft | แก้ทุกส่วน, Save draft, Submit | Action required |
| Additional Information Required | **แก้เฉพาะรายการที่อยู่ใน info request ที่เปิดอยู่** + ตอบทุกข้อ + Submit revision | Action required |
| Submitted · Under Review · Assessment In Progress · Pending Central Verification · Pending Qualification Approval | **อ่านอย่างเดียว** | In review |
| Result Released (Qualified / Conditional ที่ยังไม่หมดอายุ) | อ่านอย่างเดียว | Results |
| Result Released (Not Qualified / Suspended / Expired) · Withdrawn | อ่านอย่างเดียว | History |

**ผลลัพธ์ (outcome):** `Qualified`, `Conditional`, `Not Qualified`, `Suspended` และ **`Expired`** ซึ่ง **derive จากวันหมดอายุ** (`expiryDate < วันนี้` และ outcome ไม่ใช่ Not Qualified) ไม่ได้ให้กรอกเอง

### 8.2 สิทธิ์ (`can()`)

| Action | Supplier Admin | Supplier User | Supplier Viewer |
|---|---|---|---|
| view | ✓ | ✓ | ✓ |
| edit / upload / acknowledge | ✓ | ✓ | ✗ |
| submit | ✓ | เมื่อ `userCanSubmit` **[PENDING]** | ✗ |

ถ้าไม่มีสิทธิ์ submit: ปุ่ม Submit disabled และแสดง "Your role cannot submit. Ask a Supplier Admin to submit this request."

### 8.3 เงื่อนไข validation ก่อน Submit (`validateResponse`)

| รหัส | หมวด | เงื่อนไข |
|---|---|---|
| **C-01** | General | `currency` ต้องอยู่ในรายการที่ request อนุญาต; `rateBasis` ต้องเลือกและอยู่ในรายการ (Hourly/Daily/Monthly) |
| **C-02** | General | `effectiveFrom`, `validUntil` ห้ามว่าง และ `validUntil ≥ effectiveFrom` |
| **C-03** | General | `leadTimeDays`, `paymentTermsDays` (optional) เป็นจำนวนเต็ม 0–365 |
| **C-04** | General | overtime multiplier (optional) 1–5 ทศนิยมไม่เกิน 2 ตำแหน่ง; `escalationPct` 0–100; `notes` ≤ 5,000 |
| **C-05** | Skill | ทุก skill ต้องตอบ **Yes/No**; ถ้า skill เป็น **mandatory** ตอบ No ไม่ได้ |
| **C-06** | Skill (offered = Yes) | `selfRating` ต้องอยู่ใน rating scale ของ request; `comment` ≤ 2,000 |
| **C-07** | Skill (offered = Yes) | ต้องมี **rate line ≥ 1** |
| **C-08** | Rate line | `level` ต้องอยู่ใน scale และ **ห้ามซ้ำใน skill เดียวกัน**; `headcount` จำนวนเต็ม 1–100,000; `avgYears` 0–60; `rate` > 0 ทศนิยม ≤ 2 ตำแหน่ง และ ≤ `maxRate` (10,000,000) |
| **C-09** | Rate line (soft) | เตือนเมื่อ level สูงกว่าแต่ rate ต่ำกว่า (`warnWhenRateDropsWithLevel`) **[PENDING]** |
| **C-10** | Evidence | skill ที่ `evidenceRequired` ต้องมี evidence ผูกอย่างน้อย 1; requirement ที่ `mandatory` ก็เช่นกัน ("Attach the required evidence.") |
| **C-11** | Evidence | เอกสารที่ **หมดอายุแล้ว** ผูกไม่ได้ ("This document has expired. Replace it with a valid one.") ใกล้หมดอายุ ≤ 30 วันขึ้น warning |
| **C-12** | Info request (สถานะ AIR) | ต้อง **ตอบทุกข้อ** (`replies`) ไม่ว่าง |
| **C-13** | Profile | `profileErrors`: ต้องมีข้อมูลบริษัท + registration, ผู้ติดต่อ active ≥ 1, manufacturing site ≥ 1, product category ≥ 1 |
| **C-14** | Declaration | ต้องติ๊ก declaration |
| **C-15** | Due date | เลยกำหนดส่ง: `lateSubmission = "warn"` ให้ส่งได้พร้อมคำเตือน / `"block"` ปฏิเสธ **[PENDING]** ค่าปัจจุบัน = warn |
| **C-16** | ไฟล์ | PDF/JPG/JPEG/PNG, ≤ 5 MB |
| **C-17** | Concurrency | `expectedVersion` ต้องเท่ากับ `submissions.length + 1` มิฉะนั้น "This request was already submitted." |

**ผลของ Submit:** สร้าง submission (`kind` = Initial หรือ Revision), เก็บ **snapshot ของ profile**, ล้าง draft, ตอบ info request (ถ้ามี), เปลี่ยนสถานะ → **Submitted**, เขียน audit log, toast "Submitted. Reference {ref}."

### 8.4 หน้า Detail – tabs

Overview · Rate card · Evidence · Company & capability · Result · History

| Tab | หน้าที่ |
|---|---|
| Overview | รายละเอียดคำขอ, instructions, skill/evidence ที่ต้องส่ง, rating scale, status history, ปุ่ม **Acknowledge request** |
| Rate card | Commercial terms + skill แต่ละตัว + rate lines + Declaration + Save draft / Submit |
| Evidence | แนบจาก Company Profile (`attachDocument`) หรืออัปโหลดใหม่ (`uploadEvidence` — ชื่อ+ชนิดเดียวกัน = เพิ่ม version ใหม่ ไม่ซ้ำ) / Replace / Remove |
| Company & capability | snapshot ข้อมูลบริษัท, site, certification (แก้ที่ Company Profile) |
| Result | ผลที่ปล่อยแล้ว, tier, feedback, expiry; ก่อนปล่อย = "No result released yet" |
| History | submissions, evidence snapshot, info requests ("Waiting for your reply"), activity log |

### 8.5 Task breakdown

| Task | งานย่อย | Done when |
|---|---|---|
| **M6.1** เปิดคำขอ | อ่าน Overview, **Acknowledge request** | `acknowledgedAt` |
| **M6.2** Commercial terms | currency, basis, effective/valid, lead time, payment, OT, escalation | C-01–C-04 |
| **M6.3** Skills | ตอบ Yes/No + rating + comment | C-05, C-06 |
| **M6.4** Rate lines | เพิ่ม level/headcount/years/rate | C-07, C-08 |
| **M6.5** Evidence | แนบ/อัปโหลดทุกข้อที่ require | C-10, C-11 |
| **M6.6** Save draft | (ระหว่างทางได้ทุกเมื่อ) | status Draft |
| **M6.7** Declaration + Submit | ติ๊ก, Confirm | C-13–C-17 ผ่าน → Submitted |
| **M6.8** ตอบ info request | แก้เฉพาะรายการใน scope + ตอบทุกข้อ + Submit revision | C-12 → Submitted (Revision) |
| **M6.9** ดูผล | Result / History | — |

**ไฟล์:** `components/qualification/*`, `lib/qsl.ts`, `lib/qsl-service.ts`, `lib/qsl-slm-mock.ts`, สเปกฟิลด์: [slm-qualification-field-spec.md](./slm-qualification-field-spec.md)

---

## 9. M7 Company Profile

**เส้นทาง:** `/profile` · 6 tabs · ข้อมูลตั้งต้นมาจาก M1 (ผ่าน `applyRegistration`)

| Tab | ที่มาของข้อมูล | ทำอะไรได้ |
|---|---|---|
| Company information | Registration | ดู (import-only) |
| Contacts | Registration + เพิ่มเอง | **Add contact**, **Edit** (มีปุ่ม × ต่อแถว — พฤติกรรมยังไม่ได้ตรวจในโค้ด) |
| Manufacturing sites | Registration + เพิ่มเอง | **Add site** (modal) |
| Important documents | Registration + Task TLS F-TLS-02 + อัปโหลดเอง | **Add document**, **View** (รายละเอียด + ประวัติ version), อัปโหลด version ใหม่ |
| Products | Registration categories | **View details** (อ่านอย่างเดียว) |
| Risk assessment | ผล M3 (Inherent Risk) + คอลัมน์ **CAR/CAP** (badge stage + เลข CAR ลิงก์ไป SQM) เฉพาะ topic ที่ยังเป็น High หลังประเมิน ไม่มี CAR แสดง “—” | ดูอย่างเดียว |

| รหัส | เงื่อนไข |
|---|---|
| **PF-01** | Contact modal: ต้องเลือก Contact type; ผู้ติดต่อแบบ person ต้องมี Title, ชื่อ-สกุล (ไทยและอังกฤษ **ทั้งคู่บังคับ**), Position, Department, Mobile, Email ผิด → error ใต้ field แต่ละช่อง (รูปแบบเฉพาะแต่ละช่องดู §16.7) Mobile ตรวจเพียงเป็นตัวเลข 8–12 หลัก ข้อความ “ไม่ต้องใส่ 0 นำหน้า” เป็นคำแนะนำ **ไม่ได้บังคับในโค้ด** |
| **PF-02** | Site modal: ฟิลด์ตาม `SITE_FIELDS` (ประเภทไซต์: โรงงานผลิต / คลังสินค้า / ร้านค้า-สาขา / ฟาร์ม-พื้นที่เพาะปลูก, ที่อยู่, พิกัด) |
| **PF-03** | Document modal: ต้องมีชื่อเอกสาร (≤ 255: “Enter a document name.” / “Maximum 255 characters.”), ชนิดเอกสาร (“Select a document type.”) และไฟล์ ≥ 1 (“Choose at least one file.”) · ไฟล์ **pdf, docx, jpg, jpeg, png ≤ 10 MB/ไฟล์** (“{name} exceeds the 10 MB limit.” / “{name} is not a supported document type.”) · วันหมดอายุของแต่ละไฟล์ไม่บังคับ (เว้นว่าง = ไม่หมดอายุ) · อัปโหลดชื่อ+ชนิดเดิม = สร้าง **version ใหม่** เก็บ `history` |
| **PF-04** | สถานะเอกสาร `Required` = ยังไม่มีไฟล์ (ไม่นับเป็น certification ใน snapshot ของ Qualification) |
| **PF-05** | ข้อมูลใน Profile ถูกอ่านโดย Qualification (C-13) ต้องมี contact active, site, product อย่างน้อยอย่างละ 1 |

**Task breakdown:** **M7.1** ตรวจ/แก้ Contacts → **M7.2** เพิ่ม Site → **M7.3** เพิ่ม/อัปเดตเอกสารและ version → **M7.4** ตรวจ Products → **M7.5** ดูผล Risk

**ไฟล์:** `components/profile/*`, `components/SiteModal.tsx`, `lib/docs.ts`

---

## 10. M8 SRM

**เส้นทาง:** `/srm` · **5 tabs**: **Scorecard** (ค่าเริ่มต้น) · Project Management · GHG Emission Reduction · Human Rights · Governance · 4 tab หลังใช้ pattern เดียวกัน: **List → Create/Edit → Submit → Edit/Delete**

**Precondition (G-08):** ต้อง registered และ CPF เปิดสิทธิ์ SRM ก่อน มิฉะนั้นเห็นเฉพาะหน้า “Waiting for CPF to grant this supplier access to SRM.”

### 10.0 Scorecard (`SrmResults.tsx`)

| รหัส | เงื่อนไข |
|---|---|
| **M-00** | แสดง “Quarterly SRM scorecard” คะแนนที่ CPF เผยแพร่ **อ่านอย่างเดียว** ผู้ขายเลือกไตรมาสจาก dropdown (ค่าเริ่มต้น = ไตรมาสล่าสุด) |
| **M-00a** | ตารางมี Cost Competitiveness และ Quality (/ 20) เสมอ และมี Supply Assurance, Innovation, Sustainability เมื่อ CPF ส่งคะแนนด้านนั้นมา |
| **M-00b** | ถ้า CPF ยังไม่เผยแพร่คะแนน: “CPF has not published any scores yet.” (ใช้ข้อมูลจำลอง 2026 Q1–Q3 เมื่อไม่ได้ต่อ SLM demo) |

> **รูปแบบที่ผูกกับ SLM demo (เฉพาะ dev บน `localhost` และ `profile.id = SUP-20481`):** ฟอร์ม Project **ไม่มีส่วน Progress update** (ไม่ต้องกรอก Update month / Progress) · Submit ส่งโครงการให้ Sourcing ผ่าน `localhost:5173` (toast “Project sent to Sourcing.”) · โครงการที่ส่งแล้วแสดง “Acknowledged by Sourcing” เมื่อ Sourcing รับทราบ และไม่มีปุ่ม Edit/Delete · คะแนนมาจาก SLM · ภาพใน Figma และเอกสารนี้ใช้รูปแบบ standalone (มี Progress update, คะแนนจำลอง)

```mermaid
stateDiagram-v2
    [*] --> Draft: กด + Create / Add
    Draft --> Draft: แก้ไข (บันทึก draft อัตโนมัติ)
    Draft --> Submitted: Submit + Confirm (ผ่าน validation)
    Submitted --> Draft: Edit
    Draft --> [*]: Delete + Confirm
    Submitted --> [*]: Delete + Confirm
```

| รหัส | เงื่อนไขทั่วไป |
|---|---|
| **M-01** | ปุ่ม Submit validate ทั้งฟอร์ม ถ้าผิดแสดง error ทุกช่อง Back to list/ Back to projects ออกโดยยังเป็น Draft |
| **M-02** | Delete ต้องผ่าน ConfirmDialog |
| **M-03** | ไฟล์ทุกจุดเป็น **PDF** ≤ 5 MB |

### 10.1 Project Management (`projectErrors`)

| รหัส | เงื่อนไข |
|---|---|
| **M-10** | **Select Type** = Innovation หรือ Sustainability — **กำหนด** รายการ Project Type ที่เลือกได้ (`PROJECT_TYPES`); ต้องเลือก type ก่อน dropdown Project Type จึงใช้ได้ ("Select a type first") |
| **M-11** | `name` ห้ามว่าง ≤ 255; `owner` ต้องเลือกจาก Sourcing Owner list |
| **M-12** | `benefit` เป็นตัวเลข ทศนิยม ≤ 2 ตำแหน่ง **บวกหรือลบได้**; `indicator` = `%` หรือ `MB` |
| **M-13** | `startDate` ห้ามว่าง; `endDate` prefill = **start + 2 ปี** (แก้ได้; ถ้าแก้ `endEdited = true`) และ **ต้องไม่ก่อน start** |
| **M-14** | ไฟล์โครงการ **1–3 PDF** |
| **M-15** | **Progress update:** `updateMonth` (YYYY-MM) และ `progress` = Not Start / In progress / Implement ต้องเลือก; ไฟล์/รายละเอียด optional (≤ 5,000) **ยกเว้นรูปแบบที่ผูกกับ SLM demo** ซึ่งซ่อนส่วนนี้และไม่ตรวจ (`projectErrors(p, requireProgress = false)`) |
| **M-16** | `objective` optional ≤ 5,000 |

### 10.2 GHG Emission Reduction (`ghgErrors`)

| รหัส | เงื่อนไข |
|---|---|
| **M-20** | ต้องเลือกประเภท **CFO** (Organizational) หรือ **CFP** (Product) ก่อน — ประเภทที่เลือกกำหนดชุดที่ validate |
| **M-21** | **CFO set:** `certNo` (≤ 255), `standard` (TGO / ISO 14064), `scopeDate`, **scope1/2/3 และ production volume เป็นตัวเลข > 0**, `scope3Category` (1–15 ตามมาตรฐาน), `unit` (ตาม `MASTER_UNITS`), **PDF 1 ไฟล์** |
| **M-22** | **CFP set:** `certNo`, `standard`, `product`, `perUnit` > 0, `unit`, `scope` = **B2B/B2C**, `period`, **PDF 1 ไฟล์** |
| **M-23** | เพิ่ม set ของช่วงเวลาก่อนหน้าได้ ("+ Add … for a previous period") และ **Remove set** ได้ error ของแต่ละ set อ้างด้วย `${entryId}.${field}` |

### 10.3 Human Rights (`hrAllErrors`)

| รหัส | เงื่อนไข |
|---|---|
| **M-30** | `standard` ต้องเลือก (มรท.8001 / SA8000 / SMETA / อื่น ๆ) |
| **M-31** | ถ้าเลือก **อื่น ๆ** ต้องกรอก `other` (≤ 255) |
| **M-32** | `expiry` ห้ามว่าง; **PDF 1 ไฟล์** |

### 10.4 Governance (`govErrors`)

| รหัส | เงื่อนไข |
|---|---|
| **M-40** | **CAC** ต้องตอบ Yes/No ถ้า **Yes** → ต้องมี `cacExpiry` + **PDF 1 ไฟล์** |
| **M-41** | **CoC** ต้องตอบ Yes/No ถ้า **Yes** → ต้องมี **PDF 1 ไฟล์** |
| **M-42** | ตอบ **No** ไม่ต้องแนบเอกสาร |

### 10.5 Task breakdown (ใช้ได้กับทั้ง 4 tab)

| Task | งานย่อย | Done when |
|---|---|---|
| **M8.0** | (Scorecard) เลือกไตรมาส ดูคะแนนที่เผยแพร่ | M-00–M-00b |
| **M8.x.1** | เปิด tab, ตรวจรายการเดิม | — |
| **M8.x.2** | กด Create/Add → เปิดฟอร์ม | สถานะ Draft |
| **M8.x.3** | กรอกตามเงื่อนไขของ tab (10.1–10.4) | ไม่มี error |
| **M8.x.4** | แนบ PDF | จำนวนไฟล์ตรงเงื่อนไข |
| **M8.x.5** | Submit + Confirm | สถานะ Submitted |
| **M8.x.6** | Edit / Delete ตามต้องการ | Delete ต้อง Confirm |

**ไฟล์:** `components/srm/*`, `lib/srm.ts`

---

## 11. Dependency Matrix ข้าม module

| Module (ผู้ใช้) | ต้องมีก่อน | อ่านข้อมูลจาก |
|---|---|---|
| M1 Registration | — | `REG_IMPORTED_DATA` (ระบบอื่น) **[SIM]** |
| M2 Stages | M1 | ทุก task |
| M3 Policy | M1 + **G-02** | — |
| M3 Risk | M3 Policy 3/3 + M1 (`onboardingCategory`) | `lib/risk.ts` |
| M3 Questionnaire | Policy 3/3 + Risk done | Policy, Risk (ข้อ system) |
| M4 e-Learning | M1 | — |
| M4 Assessment | e-Learning 5/5 | — |
| M4 Commitment | e-Learning 5/5 + Assessment 1/1 | Registration (ชื่อผู้ลงนาม, บริษัท) → **สร้างเอกสารใน M7** |
| M5 Sample | M1 | Buyer **[SIM]** |
| M6 Qualification | M1 | **M7** (C-13), เอกสารจาก **M7** (evidence), SRM Human Rights (certification snapshot) |
| M7 Profile | M1 | M1, M3 (Risk), M4 (เอกสาร) |
| M8 SRM | M1 + **G-08** (CPF เปิดสิทธิ์ SRM) | CPF/SLM (คะแนนรายไตรมาส, สถานะรับทราบโครงการ) **[SIM]**; HR certification ไปใช้ใน M6 |

```mermaid
flowchart LR
    M1[M1 Registration] --> M3[M3 Sourcing tasks]
    M1 --> M4[M4 TLS]
    M1 --> M5[M5 Sample]
    M1 --> M6[M6 Qualification]
    M1 --> M7[M7 Profile]
    M1 --> M8[M8 SRM]
    G02([G-02 buyer interest]) --> M3
    M3 -- Risk result --> M7
    M4 -- F-TLS-02 document --> M7
    M7 -- profile + documents --> M6
    M8 -- Human rights cert --> M6
    M3 --> M2[M2 Stages]
    M4 --> M2
```

---

## 12. Task Breakdown System (WBS)

### 12.1 รูปแบบรหัส

```
M{module}.{task}[.{subtask}]      เช่น M3.4  ·  M8.2.5
เงื่อนไข: {prefix}-{nn}            เช่น P-04  ·  C-13
```

ระดับของงาน: **Module (M) → Feature → Task → Subtask → Acceptance check (เงื่อนไข)**

### 12.2 โครงงานรวม (WBS)

```
Supplier Portal v2
├── M1 Registration ..................... M1.1–M1.6
├── M2 Onboarding Stages ................ S-01–S-05
├── M3 Sourcing Tasks
│   ├── Policy .......................... M3.1–M3.3
│   ├── Risk Assessment ................. M3.4–M3.5
│   └── Questionnaire ................... M3.6–M3.7
├── M4 TLS .............................. M4.1–M4.7
├── M5 Sample Request ................... M5.1–M5.7
├── M6 Qualification .................... M6.1–M6.9
├── M7 Company Profile .................. M7.1–M7.5
└── M8 SRM
    ├── Scorecard ....................... M8.0
    ├── Project Management .............. M8.1.x
    ├── GHG Emission Reduction .......... M8.2.x
    ├── Human Rights .................... M8.3.x
    └── Governance ...................... M8.4.x
```

### 12.3 Template ของแต่ละ task (ใช้เปิด ticket / เขียน test)

| ฟิลด์ | คำอธิบาย |
|---|---|
| **ID** | เช่น M3.3 |
| **ชื่อ** | Policy quiz |
| **ผู้ทำ** | Supplier Admin / System / **[SIM]** |
| **Precondition** | เงื่อนไข gate ที่ต้องผ่าน (G-xx และของ module) |
| **Input** | ข้อมูล/ไฟล์ที่ผู้ใช้ให้ |
| **Validation** | รหัสเงื่อนไข เช่น P-03, P-04 |
| **Output / State change** | field ใน `db` ที่เปลี่ยน |
| **Next** | task ถัดไปที่ถูกปลดล็อก |
| **Negative cases** | กรณีไม่ผ่านและข้อความที่ต้องเห็น |
| **Figma** | โค้ด frame ใน §15 |
| **Definition of Done** | ผ่านเงื่อนไขทุกข้อ + state เปลี่ยนตามตาราง + ข้อความ error/confirm ตรงตามที่ระบุ |

**ตัวอย่างกรอกแล้ว (M3.3)**

| ฟิลด์ | ค่า |
|---|---|
| ID | M3.3 Policy quiz |
| ผู้ทำ | Supplier Admin |
| Precondition | G-01, G-02, P-01, P-02 (consent accepted) |
| Input | คำตอบ 10 ข้อ (radio) |
| Validation | P-03 (ตอบครบ), P-04 (≥ 8/10) |
| Output | `learningFlow.result = {score, passed}`, `tasks["sourcing-policy"] = 3` ถ้าผ่าน (2 ถ้าไม่ผ่าน) |
| Next | M3.4 / M3.6 |
| Negative | ไม่ผ่าน → badge "Not passed", ปุ่ม **Try again**, Finish disabled |
| Figma | B08–B12 |
| DoD | ผ่านและ Finish เปิด หรือ ไม่ผ่านแล้ว Try again ล้างคำตอบ |

### 12.4 เกณฑ์ทดสอบขั้นต่ำต่อ module (Test checklist)

แต่ละ module ต้องมีอย่างน้อย: **(1)** Happy path ครบ **(2)** ทุกเงื่อนไข validation ที่ระบุ ฝั่ง "ไม่ผ่าน" อย่างน้อยหนึ่งกรณี **(3)** Gate ที่ล็อก (ข้อความล็อกตรง) **(4)** Confirm → Cancel ไม่เปลี่ยน state **(5)** Reload หน้าแล้ว state ยังอยู่ **(6)** สลับ EN/TH แล้วข้อความตรง **(7)** Reset demo data กลับสู่สถานะเริ่มต้น

---

## 13. Task state model กลาง

ทุก task บน dashboard ใช้สถานะที่ derive จาก `taskCount`, `taskBlockedMessage` และ `required`

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Locked
    Locked: Locked / Pending registration
    NotRequired: Not required
    Available: Available (Not started)
    InProgress: In progress (0 < done < required)
    Completed: Completed (done ≥ required)

    Locked --> Available: ผ่าน gate ทั้งหมด
    Locked --> NotRequired: Risk ไม่มี topic High
    Available --> InProgress: ทำ activity แรกเสร็จ
    InProgress --> Completed: done = required
    Completed --> [*]
```

| สถานะ | เงื่อนไข | UI |
|---|---|---|
| **Pending registration** | ยังไม่ G-01 | badge, ปุ่ม Locked |
| **Locked** | gate อื่นยังไม่ผ่าน (G-02 / ลำดับก่อนหน้า) | ปุ่ม Locked + ข้อความอธิบาย |
| **Not required** | Risk ไม่มี topic High | badge/ปุ่ม "Not required" |
| **Available / In progress** | ผ่าน gate, `done < required` | progress bar "Completed n/required", ปุ่ม **View details →** |
| **Completed** | `done ≥ required` | ✓ เขียว, ปุ่ม **Review →** |
| **Next up** | task แรกในกลุ่มที่ปลดล็อกและยังไม่เสร็จ | ไฮไลต์ (`task-next`) |

**จำนวน required ต่อ task:** Policy 3 · Risk 1 · Questionnaire 1 · TLS e-Learning 5 · TLS Assessment 1 · TLS Commitment 1

---

## 14. ข้อสมมติ / ประเด็นค้าง / ความเสี่ยง

| # | ประเด็น | สถานะ |
|---|---|---|
| 1 | Supplier User submit Qualification ได้หรือไม่ (`userCanSubmitDefault`) | **[PENDING]** ค่าเริ่มต้น = ไม่ได้ |
| 2 | ส่ง Qualification หลังเลยกำหนด: warn หรือ block (`lateSubmission`) | **[PENDING]** ค่าเริ่มต้น = warn |
| 3 | เตือนเมื่อ rate ลดลงตาม level | **[PENDING]** soft check |
| 4 | TLS F-TLS-01 คะแนน < 70 ("ไม่ผ่าน") ควรขวาง submit/ขวาง Step 3 หรือไม่ | โค้ดปัจจุบัน **ไม่ขวาง** ต้องยืนยัน |
| 5 | Risk topic ที่ยังเป็น High มี flow ต่อ: สร้าง CAR ใน SQM แล้วผู้ขายตอบ CAP ใน SQM (RA-10, RA-11) | SQM และ callback ส่ง stage กลับเป็น **[SIM]** ในโค้ด (ปุ่ม “Demo: SQM update”, ลิงก์ `sqm.example.com`) ต้องเชื่อมระบบจริง และยังไม่ชัดว่า CAR ที่ยังไม่ปิดมีผลกับ Questionnaire/ประกาศผลหรือไม่ (โค้ดปัจจุบันไม่ขวาง) |
| 14 | G-08 สิทธิ์ SRM มาจาก CPF | **[SIM]** ปุ่ม demo (dev) หรือ SLM demo ที่ `localhost:5173` ต้องกำหนดวิธีส่งสิทธิ์จริง และรูปแบบฟอร์ม Project ที่ถูกต้อง (มี/ไม่มี Progress update) ในระบบจริง |
| 6 | ลำดับสถานะ SLM หลัง Submitted | SLM เป็นเจ้าของ portal ไม่บังคับ |
| 7 | การเปลี่ยนสถานะ Sample ที่ Buyer ทำ (Awaiting Sample → … → Approved) | **[SIM]** ใน seed |
| 8 | Procurement review / Announcement / Evaluation / Vendor Code | **[SIM]** `lib/demo.ts` ต้องแทนด้วย integration จริง (SLM) |
| 9 | ข้อมูล imported ใน registration (บริษัท, ผู้ติดต่อ, ที่อยู่) มาจากระบบอื่นตอน sign in | **[SIM]** `REG_IMPORTED_DATA` |
| 10 | ไฟล์อัปโหลดเป็น metadata เท่านั้น | ต้องมี storage + virus scan + ตรวจชนิดไฟล์ฝั่ง server จริง |
| 11 | ข้อมูลอยู่ใน `localStorage` ไม่มี concurrency / multi-user | ต้องออกแบบ backend; `expectedVersion` (C-17) เป็นต้นแบบของ optimistic locking |
| 12 | `DEMO_TOOLS = true` | **ต้องปิด/ลบก่อน production** (`lib/demo.ts` และผู้เรียกทั้งหมด) |
| 13 | ลำดับ task ใน Sourcing ผูกกับ **G-02** แต่ TLS ไม่ผูก | ยืนยันกับ Business Owner ว่าตั้งใจ |

---

## 15. Mapping กับ Figma

ไฟล์: [Supplier Portal v2_ui design](https://www.figma.com/design/nigkzy8JvE3Rfmklu5x1y8) (ภาษาไทย, ชื่อ frame ขึ้นต้นด้วยรหัสและลงท้าย `[TH]`)

| Module | Page / Section ใน Figma | รหัส frame |
|---|---|---|
| M1 Registration | 1 · Onboarding / ลงทะเบียนผู้ขาย | A01–A13 |
| M2 Stages | 1 · Onboarding / หน้าหลัก Onboarding | B01–B03, B13, C13, D19, I01–I03 |
| M3 Policy | 1 · Onboarding / Sustainable Sourcing Policy | B04–B12 |
| M3 Risk | … / Sustainability Risk Assessment | C01, C03–C05, C07 (ผ่าน) · C07a–C07f (ไม่ผ่าน → CAR/CAP ใน SQM และ stage ต่าง ๆ) |
| M3 Questionnaire | … / New Supplier Selection Questionnaire | C08–C12 |
| M4 e-Learning | … / TLS e-Learning | D01–D06 |
| M4 Assessment | … / TLS Self-Assessment | D07–D12 (รวม D10a, D10b) |
| M4 Commitment | … / TLS Commitment Letter | D13–D18 |
| M5 Sample | 2 · Sample Request | E01–E04, E29 (list) · E101–E109 (detail) · E20–E24 (digital) · E25–E27 (onsite) · E28 (resubmission) |
| M6 Qualification | 5 · Qualification | F01–F05, F51 (list) · F10–F23 (detail ตามสถานะ) · F30–F35 (tabs) · F40–F50 (rate card/evidence/submit) |
| M7 Profile | 3 · Company Profile | G01–G06 (tabs) · G07 (Risk assessment พร้อม CAR/CAP) · G10–G12 (contact) · G20–G23 (site) · G30–G31 (document) · G40 (product) · I04 |
| M8 SRM | 4 · SRM | Access & Scorecard: H01 (รอ CPF เปิดสิทธิ์, เมนูล็อก) · H02 (Scorecard) · H03 (เลือกไตรมาส) · I05 (demo CPF เปิดสิทธิ์) · H1x (Project) · H2x (GHG) · H3x (Human Rights) · H4x (Governance) โดย x = 0 list, 1 ฟอร์มว่าง, 2 error, 3 กรอกแล้ว, 4 confirm, 5 หลัง submit, 6 edit, 7 confirm delete |
| Help | 6 · Help | H90 |

> รหัสหลัง `H` ของ SRM: `H10…H17` = Project, `H20…H27` = GHG, `H30…H37` = Human Rights, `H40…H47` = Governance

---

## 16. Validation ระดับฟิลด์ (Registration · Profile modals · Sample)

อ่านจาก `lib/registration.ts` (`REG_STEP1`, `regDocFields`, `regCatFields`, `SITE_FIELDS`, `PROFILE_CONTACT_FIELDS`, `regFieldError`), `lib/location-check.ts`, `components/profile/DocumentModal.tsx`, `lib/sample-request-flow.ts` ข้อความ error ที่เป็นภาษาไทยคือข้อความที่ผู้ใช้เห็นจริงในหน้าไทย

### 16.1 กฎกลางของ `regFieldError` (ใช้กับ Registration, Site modal, Contact modal)

ลำดับการตรวจต่อฟิลด์: **(1)** ถ้าฟิลด์ถูกซ่อน (`show`) หรือ disabled (`dis`) → ไม่ตรวจ **(2)** ว่างและ required → “โปรดเลือก{label}” (select/radio) หรือ “โปรดระบุ{label}” (ช่องอื่น) **(3)** เกิน `max` → “ไม่เกิน {max} ตัวอักษร” **(4)** รัน `check` เฉพาะฟิลด์ **(5)** ถ้ามีพิกัด ตรวจระยะกับที่อยู่ (16.6) · checkbox ที่ required และไม่ติ๊ก → “โปรดยืนยันข้อความนี้” · ฟิลด์ที่ disabled จะถูกล้างค่า

กฎรูปแบบที่ใช้ซ้ำ: **ไทยเท่านั้น** `^[ก-๙\s.]+$` “กรอกเป็นภาษาไทยเท่านั้น” · **อังกฤษเท่านั้น** `^[A-Za-z\s.'-]+$` “กรอกเป็นภาษาอังกฤษเท่านั้น” · **อีเมล** `^[^\s@]+@[^\s@]+\.[^\s@]+$` “รูปแบบอีเมลไม่ถูกต้อง” · **มือถือ** 8–12 หลัก “ระบุตัวเลข 8-12 หลัก” · **โทรศัพท์บ้าน** 8–10 หลัก · **โทรศัพท์บริษัท** 9–15 หลัก “ระบุตัวเลข 9-15 หลัก” · **วันที่** DD-MM-YYYY และเป็นวันที่ที่มีจริง · **พิกัด** ตัวเลข lat −90…90, lng −180…180

### 16.2 Registration Step 1 · ข้อมูลทั่วไป (imported, locked แต่ validate)

| ฟิลด์ | บังคับ | กฎ |
|---|---|---|
| ประเภทบริษัท | ✓ | นิติบุคคล / บุคคลธรรมดา (กำหนดชุดฟิลด์และเอกสาร) |
| คำนำหน้านิติบุคคล | ✓ | เลือกจาก บจก. · บมจ. · หจก. · ห้างหุ้นส่วนสามัญ · สหกรณ์ · วิสาหกิจชุมชน |
| ชื่อนิติบุคคล | ✓ | ≤ 255 |
| ประเทศที่จดทะเบียน | ✓ | เลือกจากรายการ |
| เลขทะเบียนนิติบุคคล | ✓ | ≤ 20 และเฉพาะ A–Z a–z 0–9 “ใช้ตัวอักษรหรือตัวเลขเท่านั้น ห้ามมีอักขระพิเศษ” |
| วันที่ให้การรับรอง | ✓ | DD-MM-YYYY ที่มีจริง |
| ประเภทธุรกิจผู้ขาย | ✓ | ตัวแทนจำหน่าย · ผู้ผลิต · สหกรณ์ · เกษตรกร |
| เบอร์โทรศัพท์ | ✓ | 9–15 หลัก |
| อีเมล | ✓ | รูปแบบอีเมล |
| การจดทะเบียน VAT | ✓ | จดทะเบียนแล้ว / ยังไม่ได้จดทะเบียน (มีผลต่อเอกสาร ภ.พ.20) |
| สาขา | ✓ | สำนักงานใหญ่ / สาขา |
| รหัสสาขา | ✓ | ตัวเลข 5 หลักพอดี “ระบุตัวเลข 5 หลัก” |
| ชื่อสาขา | ✓ เมื่อเลือก “สาขา” | ≤ 255 · ถูก disable และไม่ตรวจเมื่อเป็นสำนักงานใหญ่ |
| จำนวนพนักงานรวม | ✓ | จำนวนเต็ม > 0 “ระบุจำนวนเต็มมากกว่า 0” |

### 16.3 Registration Step 1 · ผู้ติดต่อ, เจ้าของ/ผู้ลงนาม, ที่อยู่, พิกัด

| ส่วน | ฟิลด์และกฎ |
|---|---|
| **ผู้ติดต่อ** (locked, มาจากผู้ใช้ที่ sign in) | ชุดเดียวกับ “บุคคล” ด้านล่าง ตรวจเหมือนกัน แต่แก้ไม่ได้ |
| **เจ้าของ/ผู้มีอำนาจลงนาม** (กรอกเอง) | **คำนำหน้า** ✓ (นาย · นาง · นางสาว · ดร.) · **ชื่อ (ไทย)** ✓ ≤ 255 ไทยเท่านั้น · **นามสกุล (ไทย)** ✓ ≤ 255 ไทยเท่านั้น · **ชื่อ/นามสกุล (อังกฤษ)** ไม่บังคับ แต่ถ้ากรอกต้องเป็นอังกฤษ ≤ 255 · **ตำแหน่ง** ✓ (เจ้าของกิจการ · กรรมการผู้จัดการ · ผู้จัดการ · เจ้าหน้าที่/พนักงาน · เจ้าหน้าที่ฝ่ายขาย · เจ้าหน้าที่ฝ่ายบัญชี · อื่นๆ) · **หน่วยงาน** ✓ (ฝ่ายบริหาร · ขาย · จัดซื้อ · ผลิต · ควบคุมคุณภาพ · บัญชีและการเงิน · อื่นๆ) · “ระบุตำแหน่งอื่น/หน่วยงานอื่น” ปรากฏและบังคับ ≤ 255 เมื่อเลือก “อื่นๆ” · **มือถือ** ✓ รหัสประเทศ (+66 ฯลฯ 17 ค่า) + 8–12 หลัก · **อีเมล** ✓ · **โทรศัพท์** ไม่บังคับ 8–10 หลัก เช่น 02xxxxxxx |
| **ข้อมูลเดียวกับผู้ติดต่อ** (`o_same`) | แสดงเฉพาะ **บุคคลธรรมดา** ติ๊กแล้วคัดลอกข้อมูลผู้ติดต่อมาใส่ช่องเจ้าของ และล็อกช่องเหล่านั้น (ยังถูก validate) ยกเลิกติ๊กแล้วล้างค่า |
| **ที่อยู่** (locked) | ประเทศ ✓ · ที่อยู่บรรทัด 1 ✓ ≤ 500 · บรรทัด 2 ไม่บังคับ ≤ 500 · จังหวัด ✓ → เขต/อำเภอ ✓ (เลือกได้หลังเลือกจังหวัด) → แขวง/ตำบล ✓ (เลือกได้หลังเลือกเขต) เปลี่ยนระดับบนล้างระดับล่าง · รหัสไปรษณีย์ ✓ 5 หลัก “ระบุรหัสไปรษณีย์ 5 หลัก” |
| **พิกัด** | ละติจูด ✓ และลองจิจูด ✓ ตัวเลขในช่วงที่ถูกต้อง “ละติจูดต้องเป็นตัวเลขระหว่าง -90 ถึง 90” / “ลองจิจูด… -180 ถึง 180” + กฎระยะ (16.6) กรอกเองหรือค้นหา/ลากหมุดบนแผนที่ |

### 16.4 Registration Step 2 · เอกสาร (`regDocFields`)

ทุกช่อง: ไฟล์ละ ≤ 5 MB · ≤ 5 ไฟล์/ช่อง · ขนาดเกิน “ขนาดเกิน 5 MB ต่อไฟล์” · เกิน 5 ไฟล์ “อัปโหลดได้สูงสุด 5 ไฟล์” · ชนิดไม่ถูก “รองรับเฉพาะไฟล์ PDF” (หรือ “PNG หรือ JPG”) · ว่าง “โปรดอัปโหลดไฟล์” · **ไฟล์ PDF ทุกไฟล์ต้องมีวันหมดอายุ** “โปรดระบุวันหมดอายุเอกสารของทุกไฟล์” (รูปภาพไม่ต้องมี)

| ประเภทบริษัท | เอกสาร | บังคับ | หมายเหตุ |
|---|---|---|---|
| นิติบุคคล | ข้อมูลบริษัท (PDF) | ✓ | “ต้องแนบเอกสารข้อมูลบริษัทก่อนส่งคำขอ” |
| นิติบุคคล | หนังสือรับรอง (PDF) | ✓ | ต้องเป็นฉบับล่าสุด |
| นิติบุคคล | ภ.พ.20 (PDF) | ✓ **เมื่อ VAT = จดทะเบียนแล้ว** เท่านั้น | ช่องแสดงเสมอ |
| นิติบุคคล | สำเนาบัตรประชาชนผู้ลงนาม (PDF) | ✓ | ต้องเป็นคนเดียวกับผู้ลงนาม · เตือนให้ปิดข้อมูลศาสนา |
| บุคคลธรรมดา | สำเนาบัตรประชาชน (PDF) | ✓ | เหมือนด้านบน |
| บุคคลธรรมดา | สำเนาทะเบียนบ้าน (PDF) | ✓ | |
| ทั้งสองแบบ | รูปถ่ายสถานประกอบการ (PNG/JPG) | ✓ | ต้องติ๊กยืนยัน `photoConfirm` “รูปเป็นปัจจุบันจากสถานที่จริง อายุไม่เกิน 6 เดือน” (บังคับ) |

นอกจากนี้ตัวหน้า wizard ตรวจวันหมดอายุที่เป็นอดีต: “วันหมดอายุต้องไม่เป็นวันที่ผ่านมาแล้ว”

### 16.5 Registration Step 3 · Category (`regCatFields`) และ Site modal (`SITE_FIELDS`)

| ฟอร์ม | ฟิลด์ | กฎ |
|---|---|---|
| **Category** (ทุกรายการ) | กลุ่มสินค้าหลัก ✓ | เลือกจากรายการ (ตัวอย่าง: วัตถุดิบอาหาร, บรรจุภัณฑ์, อะไหล่และอุปกรณ์ ฯลฯ) |
| | กลุ่มสินค้าย่อย ✓ | เลือกได้หลังเลือกกลุ่มหลัก · เปลี่ยนกลุ่มหลักล้างย่อยและวัสดุ |
| | กลุ่มวัสดุ ✓ | เลือกได้หลังเลือกกลุ่มย่อย |
| | รายละเอียดกลุ่มสินค้า ✓ | ≤ 5,000 ตัวอักษร |
| | แคตตาล็อก ✓ | PDF ตามกฎไฟล์ (16.4) |
| **Site modal** | ประเภทสถานที่ ✓ | โรงงานผลิต · คลังสินค้า · ร้านค้า/สาขา · ฟาร์ม/พื้นที่เพาะปลูก |
| | ชื่อสถานที่ ✓ | ≤ 255 |
| | ประเทศ ✓ · ที่อยู่ ✓ (≤ 500) | |
| | จังหวัด ✓ → เขต/อำเภอ ✓ → แขวง/ตำบล ✓ | เรียงลำดับและล้างระดับล่างเมื่อเปลี่ยนระดับบน |
| | รหัสไปรษณีย์ ✓ | ประเทศ **ไทย**: 5 หลัก “ระบุรหัสไปรษณีย์ 5 หลัก” · ประเทศอื่น: ตัวเลข 3–10 หลัก “ระบุรหัสไปรษณีย์เป็นตัวเลข” |
| | ชื่อผู้ติดต่อสถานที่ ✓ | ≤ 255 |
| | เบอร์มือถือผู้ติดต่อ ✓ | รหัสประเทศ + 8–12 หลัก |
| | ละติจูด ✓ / ลองจิจูด ✓ | ช่วงที่ถูกต้อง + กฎระยะกับที่อยู่ (16.6) |

### 16.6 กฎพิกัดต้องตรงกับที่อยู่ (`location-check.ts`)

พิกัดที่อยู่ในช่วงถูกต้องแล้วจะถูกตรวจกับที่อยู่ที่กรอก (Google Geocoding เมื่อมี API key; ใน mock-up ใช้จุดกลางของเขตตัวอย่าง): ระยะต้อง **ไม่เกิน 1 กม.** (`MAX_DISTANCE_KM`) เกินแล้ว error “พิกัดไม่ตรงกับที่อยู่: พิกัดห่างจากที่อยู่ที่ระบุประมาณ {km} กม. ต้องไม่เกิน 1 กม.” ระหว่างรอผลแสดง “กำลังตรวจสอบพิกัดกับที่อยู่ กรุณารอสักครู่” (ยัง submit ไม่ได้) ใช้ทั้ง Registration และ Site modal

### 16.7 Contact modal (Company Profile · `PROFILE_CONTACT_FIELDS`)

| ฟิลด์ | บังคับ | กฎ |
|---|---|---|
| Contact type | ✓ | Company owner · Contact person · Factory / manufacturer contact |
| Title | ✓ | นาย · นาง · นางสาว · ดร. |
| First / Last name (Thai) | ✓ | ไทยเท่านั้น ≤ 255 |
| First / Last name (English) | ✓ (**ต่างจาก Registration ที่ไม่บังคับ**) | อังกฤษเท่านั้น ≤ 255 |
| Position / Department | ✓ | เหมือน 16.3 · เลือก “อื่นๆ” ต้องระบุเพิ่ม |
| Mobile | ✓ | รหัสประเทศ + 8–12 หลัก (คำแนะนำ “ไม่ต้องใส่ 0 นำหน้า” **ไม่ถูกบังคับ**) |
| Email | ✓ | รูปแบบอีเมล |

(ไม่มีช่องโทรศัพท์บ้านในฟอร์มนี้)

### 16.8 Document modal (Company Profile)

| ฟิลด์ | บังคับ | กฎและข้อความ |
|---|---|---|
| ชื่อเอกสาร | ✓ | “Enter a document name.” · ≤ 255 “Maximum 255 characters.” |
| ชนิดเอกสาร | ✓ | “Select a document type.” (Company Registration · Tax Documentation · Identity Document · Site Photos · Quality Certification · Factory Documentation · Insurance Certificate · Supplier Declaration · …) เมื่ออัปโหลด version ใหม่ ชื่อและชนิดถูกล็อก |
| ไฟล์ | ✓ ≥ 1 | “Choose at least one file.” · ชนิด **pdf, docx, jpg, jpeg, png** “{name} is not a supported document type.” · **≤ 10 MB/ไฟล์** “{name} exceeds the 10 MB limit.” |
| วันหมดอายุ (ต่อไฟล์) | ✗ | เว้นว่าง = ไม่หมดอายุ (“no expiry”) |
| ภาพรวม | | ผิดข้อใด → toast “Complete the highlighted fields.” |

> **หมายเหตุ:** ข้อจำกัดไฟล์ของ Document modal (≤ 10 MB, รับ docx) ต่างจาก Registration (≤ 5 MB, PDF/PNG/JPG เท่านั้น) และ Qualification evidence (≤ 5 MB, PDF/JPG/PNG) **ควรยืนยันกับ Business Owner ว่าตั้งใจให้ต่างกันหรือไม่**

### 16.9 Sample Request form (`sampleSubmissionErrors`)

| ฟิลด์ | ใช้เมื่อ | กฎ |
|---|---|---|
| productName, productCode, specification, contactName, contactEmail | ทุกแบบ | ห้ามว่าง (หลัง trim) “This field is required.” |
| contactEmail | ทุกแบบ | `^[^\s@]+@[^\s@]+\.[^\s@]+$` “Enter a valid email address.” |
| files | Buyer บังคับเอกสาร (ค่าเริ่มต้น: Digital) | ≥ 1 ไฟล์ “Attach at least one sample document.” |
| quantity | Onsite | ตัวเลข > 0 “Enter a quantity greater than zero.” |
| unit | Onsite | ห้ามว่าง “Enter the unit of measure.” |
| siteName / siteAddress | Onsite | ห้ามว่าง “Enter the site or factory name.” / “Enter the onsite review address.” |
| visitDate | Onsite | `YYYY-MM-DD` และ ≥ วันนี้ “Propose a visit date of today or later.” |
| visitTime | Onsite | `HH:MM` 00:00–23:59 “Propose a visit time.” |
| contactPhone | Onsite | `^\+?[\d\s().-]{7,25}$` “Enter a valid onsite contact phone number.” |
| Save draft | | ไม่ validate ฟิลด์ข้างบน (บันทึกสถานะ Draft) |
| Submit | | ผิด → toast “Complete the highlighted sample information for the requested review method.” ผ่าน → ConfirmDialog |

### 16.10 ส่วนที่ระบุระดับฟิลด์ไว้แล้วในหัวข้ออื่น

| Module | ดูหัวข้อ |
|---|---|
| Policy quiz / Risk / Questionnaire | §5 (P-01…, RA-01…, Q-01…) |
| TLS (e-Learning, F-TLS-01 ทุกฟิลด์, F-TLS-02) | §6 (T-01…T-18) |
| Qualification (rate card, rate line, evidence, declaration) | §8.3 (C-01…C-17) |
| SRM (Project, GHG, Human Rights, Governance) | §10 (M-10…M-42) |
