# Workflow ร่วม Supplier Portal ↔ SLM

เอกสารนี้ปรับ workflow ของ Supplier Portal ให้ใช้งานร่วมกับ SLM ได้ โดยอ้างอิงจาก **SLM BRD v0.2** (05/12/2026) และ [brd-supplier-portal.md](./brd-supplier-portal.md) ใช้ชื่อสถานะ รหัส INT และจุดที่ยังไม่ตัดสินตาม SLM BRD เพื่อให้สองฝั่งอ่านภาพเดียวกัน

> **สถานะเอกสาร:** ร่างสำหรับรีวิวภายใน เป็นเอกสารเพิ่มเติมเท่านั้น ไม่มีการแก้ code หรือเอกสารเดิม · ชื่อสถานะ ปุ่ม และ payload เป็นข้อเสนอที่ต้องยืนยันกับ CPF และเจ้าของระบบ · อ่านเฉพาะ SLM BRD แล้ว ยังไม่ได้อ่าน workflow ของ SLM แยก

---

## 1. หลักการใช้งานร่วมกัน

| # | หลักการ | ที่มา |
|---|---|---|
| 1 | หนึ่งเรื่องใช้ **เลขเคส/เลขงานเดียวกัน** ทั้ง Portal และ SLM พร้อม Company, Branch, ผู้ดำเนินการ, เวลา | SLM BRD P1 |
| 2 | **SLM เป็นเจ้าของ** การมอบหมาย คิวตรวจ คำขอแก้ การอนุมัติ และการเผยแพร่ผล Portal เป็นที่ผู้ขายทำงานและดูผลที่เผยแพร่ | SLM BRD P3 |
| 3 | ผู้ขายเห็นเฉพาะสิ่งที่ CPF เผยแพร่ ผลภายในและความเห็นภายในไม่ขึ้น Portal | SLM BRD P2 |
| 4 | **CAR/CAP ทำรายการบน SQM** SLM และ Portal แสดง stage และลิงก์ไปเคสจริง | SLM BRD P5 (Product decision) |
| 5 | Inherent/Residual: ผลมาจาก Portal SLM เป็นที่เก็บผล ไม่ใช่ที่ทำรายการ (ผู้คำนวณยังรอตัดสิน ดู §6 ข้อ Q-03) | SLM BRD P6 |
| 6 | Vendor Code แสดงเมื่อ **MDM สร้างสำเร็จ** และตรงเคส ไม่ใช่เมื่อ SLM อนุมัติ | SLM BRD P9 |
| 7 | ส่งซ้ำทางเทคนิคใช้เลขอ้างอิง+ฉบับเดิม ไม่สร้างเคส/งาน/แจ้งเตือน/Vendor Code ซ้ำ ส่งแก้ทางธุรกิจใช้เคส/งานเดิมและบันทึกฉบับใหม่ | SLM BRD P10 |
| 8 | AVL อ่านอย่างเดียวจาก Pantavanij อยู่ฝั่ง SLM ผู้ขายไม่เห็นใน Portal | SLM BRD P8 |

**สถานะที่ต้องไม่ปนกัน:** รอ CPF พิจารณา ≠ ไม่ผ่านการประเมิน · Sourcing Approver ไม่อนุมัติ ≠ MDM ไม่อนุมัติ · MDM อนุมัติ ≠ Portal ได้รับ Vendor Code · รอตรวจสอบ (SQM) ≠ Approved/Closed · รับทราบโครงการ SRM ≠ อนุมัติโครงการ · ไม่มีข้อมูล ≠ 0/Low/ผ่าน

---

## 2. ภาพรวมระบบและทิศทางข้อมูล

