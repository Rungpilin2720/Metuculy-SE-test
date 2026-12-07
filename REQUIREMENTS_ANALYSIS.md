# การวิเคราะห์โจทย์: Manufacturing Process Tracking Platform (Meticuly Software Engineer Assignment)

> เอกสารนี้สรุปความเข้าใจโจทย์อย่างละเอียด ก่อนเริ่มออกแบบและพัฒนา prototype

---

## 1. ภาพรวมโจทย์ (Overview)

| หัวข้อ | รายละเอียด |
|---|---|
| ผู้ออกโจทย์ | Meticuly (ตำแหน่ง Software Engineer) |
| สิ่งที่ต้องทำ | พัฒนา **prototype** ระบบติดตามกระบวนการผลิต (manufacturing process tracking platform) |
| เวลา | ภายใน **1 สัปดาห์** นับจากวันที่ได้รับโจทย์ |
| เทคโนโลยี | **ไม่จำกัด** ภาษา / framework / stack |
| AI tools | **อนุญาต** แต่ต้องอธิบายได้ว่าใช้อย่างไร |
| การส่งงาน | (1) Prototype (repo ที่รันในเครื่องได้พร้อมวิธี setup **หรือ** hosted app) และ (2) เอกสารสรุป ~1 หน้า |
| ความลับ | เอกสารโจทย์เป็นความลับ ห้ามเผยแพร่ |

### บริบททางธุรกิจ
- กระบวนการผลิตเป็น **ลำดับขั้นตอนที่กำหนดไว้** (เช่น Step A → Step B → Step C)
- แต่ละ step รองรับ **หลาย order พร้อมกัน (concurrent)** ได้
- แต่ละ step **ใช้ทรัพยากร** เช่น วัตถุดิบ (materials), เวลาเครื่องจักร (machine time), แรงงาน (labour)
- ต้องการให้ **ตรวจสอบย้อนกลับ (traceable)** ความคืบหน้าของ order และการใช้ทรัพยากรได้

> หมายเหตุ: ประโยคในโจทย์ที่ว่า *"Order manufacturing progress shall be traceable, which limits visibility…"* ค่อนข้างกำกวม (น่าจะหมายถึง *"ปัจจุบันขาด visibility"* หรือ *"ต้องแก้ปัญหา visibility ที่จำกัด"*) ตีความได้ว่า **ปัญหาหลักคือการมองไม่เห็นสถานะของ order และการใช้ทรัพยากร** ระบบจึงต้องทำให้เห็น (visibility) และย้อนดูได้ (traceability)

---

## 2. วัตถุประสงค์ (Objective)

สร้าง prototype ที่ให้ผู้ใช้:
1. ติดตาม order ผ่านลำดับขั้นตอนหลายขั้น (multi-step sequence)
2. ติดตามการใช้ทรัพยากร (resource consumption)

---

## 3. ขอบเขตขั้นต่ำ (Minimum Scope — Must Have)

| # | ข้อกำหนดจากโจทย์ | ความหมายเชิงฟังก์ชัน |
|---|---|---|
| 1 | **Create orders and advance them through the defined steps** | สร้าง order ใหม่ได้ และสั่งให้เลื่อน (advance) ไปยัง step ถัดไปตามลำดับที่กำหนด |
| 2 | **View the orders currently in progress at each step** | มีมุมมองแบบแยกตาม step (เช่น Kanban/board) แสดง order ที่อยู่ในแต่ละ step ณ ปัจจุบัน |
| 3 | **Observe resource consumption as work progresses** | เมื่องานคืบหน้า ต้องเห็นการใช้ทรัพยากรสะสม/ต่อ step/ต่อ order |
| 4 | **Obtain an overview of the current status of all orders** | หน้า dashboard/overview สรุปสถานะ order ทั้งหมด |

---

## 4. สิ่งที่โจทย์ "เปิดให้ออกแบบเอง" (Open Design Decisions)

โจทย์ระบุว่าเรากำหนดเองได้ทั้งหมด:
- **นิยามของ steps** (มีกี่ step ชื่ออะไร ลำดับอย่างไร)
- **นิยามของ orders** (ฟิลด์อะไรบ้าง)
- **นิยามของ resources** (ประเภท หน่วย)
- **กฎ (rules) ที่ควบคุมการทำงานร่วมกัน** ระหว่าง step / order / resource
- **การออกแบบ UI**

> ⭐ **ประเด็นสำคัญ:** "The assessment is concerned primarily with your **reasoning about the process as a whole** rather than with any individual feature."
> → ผู้ประเมินสนใจ **ความคิด/เหตุผลเชิงระบบ** มากกว่าฟีเจอร์เดี่ยวๆ ดังนั้นต้องแสดง domain modeling, business rules, และการอธิบายเหตุผลของการตัดสินใจ

