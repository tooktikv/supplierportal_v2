# Business Requirements Document (BRD) — CPF Supplier Portal

**ฉบับ:** v0.1 Draft · **วันที่:** 04/12/2026 · **ขอบเขต:** เฉพาะ Supplier Portal (ฝั่งผู้ขาย) · SLM / MDM / SQM / Webwork ระบุเฉพาะจุดเชื่อมต่อ

> เอกสารนี้รวบรวมจาก 3 session ChatGPT (BRD v0.2–v1.0, Workflow/Swimlane, SRM meeting + Excel criteria), prototype ใน repo นี้ ([workflow-conditions-and-tasks.md](./workflow-conditions-and-tasks.md), [system-workflow.md](./system-workflow.md)) และเอกสารลูกค้าที่ session เหล่านั้นอ้างถึง
> **ยังไม่ได้อ่านไฟล์ต้นฉบับโดยตรง** (Process Flow PDF, Supplier Portal Field List, Excel Non-critical Assessment, เอกสาร SRM 4 ธ.ค., MOM) ค่าและเกณฑ์ที่ระบุจึงเป็นค่าที่ session เดิมสรุปไว้ ต้องตรวจซ้ำกับไฟล์ต้นฉบับก่อนใช้เป็นเกณฑ์รับมอบ ประเด็นที่ต้องให้ CPF ยืนยันรวมอยู่ใน §12

---

## 1. Document Control & Stakeholders

### 1.1 Revision History

| Version | Date | Author | Description |
|---|---|---|---|
| v0.1 Draft | 04/12/2026 | รอระบุ | รวมข้อมูลจาก 3 session + prototype เป็น BRD เฉพาะ Supplier Portal |

### 1.2 Stakeholders & Sign-off

| Role | Name | Team | Responsibility | Status |
|---|---|---|---|---|
| Business Sponsor | รอระบุ | CPF | ยืนยันวัตถุประสงค์และขอบเขตรายเฟส | Pending |
| Product / Business Owner | รอระบุ | CPF Procurement / Vendor Management | ยืนยันเส้นทางผู้ขาย เกณฑ์ และการรับมอบ | Pending |
| Sourcing Process Owner | รอระบุ | CPF Sourcing | ยืนยันคิวตรวจ การมอบหมายงาน และเงื่อนไขส่ง MDM | Pending |
| Quality / Sustainability | รอระบุ | CPF QA/CQA, Sustainability | ยืนยันเกณฑ์ F-PC-01, Risk, Site Audit, CAR/CAP | Pending |
| System Owners | รอระบุ | Webwork, SLM, MDM, SQM | ยืนยันเจ้าของข้อมูลและจุดเชื่อมต่อ | Pending |
| Product Owner (ผู้พัฒนา) | Vilasinee | PTVN | ดูแล BRD, mockup, ประสานทีม | — |
| QA / UAT Lead | รอระบุ | PTVN + CPF | ชุดทดสอบและหลักฐาน UAT | Pending |

---

## 2. Executive Summary & Background

### 2.1 Problem Statement

การขึ้นทะเบียนและประเมินผู้ขาย CPF ส่งต่องานระหว่าง Supplier Webwork → Supplier Portal → SLM → MDM (และ SQM สำหรับ Quality) ผู้ขายต้องรู้ว่ากำลังทำเคสของบริษัท/สาขาใด ส่งแล้วหรือยัง และต้องแก้อะไร ส่วน CPF ต้องตรวจข้อมูลฉบับเดียวกับที่ผู้ขายส่ง ปัจจุบัน baseline ของเวลาและอัตราส่งกลับรอข้อมูลจาก CPF

### 2.2 Proposed Solution

Supplier Portal เป็นช่อง self-service ของผู้ขายสำหรับ: ลงทะเบียน ส่งเอกสาร ทำงานที่ CPF มอบหมาย (e-Learning, แบบประเมิน, Sample, CAR/CAP, ลงนาม) ติดตามสถานะ และดูผลที่ CPF เผยแพร่ โดย **SLM เป็นเจ้าของ** การตรวจ มอบหมาย คำนวณ อนุมัติ และเผยแพร่ผล

| ระบบ | บทบาท | ความสัมพันธ์กับ Portal |
|---|---|---|
| Supplier Webwork | ยืนยันตัวตน เลือกบริษัท/สาขา Vendor CPF / Invitation Code | ส่งผู้ขายเข้า Portal พร้อมบริบท |
| **Supplier Portal** | ฝั่งผู้ขาย | — |
| SLM | ฝั่ง CPF: รับทะเบียน มอบหมาย ตรวจ คำนวณ อนุมัติ เผยแพร่ | รับ/ส่งงานกับ Portal ด้วยเลขเคส/เลขงานเดียวกัน |
| MDM | สร้าง/แก้ Vendor Master | ผ่าน SLM; Portal แสดง Vendor Code เมื่อสร้างสำเร็จ |
| SQM | Quality SCAR / Audit | Portal แสดงข้อมูล ผู้ขายตอบใน SQM (ยืนยันช่องทางใน §12) |
| AXONS Sign, DBD, Map service | ลงนาม, ตรวจนิติบุคคล, แผนที่ | ตามฟังก์ชันที่เปิดใช้ |

---

## 3. Business Objectives & Success Metrics

ตัวเลข baseline/target ทั้งหมดรอ CPF (ยังไม่มีข้อมูลใน session)

| Objective | Metric | Baseline | Target |
|---|---|---|---|
| ลดเวลาขึ้นทะเบียน | Average Onboarding Lead Time (SLM รับทะเบียนครบ → ผลสุดท้ายของเส้นทาง; ผู้ขายใหม่ถึง MDM สร้างสำเร็จ) | รอ CPF | รอ CPF |
| เพิ่มความครบถ้วนของข้อมูล | Registration Return Rate (ทะเบียนที่ CPF ส่งกลับ) | รอ CPF | รอ CPF |
| เพิ่มการทำรายการผ่าน Portal | Supplier Self-Service Adoption (90 วันแรก) | รอ CPF | รอ CPF |
| เพิ่มความครบถ้วนงานประเมิน | Assigned Assessment Completion Rate | รอ CPF | รอ CPF |

---

## 4. Scope of Work

### 4.1 In-Scope (ตามบอร์ด Process Flow CPF)

| Workstream | Business scope | Phase |
|---|---|---|
| Access & Registration | เข้าจาก Webwork (Vendor CPF / Invitation Code) ยอมรับ CoC/T&D กรอกทะเบียน เอกสาร กลุ่มสินค้า ส่งเข้า SLM | Go-Live |
| Pre-Screening & Tasks | e-Learning, Sustainable Sourcing Policy, Risk Assessment (Mini-SAQ/SAQ), F-PC-01, ติดตามผล | Go-Live (รายละเอียดราย Action รอยืนยัน) |
| Company Profile › Documents | จัดการเอกสารของบริษัท: ส่งเอกสารตามคำขอ ฉบับทดแทน วันหมดอายุ ประวัติรายฉบับ (ไม่มีโมดูล Document Center แยก) | Go-Live |
| Sample Request & Site Audit | ตอบรับ/ปฏิเสธรายใบย่อย ส่งตัวอย่างและเลขพัสดุ ยืนยัน/เสนอวันตรวจ ส่งใหม่ | Go-Live (Site Audit รอยืนยัน) |
| Vendor Master Changes | Modify (04), Add Company (07), Block (10), Unblock (12 — เฉพาะ ZOTH ราย Company Code) | Go-Live |
| Signing & Vendor Code | ลงนาม PDF/AXONS Sign, ติดตามสถานะ, แสดง Vendor Code | รอยืนยันขอบเขตเฟสแรก |
| CAR/CAP | รับ CAR ส่ง CAP + หลักฐาน ประเมินซ้ำ | On Hold ในบอร์ด |
| Supplier Add User | Supplier Admin ขอ Login ให้ผู้ติดต่อ | On Hold |
| TLS / E-Form | e-Learning, F-TLS-01, F-TLS-02 | On Hold |
| Qualification / QSL | ส่งหลักฐาน Capability, Skill, Rate Card รายหมวด | รอยืนยันเฟส |
| SRM | Scorecard รายไตรมาส, ส่งโครงการ/หลักฐาน Sustainability | On Hold; Phase 1 ยังไม่สรุป (ดู §7.14) |
| CPF ASL / Pantavanij AVL | อยู่ฝั่ง SLM (Portal ไม่เกี่ยวข้องโดยตรง) | Out of Portal scope |

### 4.2 Out-of-Scope (เฟสแรก)