```mermaid
flowchart LR
    WW["Supplier Webwork<br/>Login / Invitation Code"] -->|"บริบท บริษัท/สาขา"| PT["Supplier Portal<br/>ผู้ขายลงทะเบียน ตอบงาน ติดตามผล"]
    PT <-->|"INT-01 / INT-02<br/>เลขเคสเดียวกัน"| SLM["SLM<br/>CPF รับเรื่อง ตรวจ ตัดสิน เผยแพร่"]
    SLM -->|"INT-03 คำขอ Vendor Code<br/>04 / 07 / 10 / 12"| MDM["MDM"]
    MDM -->|"INT-04 Vendor Code + เลขอ้างอิง"| SLM
    SLM <-->|"INT-06 Audit Plan / SCAR / CAR-CAP stage"| SQM["AXONS SQM"]
    PT <-->|"INT-05 ลงนาม"| AX["AXONS Sign"]
    SLM <-->|"INT-05"| AX
    EP["EPOne GR Report"] -->|"INT-08"| SLM
    XL["CPF Excel คะแนน SRM"] -->|"INT-11"| SLM
    SLM -->|"INT-14 แจ้งเตือน"| PT

    classDef portal fill:#e3f2fd,stroke:#1565c0,color:#0d2b4d;
    classDef slm fill:#e8f5e9,stroke:#2e7d32,color:#1b3d1f,stroke-width:3px;
    classDef sqm fill:#fff3e0,stroke:#ef6c00,color:#4e2600;
    classDef mdm fill:#f3e5f5,stroke:#7b1fa2,color:#3a1049;
    classDef ext fill:#eef2f7,stroke:#8aa0b8,color:#243447;
    class WW,PT portal;
    class SLM slm;
    class SQM sqm;
    class MDM mdm;
    class AX,EP,XL ext;
```

**วิธีอ่านสี:** ฟ้า = Portal/ผู้ขาย · เขียว = SLM · ส้ม = SQM · ม่วง = MDM · เทา = ระบบหรือไฟล์ภายนอก · เส้นขอบแดงประ = ประเด็นที่ยังไม่ตัดสิน

---

## 3. Workflow หลัก: ผู้ขายใหม่ ตั้งแต่เข้าจนได้ Vendor Code

ทุกกล่องระบุระบบที่ทำรายการ เส้นประคือการส่งต่อข้ามระบบ พร้อมรหัส INT ตาม SLM BRD §9

