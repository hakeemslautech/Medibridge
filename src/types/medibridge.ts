export enum UserRole {
  PATIENT = 'patient',
  FAMILY = 'family',
  HOSPITAL = 'hospital',
  SPONSOR = 'sponsor',
}

export enum NavSection {
  DASHBOARD = 'dashboard',
  PAY_BILL = 'pay_bill',
  FAMILY_PAY = 'family_pay',
  ASSISTANCE = 'assistance',
  HOSPITAL_BILLS = 'hospital_bills',
  HOSPITAL_TRANSACTIONS = 'hospital_transactions',
  HOSPITAL_INSTALMENTS = 'hospital_instalments',
  SPONSOR_QUEUE = 'sponsor_queue',
  SAFETY_TRUST = 'safety_trust',
}

export enum PaymentMethod {
  CARD = 'Card (Simulated)',
  BANK_TRANSFER = 'Bank Transfer (Simulated)',
  USSD = 'USSD (Simulated)',
  SPONSOR_DISBURSEMENT = 'Sponsor Disbursement (Simulated)',
}

export enum AssistanceStatus {
  PENDING = 'Pending Review',
  APPROVED = 'Approved (Awaiting Disbursement)',
  DISBURSED = 'Disbursed',
  REJECTED = 'Rejected',
}

export enum InstalmentStatus {
  PENDING = 'Pending Hospital Review',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export interface BillLineItem {
  id: string;
  label: string;
  category: string;
  amount: number;
}

export interface PatientRecord {
  id: string;
  fullName: string;
  age: number;
  gender: string;
  city: string;
  phone: string;
  emergencyContact: string;
  hospitalName: string;
  isDemoPrimary?: boolean;
}

export interface HospitalBill {
  id: string;
  invoiceRef: string;
  patientId: string;
  patientName: string;
  hospitalName: string;
  title: string;
  createdAt: string;
  lineItems: BillLineItem[];
  totalAmount: number;
  amountPaid: number;
  outstandingBalance: number;
  emergencyCareNote: string;
}

export interface PaymentTransaction {
  id: string;
  transactionRef: string;
  invoiceRef: string;
  billId: string;
  patientId: string;
  patientName: string;
  hospitalName: string;
  payerName: string;
  payerRole: 'Patient' | 'Family Member' | 'Financial Sponsor';
  method: PaymentMethod;
  amount: number;
  remainingBalanceAfter: number;
  timestamp: string;
  status: 'Completed (Simulated)';
  note?: string;
}

export interface AssistanceRequest {
  id: string;
  requestRef: string;
  patientId: string;
  patientName: string;
  invoiceRef: string;
  billId: string;
  hospitalName: string;
  requestedAmount: number;
  approvedAmount?: number;
  category: string;
  reason: string;
  submittedAt: string;
  status: AssistanceStatus;
  decisionNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  disbursedAt?: string;
  disbursementTxRef?: string;
}

export interface InstalmentPlanRequest {
  id: string;
  planRef: string;
  patientId: string;
  patientName: string;
  invoiceRef: string;
  billId: string;
  totalBalanceAtRequest: number;
  numberOfInstalments: number;
  amountPerInstalment: number;
  frequency: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  reason: string;
  submittedAt: string;
  status: InstalmentStatus;
  hospitalNote?: string;
  reviewedAt?: string;
}

export interface AppState {
  patients: PatientRecord[];
  bills: HospitalBill[];
  transactions: PaymentTransaction[];
  assistanceRequests: AssistanceRequest[];
  instalmentRequests: InstalmentPlanRequest[];
}

export interface GuidedStep {
  id: number;
  title: string;
  shortLabel: string;
  role: UserRole;
  section: NavSection;
  problemOrContext: string;
  actionGuide: string;
  keyTakeaway: string;
}
