import {
  AppState,
  AssistanceStatus,
  GuidedStep,
  InstalmentStatus,
  NavSection,
  PaymentMethod,
  UserRole,
} from '../types/medibridge';

export const ROLE_METADATA: Record<
  UserRole,
  {
    label: string;
    actorName: string;
    actorSubtitle: string;
    defaultSection: NavSection;
  }
> = {
  [UserRole.PATIENT]: {
    label: 'Patient',
    actorName: 'Amina Bello',
    actorSubtitle: 'Demo Patient · Unity Medical Centre',
    defaultSection: NavSection.DASHBOARD,
  },
  [UserRole.FAMILY]: {
    label: 'Family Member',
    actorName: 'Tunde Bello',
    actorSubtitle: 'Remote Family Payer · Lagos',
    defaultSection: NavSection.FAMILY_PAY,
  },
  [UserRole.HOSPITAL]: {
    label: 'Hospital Staff',
    actorName: 'Unity Medical Centre',
    actorSubtitle: 'Billing & Revenue Desk',
    defaultSection: NavSection.DASHBOARD,
  },
  [UserRole.SPONSOR]: {
    label: 'Financial Sponsor',
    actorName: 'CareBridge Health Fund',
    actorSubtitle: 'Verified Assistance Partner',
    defaultSection: NavSection.SPONSOR_QUEUE,
  },
};