```mermaid
flowchart TD
    subgraph A["A เข้าและลงทะเบียน"]
        WW["Webwork<br/>เลือกบริษัท/สาขา<br/>Vendor CPF / Invitation Code"]
        P1["Portal<br/>ตรวจข้อมูลที่รับมา → CoC/T&D<br/>กรอกข้อมูลเฉพาะ CPF → ส่งทะเบียน"]
        P1d["Portal<br/>ตรวจซ้ำ Tax ID + สาขา"]
        S1["SLM<br/>เข้าคิว Sourcing<br/>ทะเบียนใหม่ · รอ Sourcing ตรวจ"]
        D1{"SLM<br/>ข้อมูลครบ?"}
        P1r["Portal<br/>ผู้ขายแก้เฉพาะรายการ<br/>ส่งกลับคิวผู้ตรวจเดิม"]
        D2{"SLM<br/>Sourcing Requester<br/>interestSupplier?"}
        P1w["Portal<br/>รอ CPF พิจารณา<br/>ยังแก้ทะเบียนได้"]
        S2["SLM<br/>สร้างงานประเมินตามประเภทผู้ขาย"]
    end

    subgraph B["B ประเมินผู้ขาย"]
        P2["Portal<br/>e-Learning post-test ≥ 80%<br/>+ Risk Mini-SAQ เฉพาะด้านที่ High"]
        P4["Portal<br/>F-PC-01 + หลักฐาน"]
        S3["SLM<br/>ตรวจคำตอบ + F-PC-01"]
        R1{"ผลความเสี่ยง<br/>ยัง High?"}
        Q1["SQM<br/>สร้าง CAR อัตโนมัติ"]
        Q2["SQM<br/>ผู้ขายตอบ CAP<br/>Sourcing review / approve"]
        L1["SLM + Portal<br/>แสดง stage CAR/CAP + ลิงก์ SQM"]
        ESG["ESG Audit<br/>CPF จัดการนอกระบบ"]
    end

    subgraph C["C Sample / Site Audit (ตามเงื่อนไข)"]
        S6["SLM<br/>RD สร้างใบงานหลัก → RMD<br/>Sourcing ส่งใบย่อยรายผู้ขาย"]
        P6["Portal<br/>ตอบรับ/ปฏิเสธ<br/>ส่งเอกสาร + เลขพัสดุ"]
        S7["SLM<br/>RD บันทึกผล Lab → RD Approver<br/>QA/CQA ตัดสินว่าต้อง Site Audit"]
        Q3["SQM<br/>Audit Plan / ผลตรวจ"]
        P7["Portal<br/>ยืนยัน/เสนอวันตรวจ<br/>ส่งตัวอย่างใหม่เมื่อถูกขอ"]
    end

    subgraph D["D ลงนามและออก Vendor Code"]
        P8["Portal<br/>ลงนาม F-PC-01<br/>PDF หรือ AXONS Sign"]
        S8{"SLM<br/>Sourcing Approver"}
        S9["SLM<br/>Requester ส่งคำขอ MDM"]
        M1{"MDM<br/>ตรวจ"}
        VC(["Portal<br/>ขึ้นทะเบียนสำเร็จ + Vendor Code"])
        X1["SLM<br/>บันทึก Sourcing ไม่อนุมัติ"]
        X2["MDM<br/>บันทึก MDM ไม่อนุมัติ"]
    end

    AX[("AXONS Sign")]

    WW -. "บริบท Company/Branch" .-> P1
    P1 --> P1d
    P1d -. "INT-01 ส่งทะเบียน" .-> S1
    S1 --> D1
    D1 -- ไม่ครบ --> P1r
    P1r -. "INT-02 ขอแก้ / INT-01 ส่งกลับ" .-> S1
    D1 -- ครบ --> D2
    D2 -- ยังไม่เลือก --> P1w
    D2 -- เลือก --> S2
    S2 -. "INT-02 เปิดงาน" .-> P2
    P2 --> P4
    P4 -. "INT-01 ส่งคำตอบ" .-> S3
    S3 --> R1
    R1 -. "ใช่ · INT-06 ส่งผล High ไป SQM" .-> Q1
    Q1 --> Q2
    Q2 -. "INT-06 stage กลับ" .-> L1
    Q2 -- ปฏิเสธ CAP --> ESG
    R1 -- ไม่ --> S6
    Q2 -- อนุมัติ CAP --> S6
    S6 -. "INT-02 ใบย่อย" .-> P6
    P6 -. "INT-01 ตอบรับ / ส่งตัวอย่าง" .-> S7
    S7 -. "INT-06 Audit Plan" .-> Q3
    S7 -. "INT-02 นัดตรวจ / ขอส่งใหม่" .-> P7
    P7 -. "INT-01" .-> S7
    S7 -- ผ่าน --> P8
    P8 <-. "INT-05 ลงนาม" .-> AX
    P8 -. "INT-01 ผลลงนาม" .-> S8
    S8 -- ส่งกลับ --> S3
    S8 -- ไม่อนุมัติ --> X1
    S8 -- อนุมัติ --> S9
    S9 -. "INT-03 คำขอสร้าง Vendor Code" .-> M1
    M1 -- ส่งกลับ --> S8
    M1 -- ไม่อนุมัติ --> X2
    M1 -. "INT-04 Vendor Code + เลขอ้างอิง" .-> VC

    classDef portal fill:#e3f2fd,stroke:#1565c0,color:#0d2b4d;
    classDef slm fill:#e8f5e9,stroke:#2e7d32,color:#1b3d1f;
    classDef sqm fill:#fff3e0,stroke:#ef6c00,color:#4e2600;
    classDef mdm fill:#f3e5f5,stroke:#7b1fa2,color:#3a1049;
    classDef ext fill:#eef2f7,stroke:#8aa0b8,color:#243447;
    classDef tbd stroke:#c0392b,stroke-width:3px,stroke-dasharray:5 3;
    class WW,P1,P1d,P1r,P1w,P2,P4,P6,P7,P8,VC portal;
    class S1,D1,D2,S2,S3,R1,S6,S7,S8,S9,X1,L1 slm;
    class Q1,Q2,Q3 sqm;
    class M1,X2 mdm;
    class AX,ESG ext;
    class D2,S2,R1,S6,VC tbd;
```