- ธุรกรรมจัดซื้อ/การเงิน (Contract, PO, ASN, Invoice, Payment) — อยู่ใน blueprint บอร์ด แต่ต้องยืนยัน scope แยก
- หน้าจอฝั่ง CPF ทั้งหมด (SLM): คิวตรวจ, Criteria Settings, Dashboard, SRM workspace, AVL
- การคำนวณคะแนน SRM/Risk (SLM/ระบบ PTVN เป็นเจ้าของ) — Portal แสดงผลที่เผยแพร่
- Quality SCAR: ผู้ขายตอบใน SQM

---

## 5. User Personas & User Stories

### 5.1 Personas

| Persona | บทบาท |
|---|---|
| Supplier Admin | ทำได้ทุกอย่างรวม submit, ขอเปิด Login ให้ผู้ติดต่อ |
| Supplier User | แก้ไข/อัปโหลด/acknowledge; submit Qualification ได้เมื่อเปิดสิทธิ์ (รอยืนยัน) |
| Supplier Viewer | ดูอย่างเดียว |
| Prospective Supplier | ผู้ขายใหม่ที่ยังไม่มี Vendor Code |
| Existing Supplier | ผู้ขายเดิม (Critical → SAQ, Non-critical → Inherent/Residual) |

### 5.2 User Stories

| ID | As a | I want to | So that | Priority |
|---|---|---|---|---|
| US-01 | Prospective Supplier | เข้าจาก Webwork ลงทะเบียน แนบเอกสาร ติดตามเคสตามบริษัท/สาขา | ทราบว่าส่งแล้วหรือยังและต้องทำอะไรต่อ | High |
| US-02 | Supplier | เห็นงานที่ได้รับ ความคืบหน้า กำหนดส่ง | จัดลำดับงานได้ถูก | High |
| US-03 | Supplier | แก้เฉพาะรายการที่ CPF ขอแก้ ที่เคสเดิม | ไม่ต้องกรอกใหม่ทั้งหมด | High |
| US-04 | Supplier | ส่งเอกสารใหม่/ทดแทนและดูผลรายฉบับ | รู้ว่าฉบับใดผ่านหรือต้องส่งใหม่ | High |
| US-05 | Supplier | ตอบรับ/ปฏิเสธ Sample รายใบย่อย ส่งตัวอย่างและเลขพัสดุ | ตัวอย่างถูกตรวจตามเงื่อนไข | High |
| US-06 | Supplier | ตอบ CAR ส่ง CAP พร้อมหลักฐาน | ปิดความเสี่ยงที่ถูกระบุ | High (ตามเฟส) |
| US-07 | Supplier | ลงนามเอกสารผ่าน PDF/AXONS Sign | ผ่านขั้นอนุมัติ | High (ตามเฟส) |
| US-08 | Supplier | เห็น Vendor Code เมื่อ MDM สร้างสำเร็จ | ใช้ในธุรกรรมต่อไป | High |
| US-09 | Supplier | ส่งคำขอเปลี่ยนข้อมูล Vendor Master และติดตามผล | ข้อมูลตรงกับ MDM | High |
| US-10 | Supplier Admin | ขอเปิด Login ให้ผู้ติดต่อ | ผู้ติดต่อใช้ Portal ได้ | Medium (On Hold) |
| US-11 | Supplier | ส่งโครงการ Innovation/Sustainability และดู Scorecard รายไตรมาส | ติดตามผลงานของตน | Medium (ตามเฟส) |

---

## 6. System Workflow และจุดเชื่อมต่อระบบ

ภาพเดียวแสดง workflow ของทั้งระบบ ตั้งแต่เข้าจาก Webwork ถึง Vendor Code และงานหลังขึ้นทะเบียน โดยทุกกล่องระบุว่า **ทำที่ระบบไหน** และเส้นประคือจุดส่งต่อข้ามระบบ (ป้าย INT-xx อ้างอิง §9) เพื่อให้รู้ว่ารายการถัดไปต้องไปทำที่ไหน

```mermaid
flowchart TD
    subgraph A["A เข้าและลงทะเบียน"]
        WW[("Webwork<br/>เลือกบริษัท/สาขา<br/>Vendor CPF / Invitation Code")]
        DBD[("DBD<br/>ข้อมูลนิติบุคคล")]
        MAP[("Map service<br/>พิกัด")]
        P1["Portal<br/>CoC/T&D → ลงทะเบียน → ส่ง"]
        S1{{"SLM<br/>Sourcing ตรวจทะเบียน<br/>Tax ID + สาขาซ้ำ"}}
        P1r["Portal<br/>แก้เฉพาะรายการ"]
        P1w["Portal<br/>รอ CPF พิจารณา<br/>แก้ทะเบียนได้"]
        S2{{"SLM<br/>เลือกผู้ขาย + มอบหมายงาน"}}
    end

    subgraph B["B ประเมินผู้ขาย (Pre-Screening)"]
        P2["Portal<br/>Policy e-Learning + Post-test ≥ 80%"]
        P3["Portal<br/>Mini-SAQ เฉพาะด้านที่ Inherent High"]
        P4["Portal<br/>F-PC-01 12 ข้อ + เอกสาร"]
        S3{{"SLM<br/>คำนวณ Inherent/Residual<br/>ตรวจ F-PC-01"}}
        D1{"Residual ยัง High?"}
        S4{{"SLM<br/>ออก CAR"}}
        P5["Portal<br/>ส่ง CAP + หลักฐาน"]
        S5{{"SLM<br/>พิจารณา CAP"}}
        ESG[("ESG Audit<br/>CPF จัดการนอกระบบ")]
    end

    subgraph C["C Sample / Site Audit"]
        S6{{"SLM<br/>Buyer/RD เปิด Sample Request"}}
        P6["Portal<br/>ตอบรับ/ปฏิเสธ ส่งตัวอย่าง + เลขพัสดุ"]
        S7{{"SLM<br/>RD ทดสอบ / QA-CQA ตรวจ<br/>นัด Site Audit"}}
        P7["Portal<br/>ยืนยัน/เสนอวันตรวจ<br/>ส่งซ้ำเมื่อต้องแก้"]
    end

    subgraph D["D ลงนามและออก Vendor Code"]
        P8["Portal<br/>ลงนาม F-PC-01<br/>PDF หรือ AXONS Sign"]
        AX[("AXONS Sign")]
        S8{{"SLM<br/>Sourcing Approver อนุมัติ"}}
        M1{{"MDM<br/>ตรวจ + สร้าง Vendor"}}
        VC(["Portal<br/>แสดง Vendor Code"])
    end

    subgraph E["E หลังขึ้นทะเบียน (ทำได้พร้อมกัน)"]
        subgraph E1["Vendor Master Changes"]
            P9["Portal<br/>ส่งคำขอ 04/07/10/12"]
            S9{{"SLM<br/>Sourcing ตรวจ"}}
            M2{{"MDM<br/>ดำเนินการ"}}
        end
        subgraph E2["Company Profile › Documents"]
            S10{{"SLM<br/>ขอเอกสาร / ต่ออายุ"}}
            P10["Portal<br/>ส่งเอกสาร"]
            S11{{"SLM<br/>ตรวจรายฉบับ"}}
        end
        subgraph E3["Supplier Add User"]
            P11["Portal<br/>Admin ขอเปิด Login"]
            S12{{"SLM<br/>Sourcing อนุมัติ<br/>Active / Inactive"}}
        end
        subgraph E4["TLS"]
            S13{{"SLM<br/>มอบหมายงาน TLS"}}
            P12["Portal<br/>e-Learning → F-TLS-01 → F-TLS-02"]
            S14{{"SLM<br/>ตรวจผล"}}
        end
        subgraph E5["Requalification"]
            S15{{"SLM<br/>ครบกำหนดประเมินซ้ำ"}}
            P13["Portal<br/>ตอบ SAQ / Mini-SAQ"]
            S16{{"SLM<br/>ตรวจผล"}}
        end
        subgraph E6["SRM"]
            S17{{"SLM<br/>เปิดสิทธิ์ SRM ตาม Tax ID"}}
            P14["Portal<br/>ดู Scorecard / ส่งโครงการ"]
            S18{{"SLM<br/>รับโครงการ (My Tasks)<br/>อัปโหลด Excel → เผยแพร่"}}
            SQM[("SQM<br/>SCAR / Quality")]
        end
    end

    WW -. "INT-01 เข้า Portal" .-> P1
    DBD -.-> P1
    MAP -.-> P1
    P1 -. "INT-02 ส่งทะเบียน" .-> S1
    S1 -. "ขอแก้" .-> P1r
    P1r -. "ส่งกลับเคสเดิม" .-> S1
    S1 -. "ยังไม่เลือก" .-> P1w
    S1 --> S2
    S2 -. "INT-04 เปิดงาน" .-> P2
    P2 --> P3 --> P4
    P4 -. "INT-05 ส่งผล" .-> S3
    S3 --> D1
    D1 -- ใช่ --> S4
    S4 -. "INT-09 CAR" .-> P5
    P5 -. "INT-10 CAP" .-> S5
    S5 -- ปฏิเสธ --> ESG
    D1 -- ไม่ --> S6
    S5 -- อนุมัติ --> S6
    S6 -. "INT-07 ขอตัวอย่าง" .-> P6
    P6 -. "INT-08 ส่งตัวอย่าง" .-> S7
    S7 -. "ขอแก้ / นัดตรวจ" .-> P7
    P7 -. "ส่งกลับ" .-> S7
    S7 -. "INT-11 เปิดงานลงนาม" .-> P8
    P8 <-. "ลงนาม" .-> AX
    P8 -. "INT-11 ผลลงนาม" .-> S8
    S8 -. "INT-12 ส่งสร้าง Vendor" .-> M1
    M1 -. "ส่งกลับให้แก้" .-> S8
    M1 -. "INT-13 สำเร็จ + Vendor Code" .-> VC

    VC --> P9 & S10 & P11 & S13 & S15 & S17
    P9 -. "INT-14" .-> S9 -.-> M2
    M2 -. "ผลกลับ" .-> P9
    S10 -. "INT-06" .-> P10
    P10 -.-> S11
    P11 -. "INT-15" .-> S12
    S13 -. "INT-16" .-> P12
    P12 <-. "F-TLS-02" .-> AX
    P12 -.-> S14
    S15 -. "INT-04" .-> P13
    P13 -. "INT-05" .-> S16
    S16 -. "ยัง High → CAR" .-> S4
    S17 -. "INT-18 สิทธิ์ / คะแนน" .-> P14
    P14 -. "ส่งโครงการ" .-> S18
    S18 -. "เผยแพร่คะแนน" .-> P14
    SQM -. "SCAR / Quality" .-> S18

    classDef portal fill:#fff4e8,stroke:#e08a1e,color:#222
    classDef cpf fill:#e8f7f2,stroke:#1f9d7a,color:#222
    classDef ext fill:#f6e8fb,stroke:#a23fc4,color:#222
    class P1,P1r,P1w,P2,P3,P4,P5,P6,P7,P8,P9,P10,P11,P12,P13,P14,VC portal
    class S1,S2,S3,S4,S5,S6,S7,S8,S9,S10,S11,S12,S13,S14,S15,S16,S17,S18,M1,M2 cpf
    class WW,DBD,MAP,AX,SQM,ESG ext
```