export function createInitialDemoState(): AppState {
  return {
    patients: [
      {
        id: 'pat-amina',
        fullName: 'Amina Bello',
        age: 34,
        gender: 'Female',
        city: 'Ogbomoso, Oyo State',
        phone: '+234 803 000 1122 (Demo)',
        emergencyContact: 'Tunde Bello (Brother)',
        hospitalName: 'Unity Medical Centre',
        isDemoPrimary: true,
      },
      {
        id: 'pat-chinedu',
        fullName: 'Chinedu Okafor',
        age: 42,
        gender: 'Male',
        city: 'Ibadan, Oyo State',
        phone: '+234 805 000 3344 (Demo)',
        emergencyContact: 'Ngozi Okafor (Spouse)',
        hospitalName: 'Unity Medical Centre',
      },
      {
        id: 'pat-zainab',
        fullName: 'Zainab Musa',
        age: 28,
        gender: 'Female',
        city: 'Osogbo, Osun State',
        phone: '+234 809 000 5566 (Demo)',
        emergencyContact: 'Ibrahim Musa (Father)',
        hospitalName: 'Unity Medical Centre',
      },
    ],
    bills: [
      {
        id: 'bill-001',
        invoiceRef: 'MB-2026-001',
        patientId: 'pat-amina',
        patientName: 'Amina Bello',
        hospitalName: 'Unity Medical Centre',
        title: 'Acute Care & Minor Surgical Procedure',
        createdAt: '2026-11-24T09:15:00.000Z',
        lineItems: [
          {
            id: 'li-1',
            label: 'Consultation',
            category: 'Clinical Consultation',
            amount: 15000,
          },
          {
            id: 'li-2',
            label: 'Laboratory investigations',
            category: 'Diagnostics',
            amount: 35000,
          },
          {
            id: 'li-3',
            label: 'Medication',
            category: 'Pharmacy',
            amount: 25000,
          },
          {
            id: 'li-4',
            label: 'Medical procedure',
            category: 'Theatre & Care',
            amount: 110000,
          },
        ],
        totalAmount: 185000,
        amountPaid: 0,
        outstandingBalance: 185000,
        emergencyCareNote:
          'Patient received immediate clinical stabilization. Payment coordination proceeds without delaying care.',
      },
      {
        id: 'bill-002',
        invoiceRef: 'MB-2026-002',
        patientId: 'pat-chinedu',
        patientName: 'Chinedu Okafor',
        hospitalName: 'Unity Medical Centre',
        title: 'Orthopaedic Fracture Care & Imaging',
        createdAt: '2026-11-21T14:30:00.000Z',
        lineItems: [
          {
            id: 'li-201',
            label: 'Specialist consultation',
            category: 'Clinical Consultation',
            amount: 12000,
          },
          {
            id: 'li-202',
            label: 'Digital X-Ray & diagnostics',
            category: 'Diagnostics',
            amount: 28000,
          },
          {
            id: 'li-203',
            label: 'Analgesics & casting supplies',
            category: 'Pharmacy',
            amount: 52000,
          },
        ],
        totalAmount: 92000,
        amountPaid: 40000,
        outstandingBalance: 52000,
        emergencyCareNote:
          'Stabilization completed on arrival. Remaining balance under instalment & sponsor review.',
      },
      {
        id: 'bill-003',
        invoiceRef: 'MB-2026-003',
        patientId: 'pat-zainab',
        patientName: 'Zainab Musa',
        hospitalName: 'Unity Medical Centre',
        title: 'Maternity Ward & Postnatal Observation',
        createdAt: '2026-11-18T11:00:00.000Z',
        lineItems: [
          {
            id: 'li-301',
            label: 'Antenatal & delivery care',
            category: 'Theatre & Care',
            amount: 95000,
          },
          {
            id: 'li-302',
            label: 'Laboratory screening',
            category: 'Diagnostics',
            amount: 20000,
          },
          {
            id: 'li-303',
            label: 'Postnatal medication',
            category: 'Pharmacy',
            amount: 25000,
          },
        ],
        totalAmount: 140000,
        amountPaid: 140000,
        outstandingBalance: 0,
        emergencyCareNote: 'Settled through coordinated family and sponsor support.',
      },
    ],
    transactions: [
      {
        id: 'tx-seed-1',
        transactionRef: 'MB-TXN-419082',
        invoiceRef: 'MB-2026-002',
        billId: 'bill-002',
        patientId: 'pat-chinedu',
        patientName: 'Chinedu Okafor',
        hospitalName: 'Unity Medical Centre',
        payerName: 'Ngozi Okafor',
        payerRole: 'Family Member',
        method: PaymentMethod.BANK_TRANSFER,
        amount: 40000,
        remainingBalanceAfter: 52000,
        timestamp: '2026-11-22T10:20:00.000Z',
        status: 'Completed (Simulated)',
        note: 'Initial family contribution towards diagnostics & casting.',
      },
      {
        id: 'tx-seed-2',
        transactionRef: 'MB-TXN-308114',
        invoiceRef: 'MB-2026-003',
        billId: 'bill-003',
        patientId: 'pat-zainab',
        patientName: 'Zainab Musa',
        hospitalName: 'Unity Medical Centre',
        payerName: 'Ibrahim Musa',
        payerRole: 'Family Member',
        method: PaymentMethod.USSD,
        amount: 90000,
        remainingBalanceAfter: 50000,
        timestamp: '2026-11-19T16:45:00.000Z',
        status: 'Completed (Simulated)',
        note: 'Family USSD settlement.',
      },
      {
        id: 'tx-seed-3',
        transactionRef: 'MB-TXN-308995',
        invoiceRef: 'MB-2026-003',
        billId: 'bill-003',
        patientId: 'pat-zainab',
        patientName: 'Zainab Musa',
        hospitalName: 'Unity Medical Centre',
        payerName: 'CareBridge Health Fund',
        payerRole: 'Financial Sponsor',
        method: PaymentMethod.SPONSOR_DISBURSEMENT,
        amount: 50000,
        remainingBalanceAfter: 0,
        timestamp: '2026-11-20T09:10:00.000Z',
        status: 'Completed (Simulated)',
        note: 'Maternal care support disbursement.',
      },
    ],
    assistanceRequests: [
      {
        id: 'ast-001',
        requestRef: 'MB-AST-2026-01',
        patientId: 'pat-amina',
        patientName: 'Amina Bello',
        invoiceRef: 'MB-2026-001',
        billId: 'bill-001',
        hospitalName: 'Unity Medical Centre',
        requestedAmount: 60000,
        category: 'Emergency Procedure Co-Pay',
        reason:
          'Requesting partial assistance towards surgical procedure and recovery medication while family coordinates remote support.',
        submittedAt: '2026-11-25T08:40:00.000Z',
        status: AssistanceStatus.PENDING,
      },
      {
        id: 'ast-002',
        requestRef: 'MB-AST-2026-02',
        patientId: 'pat-chinedu',
        patientName: 'Chinedu Okafor',
        invoiceRef: 'MB-2026-002',
        billId: 'bill-002',
        hospitalName: 'Unity Medical Centre',
        requestedAmount: 30000,
        approvedAmount: 30000,
        category: 'Diagnostics & Recovery Support',
        reason:
          'Temporary loss of daily wages during recovery; seeking support for remaining casting and medication balance.',
        submittedAt: '2026-11-23T12:15:00.000Z',
        status: AssistanceStatus.APPROVED,
        decisionNote:
          'Verified with Unity Medical Centre billing desk. Approved for ₦30,000 disbursement.',
        reviewedBy: 'CareBridge Health Fund',
        reviewedAt: '2026-11-24T15:05:00.000Z',
      },
    ],
    instalmentRequests: [
      {
        id: 'ins-001',
        planRef: 'MB-PLN-2026-01',
        patientId: 'pat-chinedu',
        patientName: 'Chinedu Okafor',
        invoiceRef: 'MB-2026-002',
        billId: 'bill-002',
        totalBalanceAtRequest: 52000,
        numberOfInstalments: 2,
        amountPerInstalment: 26000,
        frequency: 'Monthly',
        reason:
          'Requesting two monthly instalments of ₦26,000 aligned with salary cycle after recovery.',
        submittedAt: '2026-11-24T11:30:00.000Z',
        status: InstalmentStatus.PENDING,
      },
    ],
  };
}