**ขอบแดงประ (ยังไม่ตัดสิน):**
- trigger เปิดงานประเมิน: หลังส่งทะเบียน หรือหลัง Sourcing สนใจ/มอบหมาย (Q-26) และสิทธิ์ interestSupplier (Q-05)
- ผู้คำนวณ Inherent/Residual ว่าอยู่ที่ Portal หรือ SLM (Q-03)
- กติกา Sample: Bypass, 14 วัน, เมื่อไรต้อง Site Audit (Q-17)
- เวลาแสดง Vendor Code และเส้นทางเมื่อ MDM ส่งกลับ (Q-26, SLM-ONB-14)

**ผู้ขายเดิม:** Critical → SAQ · Non-critical → Inherent/Residual Risk ตามรอบประเมินซ้ำ ไม่ผ่านขั้นลงนาม F-PC-01 และ MDM (ดู §5.4)

---

## 4. Sequence รายโมดูล (ใครกดอะไร ในระบบไหน)

### 4.1 ลงทะเบียนและเปิดงานประเมิน

```mermaid
sequenceDiagram
    autonumber
    actor SUP as ผู้ขาย
    participant WW as Webwork
    participant PT as Portal
    participant SLM as SLM (Sourcing)
    SUP->>WW: เลือกบริษัท/สาขา → Vendor CPF หรือ Invitation Code
    WW->>PT: บริบท Company ID, Branch ID, ผู้ใช้, ช่องทางเข้า
    SUP->>PT: ยอมรับ CoC/T&D กรอกข้อมูลและเอกสาร ส่งทะเบียน
    PT->>PT: ตรวจซ้ำ Tax ID + สาขา
    PT->>SLM: INT-01 เคสทะเบียน (เลขเคส + ฉบับ)
    SLM-->>PT: ยืนยันรับ เข้าคิว Sourcing
    Note over PT: ผู้ขายเห็น "ส่งทะเบียนแล้ว · รอ CPF ตรวจ"
    alt ข้อมูลไม่ครบ
        SLM->>PT: INT-02 ขอแก้ (รายการ + เหตุผลที่เปิดเผยได้)
        PT->>SLM: INT-01 ผู้ขายส่งแก้ เข้าคิวผู้ตรวจเดิม
    end
    alt Sourcing ยังไม่เลือก
        Note over PT: แสดง "รอ CPF พิจารณา" (ไม่ใช่ ไม่ผ่าน)
    else interestSupplier
        SLM->>PT: INT-02 มอบหมายงานตามประเภทผู้ขาย
    end
```

### 4.2 ความเสี่ยงและ CAR/CAP (ทำรายการบน SQM)

```mermaid
sequenceDiagram
    autonumber
    actor SUP as ผู้ขาย
    participant PT as Portal
    participant SLM as SLM
    participant SQM as SQM
    SLM->>PT: INT-02 เปิดงานประเมินความเสี่ยง
    PT->>PT: Inherent 6 ด้าน (ผู้คำนวณรอตัดสิน Q-03)
    SUP->>PT: ตอบ Mini-SAQ เฉพาะด้านที่ High
    PT->>SLM: INT-01 ผล Inherent / Residual รายด้าน
    Note over SLM: ยังไม่ได้รับผล แสดง "รอผล Residual" ไม่ใช่ 0 หรือ Low
    alt ด้านใดยัง High
        SLM->>SQM: INT-06 ส่งผลเพื่อสร้าง CAR อัตโนมัติ
        SQM-->>SLM: stage CAR Issued
        SLM->>PT: INT-02 แสดง stage + ลิงก์ SQM
        SUP->>SQM: ตอบ CAP ที่ SQM
        SQM-->>SLM: stage ตอบกลับแล้ว รอตรวจสอบ
        SQM-->>PT: stage (ผ่าน SLM) ผู้ขายเห็นว่ารอ CPF ตรวจ
        alt อนุมัติ CAP
            SQM-->>SLM: ผลด้านนั้นเป็น Medium
        else ปฏิเสธ
            SQM-->>SLM: คง High → ESG Audit นอกระบบ
        end
    end
```

### 4.3 ลงนามและออก Vendor Code