---

## 5. เกณฑ์การประเมิน (อนุมานจากโจทย์)

| เกณฑ์ | สิ่งที่ควรแสดง |
|---|---|
| **Process reasoning** (หลัก) | โมเดลโดเมนที่สมเหตุสมผล: step, order, resource, ความสัมพันธ์, กฎเช่น capacity, ลำดับ, การตัดสต็อก |
| **Code quality** | โครงสร้างชัดเจน แยก layer, อ่านง่าย, มี test, validation, error handling |
| **User journey quality** | UX ลื่น เข้าใจง่าย flow สร้าง → เลื่อน → ดู → สรุป |
| **Time management** | ส่งงานครบ scope ที่เหมาะสม ไม่ over-engineer |
| **Communication** | เอกสารสรุป ~1 หน้าที่ชัดเจน + อธิบายการใช้ AI ได้ |
| **Runnable** | ตั้งค่าและรันได้ง่ายตามคู่มือ |

---

## 6. สิ่งที่ต้องส่ง (Deliverables)

### 6.1 Prototype
- Source code ใน repo ที่รันในเครื่องได้ **พร้อมวิธี setup** (README) *หรือ*
- Hosted application

### 6.2 เอกสารสรุป (~1 หน้า) ต้องครอบคลุม 5 หัวข้อ

| # | หัวข้อ | เนื้อหาที่ต้องเขียน |
|---|---|---|
| 1 | **Summary of the requirements** | สรุปความต้องการของโจทย์ |
| 2 | **Requirement → Functional specifications** | อธิบายวิธีแปลง requirement เป็น functional spec (เหตุผลเบื้องหลัง) |
| 3 | **Brief description of software design** | สถาปัตยกรรม, data model, tech stack, เหตุผลที่เลือก |
| 4 | **Simplified user manual** | วิธีใช้งานแบบย่อ |
| 5 | **Summary of the software** | สรุปภาพรวมซอฟต์แวร์ ข้อจำกัด สิ่งที่จะพัฒนาต่อ |

### 6.3 สิ่งที่ต้องเตรียมเพิ่ม (จากเงื่อนไข)
- คำอธิบาย **การใช้ AI-assisted tools** (ถูกกำหนดว่าจะถูกถาม)

---

## 7. ข้อสังเกต / ความกำกวมที่ต้องตัดสินใจ (Ambiguities & Assumptions)

เนื่องจากโจทย์เปิดกว้าง ต้องบันทึกสมมติฐานให้ชัดเจนในเอกสารสรุป:

| ประเด็น | ตัวเลือก | ข้อเสนอแนะ |
|---|---|---|
| Step เป็น fixed หรือ configurable? | hardcode / seed data / แก้ไขผ่าน UI | **Seed ผ่าน config/DB** (กำหนดได้แต่ไม่ต้องทำ UI แก้ไข) |
| Order เดินย้อนกลับได้ไหม? | ได้ / ไม่ได้ | **ไม่ย้อน** ใน flow ปกติ (ลดความซับซ้อน) แต่มี `cancel`/`hold` ถ้ามีเวลา |
| ข้าม step ได้ไหม? | ได้ / ไม่ได้ | **ไม่ได้** — ต้องเรียงลำดับ (ตามโจทย์ "defined sequence") |
| "Concurrent" หมายถึง? | ไม่จำกัด / มี capacity | **แต่ละ step มี capacity** (จำนวน order พร้อมกันสูงสุด) → แสดงการคิดเชิงกระบวนการ (bottleneck) |
| ทรัพยากรถูก "ใช้" เมื่อไร? | ตอนเข้า step / ระหว่าง / ตอนจบ step | **ตัดตอนทำ step เสร็จ (หรือบันทึกตามจริง)** พร้อมเก็บ planned vs actual |
| ทรัพยากรมีจำกัดไหม? | ไม่จำกัด / มี stock | **วัตถุดิบมี stock** (ตัดสต็อก, แจ้งเตือนไม่พอ); machine/labour เป็นหน่วยเวลา |
| ผู้ใช้/สิทธิ์ | มี auth / ไม่มี | **ไม่ทำ auth** (prototype) ระบุเป็นข้อจำกัด |
| ข้อมูลจริงหรือสมมติ? | — | ใช้ **ตัวอย่างโดเมนสมมติ** (เช่น ผลิตชิ้นส่วนทางการแพทย์/โลหะ ให้สอดคล้อง Meticuly) |
| Traceability ลึกแค่ไหน? | แค่สถานะปัจจุบัน / มีประวัติ | **เก็บ event/history log** ทุกการเปลี่ยนแปลง (audit trail) |