**วิธีอ่านภาพ**
- สีส้ม = ขั้นที่ผู้ขายทำใน Supplier Portal · สีเขียว = ขั้นที่ CPF/PTVN ทำใน SLM หรือ MDM · สีม่วง ทรงถัง = ระบบภายนอก/third-party
- เส้นทึบ = ขั้นถัดไปในระบบเดียวกัน · เส้นประ = ส่งต่อข้ามระบบ ผู้ใช้ต้องไปทำรายการต่อที่ระบบปลายทาง
- ส่วน Qualification / QSL ไม่อยู่ในภาพนี้ (รายละเอียดอยู่ใน §7.13)

### 6.1 จุดส่งต่อข้ามระบบ: ต้องไปทำรายการที่ไหนต่อ

| INT | จาก → ไป | เมื่อ | ไปทำรายการต่อที่ |
|---|---|---|---|
| 01 | Webwork → Portal | ผู้ขายเลือกบริษัท/สาขา กด Vendor CPF หรือกรอก Invitation Code | Portal: ลงทะเบียน (หรือเปิดเคสเดิม) |
| 02–03 | Portal → SLM | ผู้ขายส่งทะเบียน / ส่งกลับหลังถูกขอแก้ | SLM: Sourcing ตรวจ ขอแก้ หรือเลือกผู้ขาย |
| 04 | SLM → Portal | Sourcing เลือกผู้ขายและมอบหมายงาน / ครบกำหนดประเมินซ้ำ | Portal: Policy, Mini-SAQ/SAQ, F-PC-01 |
| 05 | Portal → SLM | ผู้ขายส่งผลงานประเมิน | SLM: คำนวณ Inherent/Residual และตรวจ |
| 06 | SLM ↔ Portal | CPF ขอเอกสาร/ฉบับทดแทน; ผู้ขายส่งไฟล์ | Portal: Company Profile › Documents; SLM: ตรวจรายฉบับ |
| 07–08 | SLM ↔ Portal | CPF เปิด Sample Request / ผู้ขายตอบรับ ส่งตัวอย่าง นัดตรวจ | Portal: Sample Request; SLM: RD/QA-CQA ตรวจ |
| 09–10 | SLM → Portal → SLM | Residual ยัง High ออก CAR / ผู้ขายส่ง CAP | Portal: ส่ง CAP + หลักฐาน (ช่องทางตอบ Portal หรือ SQM รอยืนยัน); SLM: พิจารณา CAP |
| 11 | Portal ↔ AXONS Sign → SLM | ผู้ขายลงนาม F-PC-01 | AXONS Sign หรือ Download/Upload PDF; SLM: Sourcing Approver |
| 12 | SLM → MDM | Sourcing Approver อนุมัติ | MDM: ตรวจและสร้าง Vendor |
| 13 | MDM → SLM → Portal | MDM สร้างสำเร็จ | Portal: แสดง Vendor Code (ส่งกลับ → SLM: ผู้รับผิดชอบแก้) |
| 14 | Portal → SLM → MDM → Portal | ผู้ขายส่งคำขอ Vendor Master | SLM: Sourcing ตรวจ; MDM: ดำเนินการ; Portal: ดูผล |
| 15 | Portal → SLM | Supplier Admin ขอเปิด Login | SLM: Sourcing อนุมัติ Active/Inactive |
| 16 | SLM → Portal → SLM | CPF มอบหมาย TLS / ผู้ขายส่ง F-TLS-01, F-TLS-02 | Portal: TLS (+ AXONS Sign); SLM: QS ตรวจ |
| 18 | SLM ↔ Portal; SQM → SLM | CPF เปิดสิทธิ์ SRM / เผยแพร่คะแนน / ผู้ขายส่งโครงการ | Portal: Scorecard, Project; SLM: อัปโหลด Excel, รับโครงการ (My Tasks); SQM: ผู้ขายตอบ SCAR |

### 6.2 ระบบภายนอก (third-party) ที่ต้อง integrate

| ระบบ | เชื่อมกับส่วนใด | ทิศทาง | ข้อมูลหลัก | หมายเหตุ |
|---|---|---|---|---|
| Supplier Webwork | ทางเข้า / Registration (FR-01) | Webwork → Portal | ผู้ใช้ บริษัท สาขา สิทธิ์ Invitation Code | เจ้าของสิทธิ์บริษัท/สาขา |
| DBD | Registration Step 1 (FR-02) | DBD → Portal | ข้อมูลนิติบุคคล | ใช้เติมและตรวจข้อมูลที่แก้ไม่ได้ |
| Map service | Registration Step 1, Company Profile Site (FR-02, FR-12) | Portal ↔ Map | ค้นหาที่อยู่ พิกัด lat/lng | ตรวจพิกัดห่างจากที่อยู่ ≤ 1 กม. |
| AXONS Sign | ลงนาม F-PC-01 (FR-10), F-TLS-02 (FR-13) | Portal ↔ AXONS | เอกสาร ผู้ลงนาม ผลลงนาม | ทางเลือก: Download PDF → เซ็น → อัปโหลด |
| SQM | CAR/Quality SCAR (FR-09), SRM Quality (FR-15.5) | SQM → SLM/Portal | SCAR ID, Vendor Code, PO, วันที่, สถานะ, URL | ผู้ขายตอบ SCAR ใน SQM |
| ESG Audit | ผล CAP ถูกปฏิเสธ (FR-09.4) | SLM → กระบวนการนอกระบบ | เคสที่คง High | CPF จัดการนอกระบบในปัจจุบัน |
| Email | Add User, Vendor Changes, ผลการพิจารณา | SLM/Portal → ผู้ขาย | อีเมลแจ้งสถานะ | ผู้ให้บริการอีเมลรอกำหนด (ไม่แสดงในภาพ) |
| YouTube (วิดีโอ e-Learning) | Policy, TLS e-Learning (FR-04, FR-13) | ผู้ขาย ← ผู้ให้บริการวิดีโอ | วิดีโอ ผู้ขายต้องดูจนจบ | prototype ใช้ YouTube; โฮสต์จริงรอ CPF กำหนด (ไม่แสดงในภาพ) |

