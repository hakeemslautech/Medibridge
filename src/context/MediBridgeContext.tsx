import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createInitialDemoState,
  GUIDED_DEMO_STEPS,
  ROLE_METADATA,
} from '../data/demoData';
import {
  AppState,
  AssistanceRequest,
  AssistanceStatus,
  BillLineItem,
  HospitalBill,
  InstalmentPlanRequest,
  InstalmentStatus,
  NavSection,
  PaymentMethod,
  PaymentTransaction,
  UserRole,
} from '../types/medibridge';
import { formatNaira, generateReference } from '../utils/formatters';

const STORAGE_KEY = 'medibridge_prototype_state_v1';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ProcessPaymentInput {
  billId: string;
  amount: number;
  method: PaymentMethod;
  payerName: string;
  payerRole: 'Patient' | 'Family Member' | 'Financial Sponsor';
  note?: string;
}

interface SubmitAssistanceInput {
  billId: string;
  requestedAmount: number;
  category: string;
  reason: string;
}

interface SubmitInstalmentInput {
  billId: string;
  numberOfInstalments: number;
  frequency: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  reason: string;
}

interface CreateBillInput {
  patientId: string;
  title: string;
  lineItems: Omit<BillLineItem, 'id'>[];
  emergencyCareNote?: string;
}

interface ActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface MediBridgeContextValue {
  state: AppState;
  activeRole: UserRole;
  activeSection: NavSection;
  prefilledFamilyRef: string;
  guidedDemoOpen: boolean;
  guidedStepIndex: number;
  activeReceipt: PaymentTransaction | null;
  toast: ToastMessage | null;
  setRole: (role: UserRole, targetSection?: NavSection) => void;
  setActiveSection: (section: NavSection) => void;
  setPrefilledFamilyRef: (ref: string) => void;
  openGuidedDemo: (stepIndex?: number) => void;
  closeGuidedDemo: () => void;
  goToGuidedStep: (stepIndex: number) => void;
  setActiveReceipt: (tx: PaymentTransaction | null) => void;
  showToast: (type: ToastMessage['type'], text: string) => void;
  clearToast: () => void;
  resetDemoData: () => void;
  processSimulatedPayment: (
    input: ProcessPaymentInput
  ) => ActionResult<PaymentTransaction>;
  submitAssistanceRequest: (
    input: SubmitAssistanceInput
  ) => ActionResult<AssistanceRequest>;
  reviewAssistanceRequest: (
    requestId: string,
    decision: 'approve' | 'reject',
    decisionNote: string,
    approvedAmount?: number
  ) => ActionResult;
  disburseAssistance: (
    requestId: string
  ) => ActionResult<PaymentTransaction>;
  submitInstalmentRequest: (
    input: SubmitInstalmentInput
  ) => ActionResult<InstalmentPlanRequest>;
  reviewInstalmentRequest: (
    planId: string,
    decision: 'approve' | 'reject',
    hospitalNote: string
  ) => ActionResult;
  createHospitalBill: (input: CreateBillInput) => ActionResult<HospitalBill>;
}

const MediBridgeContext = createContext<MediBridgeContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialDemoState();
    }
    const parsed = JSON.parse(raw) as AppState;
    if (
      !parsed ||
      !Array.isArray(parsed.patients) ||
      !Array.isArray(parsed.bills) ||
      !Array.isArray(parsed.transactions) ||
      !Array.isArray(parsed.assistanceRequests) ||
      !Array.isArray(parsed.instalmentRequests)
    ) {
      return createInitialDemoState();
    }
    return parsed;
  } catch {
    return createInitialDemoState();
  }
}