---

## 8. การแปลง Requirement → Functional Specification (ร่าง)

### 8.1 Domain Model (แนวคิดหลัก)

```
Step (ขั้นตอน)
 ├─ id, name, sequence_no, capacity (WIP limit)
 └─ resource requirements (ต่อ 1 order)  ──► ResourceType + quantity

Order (คำสั่งผลิต)
 ├─ id, code, product/description, quantity, priority, due_date
 ├─ status: PENDING | IN_PROGRESS | COMPLETED | (ON_HOLD | CANCELLED)
 └─ current_step

ResourceType (ทรัพยากร)
 ├─ id, name, category: MATERIAL | MACHINE_TIME | LABOUR
 ├─ unit (kg, hour, ...)
 └─ stock / available (ถ้าเป็น material)

OrderStepRecord (ประวัติการทำงานของ order ใน step)
 ├─ order_id, step_id, started_at, completed_at
 └─ status

ResourceUsage (บันทึกการใช้ทรัพยากร)
 ├─ order_id, step_id, resource_id
 └─ planned_qty, actual_qty, recorded_at

AuditEvent (traceability log)
 └─ timestamp, entity, action, details
```

### 8.2 Business Rules (ร่าง)

| รหัส | กฎ |
|---|---|
| R1 | Order ต้องผ่าน step ตามลำดับที่กำหนด ห้ามข้าม |
| R2 | Order ใหม่เริ่มที่ step แรก (หรือรอคิวก่อนเข้า step แรก) |
| R3 | แต่ละ step รับ order พร้อมกันได้ไม่เกิน capacity; ถ้าเต็ม order ต้องรอ |
| R4 | การเลื่อนไป step ถัดไปได้ ต่อเมื่อ step ปัจจุบันเสร็จ และ step ถัดไปมีที่ว่าง |
| R5 | ก่อนเริ่ม/จบ step ต้องมีวัตถุดิบเพียงพอ; ถ้าไม่พอ ห้ามดำเนินการ/แจ้งเตือน |
| R6 | การใช้ทรัพยากรถูกบันทึกต่อ (order, step, resource) และตัดสต็อกวัตถุดิบ |
| R7 | Order ที่ผ่าน step สุดท้ายแล้ว → `COMPLETED` |
| R8 | ทุกการเปลี่ยนสถานะ/การใช้ทรัพยากรต้องมี audit log |
| R9 | Order ที่ COMPLETED/CANCELLED แล้วเลื่อนต่อไม่ได้ |

### 8.3 Functional Requirements (FR)

| FR | ฟังก์ชัน | map กับ scope โจทย์ |
|---|---|---|
| FR1 | สร้าง order (code, product, qty, priority, due date) พร้อม validation | Create orders |
| FR2 | เลื่อน order ไป step ถัดไป (พร้อมตรวจกฎ R1,R3–R5) | Advance orders |
| FR3 | Board view แยกคอลัมน์ตาม step แสดง order ใน step นั้น + capacity usage | View orders per step |
| FR4 | บันทึก/คำนวณการใช้ทรัพยากรเมื่อทำ step | Observe resource consumption |
| FR5 | Resource dashboard: การใช้ทรัพยากรรวม / ต่อ step / ต่อ order, stock คงเหลือ, planned vs actual | Observe resource consumption |
| FR6 | Overview dashboard: จำนวน order ตามสถานะ, ตามตาราง order ทั้งหมด, ค้นหา/กรอง | Overview of all orders |
| FR7 | Order detail: timeline ผ่านแต่ละ step + ทรัพยากรที่ใช้ (traceability) | Traceable |
| FR8 | (Optional) Hold/Cancel order, แจ้งเตือน bottleneck/stock ต่ำ, due date เลยกำหนด | เพิ่มคุณค่า |

### 8.4 Non-Functional Requirements
- **รันง่าย:** setup ไม่กี่คำสั่ง (หรือ Docker / hosted)
- **ความถูกต้องของข้อมูล:** transaction เมื่อเลื่อน step + ตัดทรัพยากร (atomic)
- **Usability:** UI เข้าใจได้ทันที, feedback ชัดเจนเมื่อกระทำไม่ได้ (เช่น step เต็ม)
- **Maintainability:** แยก layer (API / service / persistence), กฎธุรกิจอยู่ใน domain/service
- **Testability:** unit test สำหรับกฎธุรกิจหลัก

---

## 9. ข้อเสนอสถาปัตยกรรมเบื้องต้น (Draft Design)