export const GUIDED_DEMO_STEPS: GuidedStep[] = [
  {
    id: 1,
    title: 'The Problem MediBridge Addresses',
    shortLabel: 'Problem & Vision',
    role: UserRole.PATIENT,
    section: NavSection.SAFETY_TRUST,
    problemOrContext:
      'Across many clinics, urgent medical care is slowed down by fragmented upfront cash payments, opaque hospital bills, and difficulty coordinating help from distant relatives or sponsors.',
    actionGuide:
      'Review MediBridge’s core commitment: Healthcare should not wait for payment. MediBridge coordinates transparent billing, remote family contributions, and verified sponsorship without making emergency treatment conditional on upfront cash.',
    keyTakeaway:
      'MediBridge is a payment coordination layer—not a clinical diagnosis tool—built to connect patients, families, hospitals, and sponsors in real time.',
  },
  {
    id: 2,
    title: 'Patient Dashboard & Hospital Bill',
    shortLabel: 'Patient Bill',
    role: UserRole.PATIENT,
    section: NavSection.DASHBOARD,
    problemOrContext:
      'Patient Amina Bello has received urgent care at Unity Medical Centre with an itemised hospital bill (Invoice MB-2026-001) totalling ₦185,000.',
    actionGuide:
      'Inspect the transparent 4-line bill breakdown (Consultation ₦15,000 · Lab ₦35,000 · Medication ₦25,000 · Procedure ₦110,000). Copy or share reference MB-2026-001 so her brother can contribute remotely.',
    keyTakeaway:
      'Clear itemisation builds trust between patients, distant family payers, and hospital billing desks.',
  },
  {
    id: 3,
    title: 'Remote Family Payment (Tunde Bello)',
    shortLabel: 'Family Payment',
    role: UserRole.FAMILY,
    section: NavSection.FAMILY_PAY,
    problemOrContext:
      'Amina’s brother, Tunde Bello, is in another city and wants to pay ₦50,000 directly towards her hospital bill without handing cash to intermediaries.',
    actionGuide:
      'Enter reference MB-2026-001, verify Amina’s hospital summary, select the ₦50,000 contribution preset (or type 50000), pick a simulated method (Bank Transfer / Card / USSD), and confirm the payment.',
    keyTakeaway:
      'Remote family members see verified hospital charges and contribute any amount directly to the patient’s invoice.',
  },
  {
    id: 4,
    title: 'Payment Confirmation & Digital Receipt',
    shortLabel: 'Receipt & Balance',
    role: UserRole.PATIENT,
    section: NavSection.DASHBOARD,
    problemOrContext:
      'Every payment must immediately reconcile across the patient, family, and hospital dashboards with an auditable receipt.',
    actionGuide:
      'Observe how Amina’s outstanding balance updates immediately (₦185,000 → ₦135,000 after Tunde’s ₦50,000 payment). Click "View Receipt" on any payment row to open the printable digital receipt.',
    keyTakeaway:
      'Zero manual reconciliation: a single shared ledger keeps all four stakeholders in sync.',
  },
  {
    id: 5,
    title: 'Requesting Financial Assistance',
    shortLabel: 'Assistance Request',
    role: UserRole.PATIENT,
    section: NavSection.ASSISTANCE,
    problemOrContext:
      'Even after family support, patients often face a remaining gap and need structured financial aid or an instalment arrangement.',
    actionGuide:
      'View Amina’s pending assistance request (MB-AST-2026-01 for ₦60,000) or submit a new support request or instalment proposal directly from this screen.',
    keyTakeaway:
      'Patients can combine direct payments, family contributions, verified sponsorship, and hospital instalment plans on one bill.',
  },
  {
    id: 6,
    title: 'Financial Sponsor Review & Disbursement',
    shortLabel: 'Sponsor Review',
    role: UserRole.SPONSOR,
    section: NavSection.SPONSOR_QUEUE,
    problemOrContext:
      'Donors and NGOs need assurance that approvals do not falsely mark bills paid before funds actually move.',
    actionGuide:
      'Review MB-AST-2026-01 (Amina Bello · ₦60,000). Click Approve with a decision note—notice the bill balance stays unchanged—then click "Record Simulated Disbursement" to settle funds directly into the hospital invoice.',
    keyTakeaway:
      'Strict two-step governance: Approval commits support; only Disbursement reduces the hospital balance.',
  },
  {
    id: 7,
    title: 'Hospital Monitoring & Instalment Plans',
    shortLabel: 'Hospital Desk',
    role: UserRole.HOSPITAL,
    section: NavSection.DASHBOARD,
    problemOrContext:
      'Hospital finance teams need real-time visibility into collected revenue, transaction references, new invoices, and patient instalment requests.',
    actionGuide:
      'Explore Unity Medical Centre’s ledger, inspect all verified transaction references, create a new patient bill, or approve/reject Chinedu Okafor’s pending instalment plan.',
    keyTakeaway:
      'Hospitals get faster, traceable collections without turning away patients in emergencies.',
  },
];