```mermaid
sequenceDiagram
    autonumber
    actor SUP as ผู้ขาย
    participant PT as Portal
    participant AX as AXONS Sign
    participant SLM as SLM
    participant MDM as MDM
    SLM->>PT: INT-02 เปิดงานลงนาม F-PC-01
    SUP->>AX: ลงนาม (หรือ Download PDF เซ็น แนบกลับที่ Portal)
    AX-->>SLM: INT-05 ผลลงนาม (ตรงงาน/ผู้ลงนาม/ฉบับปัจจุบัน)
    Note over PT: รอลงนาม → ลงนามครบ · รอ CPF อนุมัติ
    SLM->>SLM: Sourcing Requester + Approver ลงนาม และตัดสินผล
    alt Sourcing ไม่อนุมัติ / ส่งกลับ
        SLM->>PT: INT-02 เหตุผลที่เปิดเผยได้ (แยกจากผล MDM)
    else อนุมัติ
        SLM->>MDM: INT-03 ส่งคำขอ + เลขอ้างอิงคำขอ MDM
        Note over PT: รอสร้าง Vendor Code
        alt MDM ส่งกลับ / ไม่อนุมัติ
            MDM-->>SLM: INT-04 เหตุผล (CPF แก้เอง หรือเปิดงานให้ผู้ขาย ต้องยืนยัน)
        else สำเร็จ
            MDM-->>SLM: INT-04 Vendor Code + เลขอ้างอิง
            SLM->>PT: INT-02 ขึ้นทะเบียนสำเร็จ แสดง Vendor Code
        end
    end
```

### 4.4 Sample Request และ Site Audit

```mermaid
sequenceDiagram
    autonumber
    actor SUP as ผู้ขาย
    participant PT as Portal
    participant SLM as SLM (Sourcing / RD / QA-CQA)
    participant SQM as SQM
    SLM->>SLM: RD สร้างใบงานหลัก → RMD อนุมัติ (Bypass รอตัดสิน)
    SLM->>PT: INT-02 ใบงานย่อยรายผู้ขาย
    SUP->>PT: ตอบรับ / ปฏิเสธ
    PT->>SLM: INT-01 ผลตอบ
    alt ปฏิเสธ
        SLM->>SLM: เปลี่ยนผู้ขาย / ปิดใบย่อย
    else ตอบรับ
        SUP->>PT: ส่งเอกสาร (ภายใน 14 วัน รอยืนยัน) + รายละเอียดจัดส่ง/เลขพัสดุ
        PT->>SLM: INT-01
        SLM->>SLM: RD บันทึกรับตัวอย่าง → ผล Lab → RD Approver อนุมัติ
        opt QA/CQA ตัดสินว่าต้อง Site Audit
            SLM->>SQM: INT-06 Audit Plan
            SLM->>PT: INT-02 นัดตรวจ
            SUP->>PT: ยืนยัน / เสนอวันใหม่
            SQM-->>SLM: INT-06 ผลตรวจ
        end
        alt ผ่าน
            SLM->>SLM: ใบสรุปผล (E-Form / Manual)
        else ไม่ผ่าน
            SLM->>PT: INT-02 ขอส่งตัวอย่างใหม่ หรือปิดผลไม่ผ่าน
        end
    end
```

### 4.5 Vendor Master Changes (04 / 07 / 10 / 12)

```mermaid
sequenceDiagram
    autonumber
    actor SUP as ผู้ขาย
    participant PT as Portal
    participant SLM as SLM
    participant MDM as MDM
    SUP->>PT: เลือกประเภทคำขอ + เหตุผล + หลักฐาน
    PT->>SLM: INT-01 คำขอ (เลขเคสเดิม)
    Note over PT: รอตรวจ
    SLM->>SLM: Sourcing Requester / Approver ตรวจตามกฎรายประเภท
    alt ส่งกลับแก้
        SLM->>PT: INT-02 รอแก้
        PT->>SLM: INT-01 ส่งแก้
    else อนุมัติ
        SLM->>MDM: INT-03 คำขอ + เลขอ้างอิง
        Note over PT: รอ MDM
        MDM-->>SLM: INT-04 ผล (สำเร็จ / ส่งกลับ / ไม่อนุมัติ แยกผล Sourcing กับ MDM)
        SLM->>PT: INT-02 ได้ผลแล้ว (Profile เปลี่ยนเมื่อ MDM ยืนยัน)
    end
```