SLM และ MDM เป็นระบบของ CPF/PTVN ไม่ใช่ third-party; Portal ไม่เชื่อม MDM ตรง แต่ผ่าน SLM รายละเอียด trigger และ rule ของแต่ละ INT อยู่ใน §9

**หลักการกลาง**
1. ทุกการส่งต่ออ้างอิง **เลขเคส/เลขงานเดิม** พร้อม Company, Branch, ผู้ดำเนินการ, เวลา
2. งานหลังลงทะเบียนเปิดตามเงื่อนไขของแต่ละโมดูล ผู้ขายจึงมีหลายงานค้างพร้อมกันได้
3. สถานะที่แยกกัน: *ผู้ขายยังไม่ถูกเลือก* ≠ *ประเมินไม่ผ่าน*; *Sourcing Approver ไม่อนุมัติ* ≠ *MDM ไม่อนุมัติ*; *บันทึกใน Portal* ≠ *SLM ยืนยันรับ*
4. สถานะ internal ของ CPF ไม่แสดงก่อนเผยแพร่

---

## 7. Functional Requirements & Acceptance Criteria

### 7.1 Webwork Access (FR-01)

| Req | ข้อกำหนด | Acceptance Criteria |
|---|---|---|
| FR-01.1 | รับผู้ขายจาก Webwork ทั้ง Vendor CPF และ Invitation Code | เปิด CPF Onboarding ของบริษัท/สาขาที่ถูกต้อง |
| FR-01.2 | หาเคสเดิมเมื่อจับคู่ได้ (Tax ID + สาขา) | ไม่สร้างเคสซ้ำ; ผู้ขายซ้ำเห็นข้อความว่ามีข้อมูลอยู่แล้ว |
| FR-01.3 | Code ใช้ไม่ได้ | แจ้งเหตุผลที่ Webwork ลองใหม่ได้ ไม่สร้างเคส |
| FR-01.4 | ผู้ไม่มีสิทธิ์ | เปิดเคสไม่ได้ |

รอยืนยัน: ขอบเขต อายุ การใช้ซ้ำของ Invitation Code; กรณีมี Vendor Code แล้ว/หลายเคสตรงกัน/หลายสาขา (prototype ยังไม่มีส่วนนี้)

### 7.2 Supplier Registration (FR-02)

**ลำดับ:** CoC/T&D → Step 1 ข้อมูลทั่วไป → Step 2 เอกสารสำคัญ → Step 3 กลุ่มสินค้า → Step 4 Review → Submit

| Req | ข้อกำหนด | Acceptance Criteria |
|---|---|---|
| FR-02.1 | ต้องยอมรับ CoC/T&D ก่อนเริ่ม | ปุ่มเริ่มใช้ไม่ได้จนกว่าติ๊ก |
| FR-02.2 | ข้อมูลที่มาจาก Webwork/DBD แสดงแต่แก้ไม่ได้ แต่ถูก validate | รอยืนยันว่าฟิลด์ใดมาจากไหน ใครแก้ได้ |
| FR-02.3 | ข้อมูลเจ้าของ/ผู้ลงนาม และพิกัด (ห่างจากที่อยู่ ≤ 1 กม. — ตามที่ prototype ทำ) | ขาด/ผิดรูปแบบส่งไม่ได้ ชี้ตำแหน่งที่ผิด |
| FR-02.4 | ชุดฟิลด์และเอกสารต่างกันตามประเภท นิติบุคคล / บุคคลธรรมดา | นิติบุคคลที่จด VAT ต้องแนบ ภ.พ.20 |
| FR-02.5 | เอกสาร PDF (รูปสถานที่ PNG/JPG) ≤ 5 MB/ไฟล์ ≤ 5 ไฟล์/ช่อง ทุก PDF ระบุวันหมดอายุที่ยังไม่ผ่าน (ตามที่ prototype ทำ) | รอยืนยันชุดเอกสารบังคับตามประเภทผู้ขาย รูปบุคคลธรรมดา วันหมดอายุ |
| FR-02.6 | ต้องมีกลุ่มสินค้า ≥ 1 (main / sub / material group, รายละเอียด, catalog) | ทุก category ผ่านจึงส่งได้ |
| FR-02.7 | บันทึก draft อัตโนมัติ กลับมาทำต่อได้ ย้อนขั้นแล้วข้อมูลไม่หาย | — |
| FR-02.8 | Submit ตรวจ step 1→3 ซ้ำ พาไป step ที่ผิด + ConfirmDialog | ส่งแล้วแสดง "ส่งแล้ว · รอ CPF ตรวจ" พร้อมเลขเคส |
| FR-02.9 | CPF ขอแก้: แสดงเฉพาะรายการที่ต้องแก้ + เหตุผล ส่งกลับเข้าขั้นเดิม | ฉบับแก้ใช้เลขเคสเดิม เก็บประวัติ |

### 7.3 Onboarding Tracking & Task Opening (FR-03)

| Req | ข้อกำหนด | Acceptance Criteria |
|---|---|---|
| FR-03.1 | แสดง stage: Registration → Procurement Review → Your Tasks → Awaiting Announcement → Evaluation Result | สถานะตรงกับ SLM |
| FR-03.2 | งานเปิดเมื่อ SLM มอบหมาย (Sourcing เลือกผู้ขายตามเส้นทาง) | ก่อนเลือกแสดง "รอ CPF พิจารณา" ผู้ขายยังแก้ทะเบียนได้ |
| FR-03.3 | เมนูอื่นล็อกจนกว่าส่งทะเบียน | รอยืนยันว่ากลุ่มงานใดเปิดอัตโนมัติได้ |
| FR-03.4 | Sidebar badge จำนวนงานที่ต้อง action | — |

### 7.4 Sustainable Sourcing Policy / Task 1 (FR-04)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-04.1 | ลำดับ: ดูวิดีโอจนจบ → รับทราบเอกสาร → Post-test 10 ข้อ | ข้ามขั้นไม่ได้ |
| FR-04.2 | **ผ่านเมื่อได้ ≥ 80% (≥ 8/10)** | ผ่านแล้วล็อกคำตอบ |
| FR-04.3 | ไม่ผ่านทำซ้ำได้ไม่จำกัด | — |
| FR-04.4 | ผลส่ง SLM และใช้อ้างอิง F-PC-01 ข้อ 8 | — |

### 7.5 Sustainability Risk Assessment / Task 2 (FR-05)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-05.1 | กลุ่ม Non-critical: เปิด **Mini-SAQ เฉพาะด้านที่ Inherent = High** (6 ด้าน) | ไม่มี High → "Not required" ไม่ขวางงานถัดไป |
| FR-05.2 | ตอบทีละด้าน submit ทีละด้าน ห้ามส่งซ้ำ | — |
| FR-05.3 | ผลคำนวณโดย SLM; ด้านที่ยัง High หลังตอบ → สร้าง **CAR** | แยกสถานะ "รอผล Residual" ออกจากผลสุดท้าย |
| FR-05.4 | ผลอ้างอิง F-PC-01 ข้อ 7 | รอยืนยัน: Task 2 ค้างล็อกทั้ง Task 3 หรือเฉพาะข้อ 7 |
| FR-05.5 | Critical supplier → SAQ (ไม่ใช่ Mini-SAQ) | รอยืนยันขอบเขตเฟสแรก |

### 7.6 F-PC-01 / Task 3 (FR-06)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-06.1 | 12 ข้อ: 1–6 คุณภาพ/ความปลอดภัยอาหาร · 7–8 ความยั่งยืน · 9–12 อื่น ๆ | ข้อ 7 อ้าง Task 2, ข้อ 8 อ้าง Task 1 (ระบบกรอกให้ แก้ไม่ได้) |
| FR-06.2 | ตอบ มี/ไม่มี; "ไม่มี" ไม่ต้องแนบ; "มี" ต้องเลือกชนิดเอกสาร + แนบ | PDF ≤ 5 MB/ไฟล์ · ข้อ 1,3,5,6,10,12 ≤ 1 ไฟล์ · ข้อ 2,4,9,11 ≤ 10 ไฟล์ |
| FR-06.3 | ส่งแล้วอ่านอย่างเดียว; SLM ขอแก้ได้เฉพาะข้อ | — |
| FR-06.4 | **ผล มรท. ใน F-PC-01** และ N/A (ต่างประเทศ), บุคคลธรรมดาใช้ชุดคำถามต่าง | รอยืนยัน: อยู่ Phase 1 หรือไม่ ผลต่อการออก Vendor Code |