> ยังไม่ตัดสินใจขั้นสุดท้าย — เป็นแนวทางให้เลือก

| ส่วน | ตัวเลือกที่เหมาะกับ prototype 1 สัปดาห์ |
|---|---|
| Frontend | React + Vite (TypeScript) หรือ Next.js |
| Backend | Node.js (Express/Fastify/NestJS) หรือ Python (FastAPI) |
| Database | SQLite (รันง่าย ไม่ต้องติดตั้ง) / PostgreSQL ผ่าน Docker |
| ทางเลือกประหยัดเวลา | Next.js full-stack + Prisma + SQLite ในโปรเจกต์เดียว |
| Deploy (optional) | Vercel / Render / Docker Compose |
| Test | Vitest/Jest หรือ pytest เฉพาะ business rules |

### Layering
```
UI (Board / Dashboard / Order detail / Resource view)
        │  REST/JSON
API layer (validation, routing)
        │
Service / Domain layer  ← business rules (R1–R9)
        │
Repository / DB (transactions)
```

### ตัวอย่างโดเมนสมมติ (Seed Data)
- **Steps:** Design Review → Cutting/Machining → Surface Finishing → Quality Inspection → Packaging
- **Resources:** Titanium powder (kg), CNC machine time (hr), Technician labour (hr), Packaging material (unit)
- **Orders:** ชุด order ตัวอย่างอยู่ใน step ต่างๆ เพื่อให้ demo เห็นภาพทันที

---

## 10. User Journey (ร่าง)

1. **เปิดระบบ** → เห็น Overview: จำนวน order ต่อสถานะ, สรุปการใช้ทรัพยากร, ข้อควรระวัง (step เต็ม/stock ต่ำ)
2. **สร้าง order** → กรอกฟอร์ม → order เข้า step แรก
3. **ดู Board** → เห็น order แต่ละ step, capacity ของ step
4. **เลื่อน order** → กดปุ่ม "Advance" → ระบบตรวจกฎ → ตัดทรัพยากร → ย้าย step (หรือแสดงเหตุผลที่ทำไม่ได้)
5. **ดู Resources** → การใช้ทรัพยากรรวม/ตาม step/ตาม order
6. **ดู Order detail** → timeline + audit log + ทรัพยากรที่ใช้

---

## 11. แผนงานโดยประมาณ (Time Plan — 1 สัปดาห์)

| ช่วง | งาน |
|---|---|
| วัน 1 | วิเคราะห์โจทย์, ตัดสินใจ domain model/rules, เลือก stack, ตั้งโปรเจกต์ |
| วัน 2–3 | Backend: models, business rules, API, seed data, unit tests |
| วัน 3–5 | Frontend: Board, Overview, Resource view, Order detail, Create form |
| วัน 6 | Polish UX, edge cases, error messages, README + setup |
| วัน 7 | เขียนเอกสารสรุป ~1 หน้า, เตรียมอธิบายการใช้ AI, ทดสอบ clean install, (deploy) |

---

## 12. ความเสี่ยงและข้อควรระวัง

| ความเสี่ยง | แนวทางลด |
|---|---|
| Over-engineering | ทำ must-have ให้ครบและสมบูรณ์ก่อน แล้วค่อยเพิ่ม optional |
| กฎซับซ้อนเกินจนอธิบายไม่ได้ | จำกัดกฎให้น้อยแต่มีเหตุผลชัด และเขียนอธิบาย |
| Setup รันยาก | ใช้ SQLite + seed อัตโนมัติ + README ชัดเจน |
| เอกสารยาวเกิน 1 หน้า | เขียนกระชับ ใช้ตาราง/bullet |
| ตอบเรื่อง AI ไม่ได้ | จดบันทึกว่าใช้ AI ช่วยส่วนไหน และตรวจทานอย่างไร |

---

## 13. Checklist ก่อนส่งงาน

- [ ] สร้าง order ได้ + validation
- [ ] เลื่อน order ตามลำดับ step พร้อมตรวจ capacity/ทรัพยากร
- [ ] Board แสดง order ต่อ step
- [ ] เห็นการใช้ทรัพยากรขณะงานคืบหน้า
- [ ] Overview ของ order ทั้งหมด
- [ ] Traceability (history/timeline)
- [ ] Seed data สำหรับ demo
- [ ] Unit tests ของ business rules
- [ ] README: setup + run + test
- [ ] เอกสารสรุป ~1 หน้า ครบ 5 หัวข้อ
- [ ] เตรียมคำอธิบายการใช้ AI
- [ ] ทดสอบ clean install แล้วรันได้จริง
- [ ] ไม่เผยแพร่เอกสารโจทย์ต่อสาธารณะ (confidential)