### 4.6 SRM รายไตรมาส (Phase 1 Quick Win)

```mermaid
sequenceDiagram
    autonumber
    actor SUP as ผู้ขาย
    participant PT as Portal
    participant SLM as SLM
    actor CPF as CPF (Sourcing / SRM Lead / Approver)
    participant SQM as SQM
    CPF->>SLM: เปิดสิทธิ์ SRM ราย Tax ID (บันทึกผู้ดำเนินการ + เวลา)
    SLM->>PT: INT-02 สิทธิ์ SRM (ไม่มีสิทธิ์ เมนูล็อก)
    opt ผู้ขายส่งโครงการ Innovation / Sustainability
        SUP->>PT: กรอกข้อมูล + PDF ส่งโครงการ
        PT->>SLM: INT-01 โครงการ (ส่งซ้ำเลขเดิม อัปเดตรายการเดิม)
        SLM->>CPF: My Tasks + Notification (INT-14)
        CPF->>SLM: รับทราบโครงการ (ไม่ใช่อนุมัติ)
        SLM->>PT: INT-02 Sourcing รับทราบแล้ว
    end
    SQM-->>SLM: INT-06 ข้อมูล SCAR (คิด Quality)
    CPF->>SLM: INT-11 อัปโหลด Excel คะแนนที่คำนวณแล้ว (Tax ID / รอบ / คะแนนรายด้าน)
    SLM->>SLM: ตรวจไฟล์ → preview แถวผิด → Sourcing ตรวจ → SRM Lead ยืนยัน
    CPF->>SLM: SRM Approver เผยแพร่ (เก็บเวอร์ชันไฟล์ ผู้เผยแพร่ เวลา)
    SLM->>PT: INT-02 Scorecard รายไตรมาส ผู้ขายเห็นเฉพาะที่เผยแพร่
```

---

## 5. Mapping สถานะ: SLM เห็นอะไร ↔ Portal แสดงอะไร

ชื่อสถานะเป็นข้อเสนอจาก SLM BRD §8.2 และต้องแปลงเป็นค่าจริงของแต่ละระบบ

### 5.1 ทะเบียนและการตัดสินผล

| ขั้น | SLM (CPF เห็น) | Portal (ผู้ขายเห็น) |
|---|---|---|
| ส่งทะเบียนแล้ว | ทะเบียนใหม่ · รอ Sourcing ตรวจ | ส่งทะเบียนแล้ว · รอ CPF ตรวจ |
| ขอแก้ข้อมูล | รอผู้ขายส่งกลับ | ต้องแก้ไข (เฉพาะรายการ + เหตุผลที่เปิดเผย) |
| ผู้ขายส่งแก้ | รอตรวจฉบับใหม่ | ส่งแก้ไขแล้ว · รอ CPF ตรวจ |
| ยังไม่เลือก | (ยังไม่ Interested) | รอ CPF พิจารณา |
| เลือกผู้ขาย | Interested → รอตรวจคำตอบ | มีงานที่ได้รับมอบหมาย |
| ลงนาม | ตรวจความครบถ้วนของลายเซ็น | รอลงนาม → ลงนามครบ · รอ CPF อนุมัติ |
| Sourcing ตัดสิน | อนุมัติ · ส่งกลับให้ทบทวน · Sourcing ไม่อนุมัติ | CPF กำลังพิจารณา / ผลที่เปิดเผยได้ |
| ส่ง MDM | รอ MDM ตรวจ → MDM ไม่อนุมัติ / สำเร็จ | รอสร้าง Vendor Code |
| MDM สำเร็จ | สำเร็จ + เลขอ้างอิงคำขอ MDM | ขึ้นทะเบียนสำเร็จ + Vendor Code |

### 5.2 ความเสี่ยงและ CAR/CAP