### 7.7 Company Profile › Documents (FR-07)

เอกสารทั้งหมดจัดการที่แท็บ Documents ใน Company Profile (ไม่มีโมดูล Document Center แยก) ส่วนการแสดงข้อมูลบริษัทและ Contact/Site อยู่ใน §7.11

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-07.1 | แสดงคำขอจาก CPF 2 แบบ: ขอเอกสารที่ยังไม่มี / ขอฉบับใหม่ (ใกล้หมดอายุ) หลายรายการต่องาน บนรายการเอกสารเดียวกัน | แสดงกำหนดส่ง |
| FR-07.2 | แนบไฟล์ / กรอก E-Form / Digital Acceptance ตามชนิดเอกสาร | รอยืนยันว่า E-Form ใดอยู่ใน Go-Live |
| FR-07.3 | ระบุวันหมดอายุตามชนิดเอกสาร; ฉบับทดแทนเก็บเป็น version ใหม่ (ชื่อ+ชนิดเดิม) | ฉบับอื่นคงสถานะเดิม |
| FR-07.4 | ผู้ตรวจตามหมวด: Sourcing, R&D/RMD, QA/CQA | ผู้ขายเห็นผลรายฉบับ + เหตุผลที่เปิดเผย |
| FR-07.5 | สถานะ: รอเอกสาร → รอตรวจ → ผ่าน / ขอส่งใหม่ | — |

