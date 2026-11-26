# MediBridge — Smart Healthcare Payment & Assistance Platform

**Tagline:** *Healthcare should not wait for payment.*  
**Context:** Student Concept Prototype for the **Interswitch Discovery Series, LAUTECH**.

MediBridge is a healthcare payment coordination and financial assistance web application prototype connecting four core stakeholders on a shared ledger:
- **Patient** (*Amina Bello*): Reviews transparent itemised hospital bills (`MB-2026-001`, ₦185,000), pays directly via simulated channels, generates shareable family payment references, requests financial assistance, and proposes instalment plans.
- **Family Member** (*Tunde Bello*): Enters a patient’s invoice reference (`MB-2026-001`), verifies the hospital summary, and contributes remotely (e.g., ₦50,000), immediately reducing the outstanding balance to ₦135,000.
- **Financial Sponsor** (*CareBridge Health Fund*): Reviews assistance requests, records approval/rejection notes, and issues explicit **simulated disbursements** (approving a request never marks a bill paid until disbursement is recorded).
- **Hospital Staff** (*Unity Medical Centre*): Views registered demo patients, issues new itemised hospital invoices, tracks verified transaction references, prints receipts, and approves/declines instalment arrangements.

---

## Running Locally

### Prerequisites
- Node.js 18+ and npm

### Steps
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
3. Build for production:
   ```bash
   npm run build
   ```

---

## Presentation & Demo Guide

1. Click **Start Guided Demo** in the top navigation bar to walk evaluators through the 7-step story (Problem -> Patient Bill -> Remote Family Payment -> Printable Receipt -> Assistance Request -> Sponsor Review & Disbursement -> Hospital Desk).
2. Before restarting a presentation, click **Reset Demo Data** in the top bar to restore `MB-2026-001` back to ₦185,000 and reset `localStorage` to the clean initial scenario.

---

## Safety, Privacy & Prototype Boundaries

- All patient records, invoices, and transactions are fictional demonstration data persisted locally in `localStorage`.
- Payments are simulated for demonstration only; no real bank-card details are collected and no live money moves.
- A production Interswitch payment integration would require authorised sandbox credentials and formal technical approval.
- MediBridge is a payment coordination tool, not a clinical or diagnostic system. Emergency care is never conditional on upfront payment.