| ขั้น | SLM | Portal |
|---|---|---|
| รอผู้ขายตอบ Residual | รอผล Residual | รอทำ Mini-SAQ (ด้านที่ High) |
| ตอบแล้ว ผลยัง High | ยัง High → ส่ง SQM สร้าง CAR | ผลรายด้าน + CAR (stage + เลข CAR) |
| CAR Issued | รอผู้ขายตอบ | CAR Issued · ไปตอบ CAP ใน SQM |
| ผู้ขายตอบ CAP | ตอบกลับแล้ว / รอตรวจสอบ | CAP Submitted · รอ CPF ตรวจ |
| ขอแก้ CAP | ขอข้อมูลเพิ่ม (ที่ SQM) | CAP Revision Required · แก้ใน SQM |
| ปิด CAR | ปิด | CAR Closed |

รอตรวจสอบไม่เท่ากับ Approved/Closed · SLM ไม่มีปุ่มอนุมัติ CAP · Portal เก็บ stage ตามที่ SQM ส่งมาเท่านั้น

### 5.3 งานอื่น

| งาน | SLM | Portal |
|---|---|---|
| Sample | Waiting RMD → Waiting Sourcing → รอตอบรับ → ส่งแล้ว → รอผล Lab → อนุมัติ | รอตอบรับ → รอส่งตัวอย่าง → รอผล / ขอส่งใหม่ |
| Vendor Master | รอตรวจ → รอ MDM → ได้ผลแล้ว (แยกผล Sourcing กับ MDM) | รอตรวจ / รอแก้ / รอ MDM / ได้ผลแล้ว |
| เอกสาร (Company Profile › Documents) | รอตรวจเอกสาร → ตรวจแล้ว / ส่งกลับ | รอส่งเอกสาร → รอตรวจ → ผ่าน / ขอส่งใหม่ |
| SRM รอบ | รอข้อมูล → รอตรวจ → ยืนยันแล้ว → เผยแพร่แล้ว | ยังไม่เผยแพร่ ไม่เห็นผล → เห็น Scorecard ไตรมาสนั้น |
| SRM โครงการ | ใหม่ รอ Sourcing รับทราบ → Acknowledged | ส่งให้ Sourcing แล้ว → Sourcing รับทราบแล้ว |

### 5.4 ผู้ขายเดิม (Existing Supplier)

| ประเภท | Portal | SLM |
|---|---|---|
| Critical | ตอบ SAQ | Sourcing ตรวจ SAQ |
| Non-critical | ตอบ Mini-SAQ เฉพาะด้าน High | เก็บผล Inherent/Residual รายด้าน ประเมินซ้ำตามรอบ (รอบ 1/2/3 ปีรอยืนยัน Q-16) |

---

## 6. จุดที่ปรับจาก Portal BRD เดิมเพื่อให้เข้ากับ SLM

| # | หัวข้อ | Portal BRD / prototype เดิม | ปรับในเอกสารนี้ตาม SLM BRD |
|---|---|---|---|
| 1 | ช่องทางตอบ CAP | FR-09.2 ระบุว่ารอยืนยัน (BRD v0.4 ให้ตอบใน Portal) | ใช้ SQM เป็นที่ตอบ CAP (SLM BRD P5) Portal แสดง stage + ลิงก์ ตรงกับ prototype RA-10/RA-11 รอ CPF ยืนยัน (Q-02, Q-27) |
| 2 | ผู้คำนวณ Inherent | §8.2 ระบุว่า SLM คำนวณ | แสดงว่าผลมาจาก Portal และ SLM เก็บผล (SLM BRD P6) ยังเป็นประเด็นเปิด (Q-03) |
| 3 | รหัส INT | §9 ใช้ INT-01–18 แบบแยกตามฟังก์ชัน | เอกสารนี้ใช้รหัส INT-01–14 ตาม SLM BRD §9 ดูตารางด้านล่าง |
| 4 | Document Center | รวมเข้า Company Profile › Documents ฝั่ง Portal | ฝั่ง SLM คงเป็นโมดูล Documents (ขอเอกสาร ตรวจรายฉบับ ติดตามวันหมดอายุ) |
| 5 | สถานะแสดงผล | ใช้คำแสดงใน Portal | เพิ่ม mapping สองฝั่ง §5 เพื่อให้ผู้ขายและ CPF เห็นเคสเดียวกัน |
| 6 | Quality SCAR | ผู้ขายตอบใน SQM | คงเดิม Portal แสดงเฉพาะคะแนน Quality ที่เผยแพร่ SLM รับข้อมูล SCAR จาก SQM |
| 7 | การส่งซ้ำ | BR-04 | ยกเป็นหลักการ idempotency ของทุก interface (§1 ข้อ 7) |