### 7.8 Sample Request (FR-08)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-08.1 | รับคำขอจาก Buyer/RD (ผู้ขายไม่สร้างเอง); แยกใบหลักและใบย่อยรายผู้ขาย | — |
| FR-08.2 | ตอบรับ/ปฏิเสธรายใบย่อย | การตอบหนึ่งใบไม่กระทบใบอื่น |
| FR-08.3 | ส่งรายละเอียดตัวอย่าง + เอกสาร (Digital) หรือข้อมูลนัดตรวจ (Onsite) | ฟิลด์: ดู [§7.3 ใน workflow-conditions](./workflow-conditions-and-tasks.md#73-เงื่อนไขฟอร์ม-submit-samplesubmissionerrors) |
| FR-08.4 | ส่งตัวอย่างพร้อมเลขพัสดุ (prototype ยังไม่มี) | — |
| FR-08.5 | เสนอ/ยืนยันวัน Site Audit; ข้อเสนอวันใหม่กลับงานนัดเดิม | วัน ≥ วันนี้ |
| FR-08.6 | ส่งซ้ำเมื่อผลต้องแก้ (Resubmission) | เก็บ revision |
| FR-08.7 | สถานะที่ผู้ขายเห็น: รอตอบรับ → รอส่งตัวอย่าง → รอผล / ขอส่งใหม่ | — |
| FR-08.8 | รองรับ Dummy Supplier (ก่อนมี Vendor Code), ผู้ขายเดิมเสนอสินค้าใหม่, Bypass, ลูกค้ากำหนดสเปก (prototype ยังไม่มี) | รอยืนยันกติกาแต่ละกรณี, จำนวน Plant/ผู้ขายสูงสุดต่อคำขอ, Non-food, SLA 14 วัน |

### 7.9 CAR/CAP & Reassessment (FR-09)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-09.1 | แสดง CAR และข้อที่ต้องแก้ พร้อมประเภท/ที่มา (**Sustainability CAR / Quality SCAR / Quality Audit / ESG Audit**) | ระบุชัดในหน้าจอ |
| FR-09.2 | ส่ง CAP + หลักฐาน | รอยืนยัน **ช่องทางตอบ:** BRD v0.4 ให้ตอบใน Portal, prototype (RA-10/11) ให้ตอบใน SQM |
| FR-09.3 | CPF ขอแก้แผน/หลักฐานทดแทน → กลับรายการเดิม | แผนที่ผ่านแล้วคงผลเมื่อส่งเฉพาะหลักฐานทดแทน |
| FR-09.4 | ผลพิจารณา CAP: **อนุมัติ → ด้านนั้นเป็น Medium; ปฏิเสธ → คง High และเข้า ESG Audit (นอกระบบ)** | ผลเดิมเก็บย้อนหลัง |
| FR-09.5 | ประเมินซ้ำอ้าง CAR เดิม; รอบประเมินซ้ำ: SAQ ดี/ดีมาก 2 ปี, ปานกลาง 1 ปี, Non-critical Low/Medium/Manageable 3 ปี | แผนภาพบางจุดต่างกัน ต้องยืนยันตารางเดียว |

### 7.10 Signing, Vendor Code & Vendor Master Changes (FR-10, FR-11)

**FR-10 Signing & Vendor Code** (prototype จำลองด้วยปุ่ม demo)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-10.1 | ลงนามผ่าน **Download PDF → เซ็น → อัปโหลด** หรือ **AXONS Sign** (3 ฝ่าย: Supplier, Sourcing Requester, Sourcing Approver) | ผลลงนามตรงผู้ลงนาม/งาน/ฉบับปัจจุบัน; ฉบับเก่าไม่ปิดงานใหม่ |
| FR-10.2 | สถานะ: รอลงนาม → CPF กำลังพิจารณา → รอสร้าง Vendor Code → ขึ้นทะเบียนสำเร็จ | แยกผล Sourcing Approver ออกจากผล MDM |
| FR-10.3 | **แสดง Vendor Code เฉพาะเมื่อ MDM ตอบสร้างสำเร็จ** ที่ตรงเคส | ผลซ้ำไม่สร้างรหัส/เคสเพิ่ม |
| FR-10.4 | MDM ส่งกลับ → เปิดงานแก้ที่เคสเดิม | รอยืนยันว่าใครแก้เมื่อ MDM ส่งกลับ |

**FR-11 Vendor Master Changes** (prototype ยังไม่มี)

| ประเภท | เงื่อนไข |
|---|---|
| 04 Modify Vendor Data | **Tax ID ล็อก**; แก้บัญชีธนาคารอย่างเดียวต้องล็อกชื่อ; Payment Term ต้องแนบหลักฐานอนุมัติ |
| 07 Add Accounting View / Company | รอยืนยันว่าเพิ่มหลาย Company Code ในคำขอเดียวได้หรือไม่ |
| 10 Block | ทุกบริษัทหรือรายบริษัทตามกรณี |
| 12 Unblock | **เฉพาะกลุ่ม ZOTH และราย Company Code** (ตามเฟสในบอร์ด) |

Acceptance: ผู้ขายเห็นสถานะ รอตรวจ / รอแก้ / รอ MDM; แยกผล CPF กับ MDM; รอยืนยันว่าผู้ขายที่ถูก Block เข้า Portal อย่างไรเพื่อส่งเอกสาร Unblock

### 7.11 Company Profile & Supplier Add User (FR-12)

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-12.1 | แสดงข้อมูลตามสาขา 6 แท็บ: Company, Contacts, Sites, Documents, Products, Risk assessment | สลับสาขาเห็นข้อมูลตามสิทธิ์ |
| FR-12.2 | เพิ่ม/แก้ Contact และ Site; อัปโหลดเอกสาร version ใหม่ (pdf/docx/jpg/png ≤ 10 MB) ตาม §7.7 | — |
| FR-12.3 | Risk assessment tab แสดงผล Inherent/Residual + สถานะ CAR/CAP | อ่านอย่างเดียว |
| FR-12.4 | **Supplier Add User:** บัญชีแรก = Supplier Admin; Admin ระบุ Enable Login (ค่าเริ่มต้น No); Sourcing อนุมัติรายคน → Active / Inactive + เหตุผล (prototype ยังไม่มี) | User ทั่วไป และ Admin ต่างสาขาส่งคำขอไม่ได้ |

### 7.12 TLS / E-Form (FR-13)

ใน prototype ผ่านขั้นลงทะเบียนก็ทำได้ ไม่ต้องรอ Sourcing เลือก — รอยืนยันว่าตั้งใจ

| Step | ข้อกำหนด | Criteria |
|---|---|---|
| 1 e-Learning (5 รายการ) | Accept ตามลำดับ; วิดีโอต้องดูจบ | — |
| 2 F-TLS-01 | ข้อมูลทั่วไป + แบบประเมิน 21 ข้อ (ใช่/ไม่ใช่/ไม่เกี่ยวข้อง) | ข้อ 1–20: ใช่ = 5, ไม่เกี่ยวข้อง = 5, ไม่ใช่ = 0 (ข้อ 21 ไม่นับ) รวม 100; **≥ 90 ดีมาก · 80–89 ดี · 70–79 พอใช้ · < 70 ไม่ผ่าน** |
| 3 F-TLS-02 | Commitment Letter: ยอมรับ + เซ็น (AXONS Sign) หรือ Download/Upload PDF | สร้างเอกสารใน Profile |

รอยืนยัน: คะแนน < 70 ควรขวาง submit หรือไม่ (prototype ไม่ขวาง); มรท. ในแบบสรุป Pre-screening

### 7.13 Qualification / QSL (FR-14)

SLM เป็นเจ้าของ criteria, status, verification, result — Portal เก็บเฉพาะข้อมูลที่ผู้ขายกรอก (ดู [slm-qualification-field-spec.md](./slm-qualification-field-spec.md)) โมดูลนี้ยังรอยืนยันเฟส

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-14.1 | Acknowledge คำขอ, กรอก Commercial terms, Skill, Rate Lines, แนบ Evidence, Declaration | validation C-01–C-17 |
| FR-14.2 | สถานะที่ผู้ขายแก้ได้: Requested, Draft, Additional Info Required (เฉพาะรายการที่ขอ) นอกนั้นอ่านอย่างเดียว | — |
| FR-14.3 | ผล: Qualified / Conditional / Not Qualified / Suspended / Expired (derive จากวันหมดอายุ) | — |
| FR-14.4 | เผยแพร่ QSL รายหมวด เมื่อ Qualification ผ่านและมีผล **และ** Capability ผ่าน Central Authority + Buyer; หมดอายุระงับเฉพาะหมวด | — |
| FR-14.5 | สิทธิ์: Admin submit ได้; User รอยืนยัน; Viewer ดูอย่างเดียว | — |

### 7.14 SRM (FR-15)

**แนวทางล่าสุด (Quick Win จากทีม PTVN — Phase 1 ยังไม่สรุป):** CPF อัปโหลด Excel ที่ **คำนวณคะแนนแล้ว** ใน SLM → ตรวจ → เผยแพร่ → Portal แสดง Scorecard; ผู้ขายยังส่งโครงการจาก Portal ให้ Sourcing เห็นใน SLM (My Tasks + Notifications) ต้อง CPF/PTVN ยืนยันก่อน sign-off

| Req | ข้อกำหนด | Criteria |
|---|---|---|
| FR-15.1 | **สิทธิ์เข้า SRM:** ต้องลงทะเบียนแล้วและ CPF เปิดสิทธิ์ตาม **Tax ID** | ไม่มีสิทธิ์: เมนูล็อกและเข้าลิงก์ตรง `/srm` ได้เพียงข้อความรอสิทธิ์; รอยืนยันระบบต้นทางและผู้เปิดสิทธิ์ |
| FR-15.2 | **Quarterly Scorecard** รายด้าน (/20 ต่อด้าน) ตาม Tax ID + ไตรมาส เมื่อ CPF เผยแพร่ | ยังไม่เผยแพร่ → "รอเผยแพร่"; การส่งผลซ้ำเวอร์ชันเดิมอัปเดตรายการเดิม |
| FR-15.3 | **Project Submission** (Innovation / Sustainability): ชื่อ, เจ้าของ (Sourcing Owner), benefit (+/−, % หรือ MB), วันเริ่ม/จบ (จบ prefill +2 ปี), PDF 1–3 ไฟล์ | ส่งสำเร็จได้เลขอ้างอิง + สถานะ "ส่งให้ Sourcing แล้ว" |
| FR-15.4 | **ข้อมูล Sustainability:** CFO (องค์กร, 1 รายการ) / CFP (ผลิตภัณฑ์ สูงสุด 50 รายการ), Human Rights (มาตรฐาน + วันหมดอายุ + PDF), Governance (CAC / CoC) | prototype มี 3 tab นี้; เกณฑ์คะแนนยังรอ CPF |
| FR-15.5 | **Quality SCAR:** ผู้ขายดู/ตอบใน SQM; Portal แสดงเฉพาะคะแนน Quality ที่เผยแพร่ | รอยืนยันช่องทางตอบ |
| FR-15.6 | ผู้ขายเห็นเฉพาะผลที่ CPF อนุญาต | รอยืนยันว่าเห็นได้ถึงระดับใด (คะแนนรายด้าน / กราฟ 5 แกน / ระดับ / อันดับ) |

---

## 8. Business Rules & Criteria

### 8.1 กติกากลาง

| รหัส | กติกา |
|---|---|
| BR-01 | ใช้สิทธิ์จาก Webwork + ขอบเขตเคสและงาน ก่อนให้ดู/ทำรายการ |
| BR-02 | ส่งทะเบียนเปิดให้ติดตามเคส; งานประเมินเปิดเมื่อ SLM มอบหมาย |
| BR-03 | ผู้ขายแก้เฉพาะฟิลด์/คำตอบ/เอกสารที่ CPF ระบุ; ฉบับแก้ใช้เลขเดิมและเก็บประวัติ |
| BR-04 | ส่งซ้ำจากเหตุขัดข้อง → ใช้เลขอ้างอิงและฉบับเดิม; ส่งแก้ทางธุรกิจ → งานเดิม บันทึกฉบับใหม่ |
| BR-05 | ผลอนุมัติใน SLM เดินขั้นส่ง MDM; แสดง Vendor Code เมื่อ MDM สร้างสำเร็จเท่านั้น |
| BR-06 | ผู้ขายเห็นผล/เหตุผลที่ CPF เผยแพร่ ไม่เห็นบันทึกภายใน |
| BR-07 | ทุกการ submit ผ่าน ConfirmDialog; validation ล้มเหลวแสดง error ใต้ฟิลด์ + focus ฟิลด์แรก |
| BR-08 | ไฟล์: PDF/ภาพ ≤ 5 MB (Profile ≤ 10 MB); ชนิดและวันหมดอายุตรวจก่อนส่ง |
| BR-09 | รองรับ TH/EN โดยไม่เสียข้อมูลที่กรอก |

### 8.2 Non-critical Inherent / Residual Risk (Excel Interim V1)

คำนวณโดย SLM — Portal ใช้เปิดงานและแสดงผล

- **Inherent Score ต่อด้าน** = Subcategory + Location + Company Size + Vendor Type
  - Company Size: S (< 20 คน) = 1 · M (20–50) = 2 · L (> 50) = 3
  - Vendor Type: Trader / Cooperative = −3 · Manufacturer / Farmer = 0
  - หลายหมวด → ใช้หมวดที่ซื้อมากที่สุด; Location: Trader = ที่ตั้งสำนักงาน, Manufacturer/Farmer = โรงงาน/พื้นที่เพาะปลูก

| ด้าน | Low | Medium | High |
|---|---|---|---|
| Climate Change, Responsible Sourcing, Employee Wellbeing, Human Rights & Labour Practices | ≤ 5 | 6–12 | ≥ 13 |
| Food Quality & Safety, Business Ethics / Integrity | ≤ 4 | 5–8 | ≥ 9 |

- **Residual** = Inherent + คะแนนปรับจากคำตอบ Mini-SAQ (ตัวอย่าง NC0002 Climate: 13 + (−9) = 4 → Low)
- Inherent Low/Medium → บันทึก · High → เปิด Mini-SAQ เฉพาะด้านนั้น · Residual ยัง High → สร้าง CAR · CAP อนุมัติ → Medium / ปฏิเสธ → High + ESG Audit

**ไม่ตรงกับ prototype:** prototype (RA-02, RA-05) หา Inherent จาก `onboardingCategory` และตัดสินผลจากสัดส่วนข้อถูก (≥ 80% Low, ≥ 60% Medium, < 60% High) ซึ่งต่างจากสูตร Excel; Excel ตัวอย่าง NC0002 จับคู่ Domestic กับ Botswana และบางช่อง `#N/A` เมื่อยังไม่มีคำตอบ

### 8.3 Criteria คะแนน SRM (ไฟล์ CPF 4 ธ.ค.)

คำนวณนอก Portal; Portal แสดงผลที่เผยแพร่ ระดับประเมิน = **Tax ID** (รวมทุก Vendor Code/สาขา) · 5 ด้าน × 20 = 100 · รายปี = Q4 ปีก่อน + Q1–Q3 (ต.ค.–ก.ย.)

| ด้าน | เกณฑ์ | จุดขัดแย้งที่ต้องยืนยัน |
|---|---|---|
| **Cost Competitiveness** (CR 15 + CA 5) | รวมยอดซื้อและผลประหยัดตาม Tax ID × Material Group, กลับเครื่องหมายก่อนคิด %, Z-score ในกลุ่ม จำกัด −3..+3, แปลงเป็นคะแนน ถ่วงด้วยยอดซื้อ | %CA พิมพ์ตัวตั้งเป็น CR แต่ตัวอย่างใช้ CA; ตัวคูณ 10 ต่างจาก 15/5; ยอดซื้อ = 0 |
| **Supply Assurance** | GR Report: On Time, In Full, OTIF แยกกัน; จุดตัด ≥95 / ≥94 / ≥93 / ≥90 / ≥80 / <80 → 5/4/3/2/1/0; (OT+IF+OTIF) ÷ 15 × 20; OTIF = 1 เมื่อ OT และ IF = 1 | ตัวอย่างหนึ่งแถว OTIF = 31 แต่ OT = 30; GR รับหลายครั้ง/ข้ามไตรมาส; ค่าอนุโลม (MOM: 2 วัน / 10%) |
| **Quality** (%Good 10 + Claim 10) | %Good = 100 − (SCAR ที่เข้าเกณฑ์ ÷ GR Transaction × 100): 100 / ≥97.5 / ≥95 / ≥87.5 / ≥80 / <80 → 10/8/6/4/2/0 · %Claim = มูลค่าเคลมเงิน ÷ มูลค่าซื้อไตรมาส × 100: **< 1% = 10, ≥ 1% = 0** | สถานะ SCAR ที่นับ: InfoRequest, Overdue, Responded, SendToSupplier, Success, Warning; ตัวหาร = 0; **ผู้ขายไม่มีธุรกรรม** |
| **Innovation** (Size 5 + Impact 5 + Progress 10) | Size = มูลค่าโครงการ ÷ ยอดซื้อปีก่อน: S < 50% = 1, M 50–80% = 3, L > 80% = 5 · Impact = Benefit ÷ มูลค่าโครงการ (Quintile 5/4/3/2/1) · Progress: Submitted with documents = 1, In Progress = 5, Implemented = 10 (Quintile 10/8/6/4/2) | โครงการเดียวใช้ Quintile หรือไม่; เริ่มนับอายุ 2 ปีจากเหตุการณ์ใด (transcript: 24 เดือน) |
| **Sustainability** | CFO / CFP, Human Rights, Governance, Sustainability Project | ยังไม่มี scorecard/น้ำหนัก |

Freeze รายไตรมาส; Cost แยก MTD / QTD / Q Final; รอยืนยันระบบที่รันสูตร/Freeze/เผยแพร่

---

## 9. Integration Touchpoints (ฝั่ง Portal)

| ID | Trigger / ทิศทาง | ข้อมูลหลัก | Rule |
|---|---|---|---|
| INT-01–03 | Webwork → Portal → SLM | บริบทผู้ใช้ บริษัท สาขา; ทะเบียน; คำขอแก้ ↔ คำตอบ | อ้างเลขเคสเดิม; ตรวจซ้ำ Tax ID + สาขา |
| INT-04–05 | SLM → Portal (มอบหมายงาน), Portal → SLM (ผลงาน) | ประเภทงาน เลขงาน คำตอบ หลักฐาน | ส่งซ้ำอัปเดตรายการเดิม |
| INT-06 | SLM ↔ Portal | คำขอเอกสาร / ไฟล์ + วันหมดอายุ + version (ที่ Company Profile › Documents) | — |
| INT-07–08 | SLM ↔ Portal | Sample Request ใบหลัก/ย่อย; ข้อมูลตัวอย่าง/นัดตรวจ | — |
| INT-09–10 | SLM → Portal (CAR), Portal → SLM (CAP) | CAR รายข้อ; แผน + หลักฐาน | รอยืนยันช่องทางตอบ (Portal / SQM) |
| INT-11–14 | SLM → MDM → SLM → Portal | ผลลงนาม, Vendor Code, ผลเปลี่ยนข้อมูล | Vendor Code จาก MDM เท่านั้น |
| INT-15–16 | Portal ↔ SLM | ขอเปิด Login; TLS/E-Form | — |
| INT-17 | Portal ↔ SLM | Qualification / QSL | — |
| INT-18 | SLM → Portal (สิทธิ์ SRM, Scorecard), Portal → SLM (โครงการ) | Tax ID, ไตรมาส, คะแนนรายด้าน | ส่งโครงการ → My Task + Notification ใน SLM |
| ภายนอก | SQM → SLM/Portal | SCAR ID, Vendor Code, PO, วันที่, สถานะ, URL | รอยืนยัน API/คีย์/มูลค่าเคลม |
| ภายนอก | DBD, Map, AXONS Sign | ตรวจนิติบุคคล / พิกัด / ลงนาม | ตามฟังก์ชันที่เปิด |

กติกาตอบกลับ: Portal แยกสถานะ *กำลังส่ง* จาก *SLM ยืนยันรับ*; ก่อน Retry ตรวจผลเดิม; ผลซ้ำ/ล่าช้าไม่สร้างรายการใหม่

---

## 10. Non-Functional Requirements (เน้น User Journey / UI)

| หัวข้อ | ข้อกำหนด |
|---|---|
| Navigation | แสดงบริษัท สาขา เคส ขั้นปัจจุบัน; กลับมาทำร่างเดิมได้ |
| Validation | แสดงฟิลด์บังคับ + เหตุที่ส่งไม่ได้ ชี้ตำแหน่ง ย้อนขั้นข้อมูลไม่หาย |
| Feedback | แยก "บันทึกใน Portal" จาก "SLM ยืนยันรับ"; อัปโหลดรายไฟล์ ลองใหม่เฉพาะไฟล์ที่ขัดข้อง |
| Status | บอกว่ารอใคร ต้องทำอะไร กำหนดส่ง; แยกสถานะเคส / งาน / รายการย่อย |
| Concurrency | หากงานเปลี่ยนขณะเปิดหน้า ให้แจ้งและเปิดฉบับล่าสุด ป้องกันทับ (optimistic locking) |
| Language | TH/EN สลับได้โดยคงเคส ขั้นตอน ข้อมูล |
| Performance (เสนอ) | p95 ≤ 3 วินาที สำหรับหน้ารายการ รายละเอียด ค้นหา บันทึกร่าง; วัดอัปโหลดแยก (รอ CPF ยืนยัน) |
| Security / Audit | ตามขอบเขตที่ CPF กำหนด (prototype ไม่มี backend: ไฟล์เป็น metadata, ข้อมูลใน localStorage) |

---

## 11. Assumptions, Dependencies & Risks

**Assumptions:** ใช้ Webwork เป็นจุดเข้าและเจ้าของสิทธิ์บริษัท/สาขา · SLM เป็นเจ้าของการมอบหมาย/ผล · เกณฑ์และแบบฟอร์มใช้ฉบับที่ CPF อนุมัติ

**Dependencies:** ข้อมูลผู้ใช้/บริษัท/สาขา/Invitation Code · คิวตรวจและผลที่เผยแพร่จาก SLM · ข้อมูลบังคับของ MDM · หมวดสินค้า ประเภทเอกสาร · DBD / แผนที่ / AXONS Sign · SQM · Excel เกณฑ์และเวอร์ชันแบบฟอร์ม

| Risk | Impact | Mitigation |
|---|---|---|
| Go-Live scope ระบุแค่ชื่อโมดูล | เกณฑ์รับมอบต่างกัน | ยืนยันราย Action |
| บริษัท/สาขาไม่ตรงข้ามระบบ | เปิดผิดเคส/เคสซ้ำ | ยืนยันกติกาจับคู่; ทดสอบหลายสาขา + Existing Vendor |
| ผลตอบกลับ SLM/MDM ล่าช้า | ผู้ขายส่งซ้ำ | แยกสถานะ "กำลังส่ง"; ตรวจผลเดิมก่อน Retry |
| ไม่ชัดว่าใครรับงานเมื่อขอแก้/ส่งกลับ | งานค้าง | ยืนยันเจ้าของคิว |
| สูตร SRM ขัดกับตัวอย่าง | คะแนนผิด | ขอ Excel ตัวอย่างตรวจซ้ำก่อน sign-off |
| SRM Phase 1 ไม่ครบ 5 ด้าน | ใช้ผลรวมไม่ได้ | ตัดสินใจ Quick Win vs Project workflow |
| Prototype แตกต่างจากลูกค้า (§13) | ทำซ้ำ/แก้ภายหลัง | ใช้ gap analysis วางแผน |

---

## 12. CPF Decisions Before Sign-Off

**A. ขอบเขตเฟส**
1. Phase 1 จบที่ติดตาม Pre-Screening หรือถึง Vendor Code? Action ใดเปิดจริง: e-Learning, SAQ/Residual, Site Audit, CAR/CAP, ลงนาม, Qualification
2. TLS, Supplier Add User, SRM อยู่เฟสใด
3. SRM Phase 1: ปิดครบ 5 ด้านอย่างไร — Quick Win (อัปโหลด Excel คะแนนที่คำนวณแล้ว + Fix สูตร) หรือ Project workflow เต็ม; ต้องครบ 5 ด้านก่อนเผยแพร่หรือบางด้านได้

**B. การเข้าใช้งานและข้อมูล**
4. Invitation Code: ขอบเขต อายุ ใช้ซ้ำ; เมื่อมี Vendor Code / หลายเคส / หลายสาขา เลือกเคสอย่างไร
5. ฟิลด์ใดมาจาก Webwork/DBD ใครแก้ได้ เมื่อข้อมูลไม่ครบทำอย่างไร; ชุดเอกสารบังคับตามประเภทผู้ขาย; รูปบุคคลธรรมดา; วันหมดอายุ

**C. งานประเมิน**
6. Sourcing เปิดงานเมื่อใด; ผู้ขายแต่ละประเภททำแบบใด; Task 2 ค้างกระทบ Task 3 อย่างไร; ไม่ต้องประเมิน/ประเมิน Offline; ต้องผ่านงาน/ลงนามฉบับใดก่อนส่ง MDM
7. ผล มรท. ใน F-PC-01: Phase 1 หรือไม่, N/A ต่างประเทศ, ผลรวมผ่านแต่ มรท. ต้องแก้ ออก Vendor Code ได้หรือไม่; TLS < 70 ขวางหรือไม่
8. Risk: เวอร์ชัน Excel ที่ใช้จริง; Domestic/Botswana; `#N/A`; ผู้อนุมัติ CAP; mapping ที่หาไม่เจอ; ตารางรอบประเมินซ้ำ; Admin ตั้งเกณฑ์เองหรือ backend
9. **CAP ตอบใน Portal หรือ SQM?** และ Quality SCAR ผู้ขายตอบที่ใด

**D. บทบาทและผลลัพธ์**
10. ใครมอบหมาย ตรวจ ขอแก้ อนุมัติ เผยแพร่; ผู้ขายเห็นผล/เหตุผลใด; งานแก้กลับคิวใคร; MDM ส่งกลับกรณีใด CPF แก้เองหรือเปิดให้ผู้ขาย; Dummy Supplier และ Vendor ที่ถูก Block
11. Sample: ความหมาย Bypass, Non-food, จำนวน Plant/ผู้ขายสูงสุด, SLA 14 วัน, เกณฑ์เข้า Site Audit (GFSI, อายุ Audit 3 ปี), Unblock ZOTH
12. SRM: คะแนนที่ผู้ขายเห็น (รายด้าน/กราฟ/อันดับ); ผู้ขายส่งโครงการ: ฟิลด์/เอกสารบังคับ, ใครรับ, Action ขั้นต่ำ; ผู้เปิดสิทธิ์; Quality ผู้ขายไม่มีธุรกรรม; Sustainability scorecard

**E. การรับมอบ**
13. ผู้แทน CPF ที่รับมอบ; เส้นทาง UAT ที่ต้องผ่าน; ข้อบกพร่องที่ต้องปิด; วิธีอนุมัติข้อค้าง; ผู้ลงนามเอกสารรับมอบ; baseline/target ใน §3

---

## 13. Gap Analysis: Prototype vs Requirement

| โมดูล | Prototype (`web/src`) | ช่องว่างต่อ BRD |
|---|---|---|
| Webwork entry / Invitation Code | ไม่มี (sign in จำลอง, ข้อมูล imported เป็น mock) | ต้องสร้าง entry + จับคู่เคส |
| Registration (M1) | ครบ 4 step + draft | ขาดจุดซ้ำ Tax ID+สาขา, ขอแก้รายรายการจาก CPF, สถานะเลขเคส |
| Onboarding / Tasks (M2–M3) | Policy, Risk, Questionnaire | สูตร Risk ต่างจาก Excel; SAQ (Critical) ไม่มี; Task 2 ↔ Task 3 รอยืนยัน |
| TLS (M4) | ครบ 3 step | N/A ต่างประเทศ, ผลต่อ Pre-screening รอยืนยัน |
| Sample (M5) | List/Detail/Submit | ไม่มี accept/reject รายใบย่อย, เลขพัสดุ, Dummy Supplier, Bypass, Site Audit ครบ flow |
| Company Profile › Documents (FR-07) | อัปโหลดเอกสารและ version ใหม่ได้ | ไม่มีคำขอเอกสารจาก CPF, ฉบับทดแทน, แจ้งต่ออายุ, ผลตรวจรายฉบับ, E-Form |
| CAR/CAP | แสดง stage + ลิงก์ SQM | ถ้าตอบใน Portal ต้องมีหน้าส่ง CAP + หลักฐาน |
| Signing & Vendor Code | จำลองด้วยปุ่ม demo | ต้องมีหน้าลงนาม (PDF/AXONS), สถานะรอ MDM, Vendor Code |
| Vendor Master Changes | **ไม่มี** | ต้องสร้างทั้งโมดูล (04/07/10/12) |
| Qualification (M6) | ครบ | รอยืนยันเฟส/สิทธิ์ User |
| Company Profile (M7) | 6 tabs | Supplier Add User (Enable Login) ไม่มี |
| SRM (M8) | Scorecard + Project + GHG + HR + Governance | ปรับตาม Quick Win; Quality SCAR tab ถูกนำออกแล้ว; Project: มี/ไม่มี Progress update รอยืนยัน |
| Backend / ระบบจริง | localStorage, `DEMO_TOOLS = true` | ปิด demo ก่อน production; storage, virus scan, optimistic locking |

---

## 14. Timeline & Milestones

| Milestone | Target | Owner |
|---|---|---|
| BRD + Approval Matrix sign-off | รอแผนโครงการ (SRM: ทีมพูดถึงวันที่ 18 สำหรับแนวทาง; ยืนยันเดือน) | CPF Business Owner, PO |
| Workflow & Interface Spec | รอแผนโครงการ | BA, System Owners |
| Build & Test preparation | รอแผนโครงการ | Dev, QA, CPF |
| E2E UAT & Pilot (Webwork → Portal → SLM → MDM รวมขอแก้/ส่งซ้ำ) | รอแผนโครงการ | PO, QA, CPF |
| Go-Live & Hypercare | รอแผนโครงการ | CPF, System Owners |

**เกณฑ์ UAT:** เส้นทางหลักและกรณีขอแก้/ส่งซ้ำในเฟสต้องผ่านครบ · ผู้ขายเข้าเคสถูกบริษัท/สาขา · ส่งแก้กลับรายการเดิม · ส่งซ้ำแล้วไม่เกิดงานเพิ่ม · Vendor Code ตรงผล MDM · ข้อบกพร่องที่ทำให้เดินต่อไม่ได้/ข้อมูลผิดบริษัท/รายการซ้ำ/Vendor Code ผิดเคส ต้องปิดก่อนรับมอบ · จุดส่งต่อตรวจหลักฐานทั้งสองฝั่ง (สถานะ Portal คู่กับรายการ SLM; เลขคำขอ MDM คู่กับ Vendor Code)

---

## Appendix A — แหล่งข้อมูล

| แหล่ง | ใช้สำหรับ |
|---|---|
| Session 1 (Create supplier portal BRD) | โครง BRD v1.0, FR/BR, Field Spec Registration และ Step 2, UAT |
| Session 2 (Review client source workflow) | Process Flow CPF, Feature list, Swimlane, Excel Inherent/Residual, Gap workflow |
| Session 3 (Clarify SRM meeting details) | SRM transcript, เกณฑ์ SRM 4 ธ.ค., SQM, Quick Win, BRD v0.3–v0.5 |
| Repo: `docs/workflow-conditions-and-tasks.md`, `system-workflow.md`, `slm-qualification-field-spec.md` | สถานะและเงื่อนไขของ prototype |
| ไฟล์ต้นฉบับที่ต้องขอเพิ่ม | Process Flow_CPF Supplier Portal_COE_.pdf · Supplier Portal_Fieldlist.xlsx · CPF Non-critical Supplier Assessment Tool (Interim V1).xlsx · CPF Supplier Portal SRM (4 ธ.ค.) · MOM · Role & Permission · AVL ทั้ง 3 ฉบับ |