export function MediBridgeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeRole, setActiveRole] = useState<UserRole>(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'family') return UserRole.FAMILY;
    if (roleParam === 'hospital') return UserRole.HOSPITAL;
    if (roleParam === 'sponsor') return UserRole.SPONSOR;
    return UserRole.PATIENT;
  });
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('role') === 'family') return NavSection.FAMILY_PAY;
    return NavSection.DASHBOARD;
  });
  const [prefilledFamilyRef, setPrefilledFamilyRef] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('ref')?.trim().toUpperCase() || '';
  });

  const [guidedDemoOpen, setGuidedDemoOpen] = useState<boolean>(false);
  const [guidedStepIndex, setGuidedStepIndex] = useState<number>(0);
  const [activeReceipt, setActiveReceipt] = useState<PaymentTransaction | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type: ToastMessage['type'], text: string) => {
    setToast({ id: String(Date.now()), type, text });
  };

  const clearToast = () => setToast(null);

  const setRole = (role: UserRole, targetSection?: NavSection) => {
    setActiveRole(role);
    setActiveSection(targetSection ?? ROLE_METADATA[role].defaultSection);
  };

  const goToGuidedStep = (stepIndex: number) => {
    const bounded = Math.max(0, Math.min(GUIDED_DEMO_STEPS.length - 1, stepIndex));
    const step = GUIDED_DEMO_STEPS[bounded];
    setGuidedStepIndex(bounded);
    setActiveRole(step.role);
    setActiveSection(step.section);
    if (step.role === UserRole.FAMILY) {
      setPrefilledFamilyRef('MB-2026-001');
    }
  };

  const openGuidedDemo = (stepIndex = 0) => {
    setGuidedDemoOpen(true);
    goToGuidedStep(stepIndex);
  };

  const closeGuidedDemo = () => {
    setGuidedDemoOpen(false);
  };

  const resetDemoData = () => {
    const fresh = createInitialDemoState();
    setState(fresh);
    setActiveReceipt(null);
    setPrefilledFamilyRef('');
    setGuidedDemoOpen(false);
    setGuidedStepIndex(0);
    setActiveRole(UserRole.PATIENT);
    setActiveSection(NavSection.DASHBOARD);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    showToast('info', 'Demo data restored to original LAUTECH presentation scenario.');
  };

  const processSimulatedPayment = (
    input: ProcessPaymentInput
  ): ActionResult<PaymentTransaction> => {
    const bill = state.bills.find((b) => b.id === input.billId);
    if (!bill) {
      return { ok: false, error: 'Selected hospital invoice could not be found.' };
    }
    const cleanAmount = Math.round(Number(input.amount));
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      return { ok: false, error: 'Enter a valid payment amount greater than ₦0.' };
    }
    if (cleanAmount > bill.outstandingBalance) {
      return {
        ok: false,
        error: `Amount exceeds the current outstanding balance of ${formatNaira(
          bill.outstandingBalance
        )}.`,
      };
    }
    if (!input.payerName.trim()) {
      return { ok: false, error: 'Please provide the payer name for the receipt.' };
    }

    const newAmountPaid = bill.amountPaid + cleanAmount;
    const newOutstanding = Math.max(0, bill.totalAmount - newAmountPaid);
    const nowIso = new Date().toISOString();

    const newTx: PaymentTransaction = {
      id: `tx-${Date.now()}`,
      transactionRef: generateReference('MB-TXN'),
      invoiceRef: bill.invoiceRef,
      billId: bill.id,
      patientId: bill.patientId,
      patientName: bill.patientName,
      hospitalName: bill.hospitalName,
      payerName: input.payerName.trim(),
      payerRole: input.payerRole,
      method: input.method,
      amount: cleanAmount,
      remainingBalanceAfter: newOutstanding,
      timestamp: nowIso,
      status: 'Completed (Simulated)',
      note: input.note?.trim() || undefined,
    };

    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) =>
        b.id === bill.id
          ? {
              ...b,
              amountPaid: newAmountPaid,
              outstandingBalance: newOutstanding,
            }
          : b
      ),
      transactions: [newTx, ...prev.transactions],
    }));

    showToast(
      'success',
      `Simulated payment of ${formatNaira(cleanAmount)} confirmed (${newTx.transactionRef}).`
    );
    return { ok: true, data: newTx };
  };

  const submitAssistanceRequest = (
    input: SubmitAssistanceInput
  ): ActionResult<AssistanceRequest> => {
    const bill = state.bills.find((b) => b.id === input.billId);
    if (!bill) {
      return { ok: false, error: 'Hospital invoice not found.' };
    }
    if (bill.outstandingBalance <= 0) {
      return { ok: false, error: 'This invoice is already fully paid.' };
    }
    const cleanAmount = Math.round(Number(input.requestedAmount));
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      return { ok: false, error: 'Requested assistance amount must be greater than ₦0.' };
    }
    if (cleanAmount > bill.outstandingBalance) {
      return {
        ok: false,
        error: `Requested amount cannot exceed remaining balance (${formatNaira(
          bill.outstandingBalance
        )}).`,
      };
    }
    if (input.reason.trim().length < 10) {
      return {
        ok: false,
        error: 'Please enter a brief explanation (at least 10 characters) for sponsor review.',
      };
    }

    const nextSeq = String(state.assistanceRequests.length + 1).padStart(2, '0');
    const newReq: AssistanceRequest = {
      id: `ast-${Date.now()}`,
      requestRef: `MB-AST-2026-${nextSeq}`,
      patientId: bill.patientId,
      patientName: bill.patientName,
      invoiceRef: bill.invoiceRef,
      billId: bill.id,
      hospitalName: bill.hospitalName,
      requestedAmount: cleanAmount,
      category: input.category || 'Medical Care Support',
      reason: input.reason.trim(),
      submittedAt: new Date().toISOString(),
      status: AssistanceStatus.PENDING,
    };

    setState((prev) => ({
      ...prev,
      assistanceRequests: [newReq, ...prev.assistanceRequests],
    }));

    showToast(
      'success',
      `Financial assistance request ${newReq.requestRef} submitted for sponsor review.`
    );
    return { ok: true, data: newReq };
  };

  const reviewAssistanceRequest = (
    requestId: string,
    decision: 'approve' | 'reject',
    decisionNote: string,
    approvedAmount?: number
  ): ActionResult => {
    const req = state.assistanceRequests.find((r) => r.id === requestId);
    if (!req) {
      return { ok: false, error: 'Assistance request not found.' };
    }
    if (req.status !== AssistanceStatus.PENDING) {
      return { ok: false, error: 'Only pending requests can be reviewed.' };
    }
    if (!decisionNote.trim()) {
      return { ok: false, error: 'Please include a short sponsor decision note.' };
    }

    const bill = state.bills.find((b) => b.id === req.billId);
    const maxAllowed = bill ? bill.outstandingBalance : req.requestedAmount;
    const finalApproved =
      decision === 'approve'
        ? Math.min(Math.round(approvedAmount ?? req.requestedAmount), maxAllowed)
        : undefined;

    if (decision === 'approve' && (!finalApproved || finalApproved <= 0)) {
      return {
        ok: false,
        error: 'Approved amount must be greater than ₦0 and within outstanding balance.',
      };
    }

    setState((prev) => ({
      ...prev,
      assistanceRequests: prev.assistanceRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status:
                decision === 'approve'
                  ? AssistanceStatus.APPROVED
                  : AssistanceStatus.REJECTED,
              approvedAmount: finalApproved,
              decisionNote: decisionNote.trim(),
              reviewedBy: ROLE_METADATA[UserRole.SPONSOR].actorName,
              reviewedAt: new Date().toISOString(),
            }
          : r
      ),
    }));

    showToast(
      decision === 'approve' ? 'success' : 'info',
      decision === 'approve'
        ? `Request ${req.requestRef} approved. Record simulated disbursement when ready to settle bill.`
        : `Request ${req.requestRef} marked as rejected.`
    );
    return { ok: true };
  };

  const disburseAssistance = (
    requestId: string
  ): ActionResult<PaymentTransaction> => {
    const req = state.assistanceRequests.find((r) => r.id === requestId);
    if (!req) {
      return { ok: false, error: 'Assistance request not found.' };
    }
    if (req.status !== AssistanceStatus.APPROVED) {
      return {
        ok: false,
        error: 'Only approved requests awaiting disbursement can be disbursed.',
      };
    }
    const bill = state.bills.find((b) => b.id === req.billId);
    if (!bill) {
      return { ok: false, error: 'Associated hospital invoice not found.' };
    }
    if (bill.outstandingBalance <= 0) {
      return { ok: false, error: 'This hospital invoice already has a ₦0 balance.' };
    }

    const disburseAmount = Math.min(
      req.approvedAmount ?? req.requestedAmount,
      bill.outstandingBalance
    );
    const newAmountPaid = bill.amountPaid + disburseAmount;
    const newOutstanding = Math.max(0, bill.totalAmount - newAmountPaid);
    const nowIso = new Date().toISOString();

    const tx: PaymentTransaction = {
      id: `tx-${Date.now()}`,
      transactionRef: generateReference('MB-TXN'),
      invoiceRef: bill.invoiceRef,
      billId: bill.id,
      patientId: bill.patientId,
      patientName: bill.patientName,
      hospitalName: bill.hospitalName,
      payerName: ROLE_METADATA[UserRole.SPONSOR].actorName,
      payerRole: 'Financial Sponsor',
      method: PaymentMethod.SPONSOR_DISBURSEMENT,
      amount: disburseAmount,
      remainingBalanceAfter: newOutstanding,
      timestamp: nowIso,
      status: 'Completed (Simulated)',
      note: `Disbursement for ${req.requestRef}: ${req.decisionNote || 'Verified assistance'}`,
    };

    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) =>
        b.id === bill.id
          ? {
              ...b,
              amountPaid: newAmountPaid,
              outstandingBalance: newOutstanding,
            }
          : b
      ),
      transactions: [tx, ...prev.transactions],
      assistanceRequests: prev.assistanceRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: AssistanceStatus.DISBURSED,
              disbursedAt: nowIso,
              disbursementTxRef: tx.transactionRef,
            }
          : r
      ),
    }));

    showToast(
      'success',
      `Disbursed ${formatNaira(disburseAmount)} to ${bill.hospitalName}. Invoice ${bill.invoiceRef} updated.`
    );
    return { ok: true, data: tx };
  };

  const submitInstalmentRequest = (
    input: SubmitInstalmentInput
  ): ActionResult<InstalmentPlanRequest> => {
    const bill = state.bills.find((b) => b.id === input.billId);
    if (!bill) {
      return { ok: false, error: 'Hospital invoice not found.' };
    }
    if (bill.outstandingBalance <= 0) {
      return { ok: false, error: 'No outstanding balance remaining on this invoice.' };
    }
    if (input.numberOfInstalments < 2 || input.numberOfInstalments > 12) {
      return { ok: false, error: 'Choose between 2 and 12 instalments.' };
    }
    if (input.reason.trim().length < 8) {
      return { ok: false, error: 'Please explain your proposed repayment arrangement.' };
    }

    const perInstalment = Math.ceil(bill.outstandingBalance / input.numberOfInstalments);
    const nextSeq = String(state.instalmentRequests.length + 1).padStart(2, '0');
    const newPlan: InstalmentPlanRequest = {
      id: `ins-${Date.now()}`,
      planRef: `MB-PLN-2026-${nextSeq}`,
      patientId: bill.patientId,
      patientName: bill.patientName,
      invoiceRef: bill.invoiceRef,
      billId: bill.id,
      totalBalanceAtRequest: bill.outstandingBalance,
      numberOfInstalments: input.numberOfInstalments,
      amountPerInstalment: perInstalment,
      frequency: input.frequency,
      reason: input.reason.trim(),
      submittedAt: new Date().toISOString(),
      status: InstalmentStatus.PENDING,
    };

    setState((prev) => ({
      ...prev,
      instalmentRequests: [newPlan, ...prev.instalmentRequests],
    }));

    showToast(
      'success',
      `Instalment proposal ${newPlan.planRef} sent to ${bill.hospitalName} for review.`
    );
    return { ok: true, data: newPlan };
  };

  const reviewInstalmentRequest = (
    planId: string,
    decision: 'approve' | 'reject',
    hospitalNote: string
  ): ActionResult => {
    const plan = state.instalmentRequests.find((p) => p.id === planId);
    if (!plan) {
      return { ok: false, error: 'Instalment request not found.' };
    }
    if (plan.status !== InstalmentStatus.PENDING) {
      return { ok: false, error: 'Only pending instalment proposals can be updated.' };
    }
    if (!hospitalNote.trim()) {
      return { ok: false, error: 'Add a short hospital billing note for the patient.' };
    }

    setState((prev) => ({
      ...prev,
      instalmentRequests: prev.instalmentRequests.map((p) =>
        p.id === planId
          ? {
              ...p,
              status:
                decision === 'approve'
                  ? InstalmentStatus.APPROVED
                  : InstalmentStatus.REJECTED,
              hospitalNote: hospitalNote.trim(),
              reviewedAt: new Date().toISOString(),
            }
          : p
      ),
    }));

    showToast(
      decision === 'approve' ? 'success' : 'info',
      `Instalment plan ${plan.planRef} ${decision === 'approve' ? 'approved' : 'rejected'}.`
    );
    return { ok: true };
  };

  const createHospitalBill = (input: CreateBillInput): ActionResult<HospitalBill> => {
    const patient = state.patients.find((p) => p.id === input.patientId);
    if (!patient) {
      return { ok: false, error: 'Please select a registered demo patient.' };
    }
    if (!input.title.trim()) {
      return { ok: false, error: 'Enter a clear bill title or encounter summary.' };
    }
    const validItems = input.lineItems.filter(
      (item) => item.label.trim() && Number(item.amount) > 0
    );
    if (validItems.length === 0) {
      return { ok: false, error: 'Add at least one valid charge item with amount > ₦0.' };
    }

    const total = validItems.reduce((sum, item) => sum + Math.round(item.amount), 0);
    const nextNumber = String(state.bills.length + 1).padStart(3, '0');
    const newBill: HospitalBill = {
      id: `bill-${Date.now()}`,
      invoiceRef: `MB-2026-${nextNumber}`,
      patientId: patient.id,
      patientName: patient.fullName,
      hospitalName: patient.hospitalName,
      title: input.title.trim(),
      createdAt: new Date().toISOString(),
      lineItems: validItems.map((item, idx) => ({
        id: `li-${Date.now()}-${idx}`,
        label: item.label.trim(),
        category: item.category.trim() || 'Hospital Service',
        amount: Math.round(item.amount),
      })),
      totalAmount: total,
      amountPaid: 0,
      outstandingBalance: total,
      emergencyCareNote:
        input.emergencyCareNote?.trim() ||
        'Care provided without upfront financial delay. Ready for coordinated payment.',
    };

    setState((prev) => ({
      ...prev,
      bills: [newBill, ...prev.bills],
    }));

    showToast(
      'success',
      `Created invoice ${newBill.invoiceRef} for ${patient.fullName} (${formatNaira(total)}).`
    );
    return { ok: true, data: newBill };
  };

  const value = useMemo<MediBridgeContextValue>(
    () => ({
      state,
      activeRole,
      activeSection,
      prefilledFamilyRef,
      guidedDemoOpen,
      guidedStepIndex,
      activeReceipt,
      toast,
      setRole,
      setActiveSection,
      setPrefilledFamilyRef,
      openGuidedDemo,
      closeGuidedDemo,
      goToGuidedStep,
      setActiveReceipt,
      showToast,
      clearToast,
      resetDemoData,
      processSimulatedPayment,
      submitAssistanceRequest,
      reviewAssistanceRequest,
      disburseAssistance,
      submitInstalmentRequest,
      reviewInstalmentRequest,
      createHospitalBill,
    }),
    [
      state,
      activeRole,
      activeSection,
      prefilledFamilyRef,
      guidedDemoOpen,
      guidedStepIndex,
      activeReceipt,
      toast,
    ]
  );

  return (
    <MediBridgeContext.Provider value={value}>{children}</MediBridgeContext.Provider>
  );
}

export function useMediBridge(): MediBridgeContextValue {
  const ctx = useContext(MediBridgeContext);
  if (!ctx) {
    throw new Error('useMediBridge must be used within MediBridgeProvider');
  }
  return ctx;
}