### 6.1 เทียบรหัส INT (SLM BRD ↔ Portal BRD §9)

| SLM BRD | ความหมาย | Portal BRD §9 โดยประมาณ |
|---|---|---|
| INT-01 | Portal → SLM: ส่งทะเบียน/แก้/คำตอบ/เอกสาร/ตอบรับ Sample/โครงการ | INT-01–03, 05, 06, 08, 10, 15, 16, 18 (ฝั่งส่ง) |
| INT-02 | SLM → Portal: มอบหมาย/ขอแก้/ขอเอกสาร/เผยแพร่ผล/Vendor Code | INT-04, 06, 07, 09, 13, 18 (ฝั่งรับ) |
| INT-03 | SLM → MDM: คำขอสร้าง Vendor Code / Vendor Master Change | INT-12, 14 |
| INT-04 | MDM → SLM → Portal: Vendor Code / ผล / เหตุผลส่งกลับ | INT-13, 14 |
| INT-05 | SLM ↔ AXONS Sign: F-PC-01 (และ F-TLS-02) | INT-11 |
| INT-06 | SLM ↔ SQM: Audit Plan, ผลตรวจ, สร้าง CAR, stage CAR/CAP, จำนวน SCAR | INT-09–10 และข้อมูล SQM |
| INT-08 | EPOne GR Report → SLM | ไม่มีใน Portal BRD (ฝั่ง SLM) |
| INT-11 | Excel คะแนน SRM → SLM | INT-18 |
| INT-14 | Notification | ไม่มีรหัสแยก (Email) |

ทิศทาง SLM ↔ AXONS Sign: ใน BRD ของ SLM ระบุเป็น SLM แต่ prototype ฝั่ง Portal ให้ผู้ขายกดลงนามที่ Portal จึงต้องยืนยันว่าผู้ขายเรียก AXONS Sign ผ่าน Portal หรือรับลิงก์จาก SLM

ไม่รวมในเอกสารนี้: Qualification/QSL, ASL/AVL (ฝั่ง SLM), AXONS PLM (INT-10 ยังไม่ confirm), BigQuery/Power BI (INT-09), S360 และ SAP (INT-12, 13)

---

## 7. ประเด็นที่ต้องตัดสินก่อนล็อก workflow ร่วม

อ้างรหัสตาม Decision Log ของ SLM BRD §13

| ID | คำถาม | ผลต่อ workflow |
|---|---|---|
| Q-01 | เฟสแรกจบที่ Pre-Screening หรือถึง Vendor Code และ Action ใดผู้ขายทำใน Portal | กำหนดว่า §3 ช่วงไหนเปิดใช้ |
| Q-02, Q-27 | เจ้าของ CAR/CAP (SQM หรือ Portal+SLM) และผู้ขายตอบ CAP ที่ไหน | §4.2 และ §5.2 |
| Q-03 | ใครคำนวณ Inherent/Residual | §4.2 |
| Q-05 | interestSupplier: Requester เท่านั้นหรือรวม Approver/Admin | สิทธิ์ใน §3 ช่วง A |
| Q-17 | Sample: ใครให้ผล Lab, Bypass, 14 วัน, Site Audit บังคับเมื่อไร | §4.4 |
| Q-18 | Vendor Master: หลายบริษัทในคำขอเดียว, ZOTH Unblock, ผู้ขายที่ถูก Block เข้า Portal อย่างไร | §4.5 |
| Q-20, Q-21 | SRM Phase 1: ปิดครบ 5 ด้านอย่างไร และ Quick Win รับคะแนนสำเร็จรูปหรือข้อมูลตั้งต้น | §4.6 |
| Q-25, Q-26 | Invitation Code และ trigger เปิดงานประเมิน / เวลาแสดง Vendor Code | §3 ช่วง A, D |
| Q-28 | ช่องทาง payload retry ของ MDM, AXONS Sign, SQM | ทุก INT |
