import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileText,
  HandHeart,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useMediBridge } from '../../context/MediBridgeContext';
import {
  AssistanceStatus,
  InstalmentStatus,
  NavSection,
  UserRole,
} from '../../types/medibridge';
import { formatDateTime, formatNaira, formatShortDate } from '../../utils/formatters';

export function PatientDashboardView() {
  const {
    state,
    setActiveSection,
    setRole,
    setPrefilledFamilyRef,
    setActiveReceipt,
    showToast,
  } = useMediBridge();

  const primaryPatient =
    state.patients.find((p) => p.isDemoPrimary) || state.patients[0];

  const patientBills = state.bills.filter((b) => b.patientId === primaryPatient.id);
  const [selectedBillId, setSelectedBillId] = useState<string>(
    patientBills[0]?.id || ''
  );

  const activeBill =
    patientBills.find((b) => b.id === selectedBillId) || patientBills[0];

  const patientTransactions = state.transactions.filter(
    (t) => t.patientId === primaryPatient.id
  );
  const patientAssistance = state.assistanceRequests.filter(
    (a) => a.patientId === primaryPatient.id
  );
  const patientInstalments = state.instalmentRequests.filter(
    (i) => i.patientId === primaryPatient.id
  );

  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const totalOutstanding = patientBills.reduce(
    (sum, b) => sum + b.outstandingBalance,
    0
  );
  const totalOriginal = patientBills.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalPaid = patientBills.reduce((sum, b) => sum + b.amountPaid, 0);

  const handleCopyReference = async (refCode: string) => {
    try {
      await navigator.clipboard.writeText(refCode);
    } catch {
      // Clipboard fallback
    }
    setCopiedRef(true);
    showToast('success', `Invoice reference ${refCode} copied for family sharing.`);
    window.setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleCopyShareLink = async (refCode: string) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?role=family&ref=${encodeURIComponent(refCode)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback
    }
    setCopiedLink(true);
    showToast('success', 'Shareable family payment link copied.');
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePreviewFamilyFlow = (refCode: string) => {
    setPrefilledFamilyRef(refCode);
    setRole(UserRole.FAMILY, NavSection.FAMILY_PAY);
  };

  return (
    <div className="space-y-8">
      {/* Top Patient Context & Emergency Guarantee */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Fictional Demo Patient Profile · {primaryPatient.hospitalName}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Welcome, {primaryPatient.fullName}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>
              {primaryPatient.age} yrs · {primaryPatient.gender}
            </span>
            <span aria-hidden="true">·</span>
            <span>{primaryPatient.city}</span>
            <span aria-hidden="true">·</span>
            <span>Emergency Contact: {primaryPatient.emergencyContact}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveSection(NavSection.PAY_BILL)}
            disabled={totalOutstanding <= 0}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <CreditCard className="h-4 w-4 shrink-0" />
            <span>Pay Bill</span>
          </button>
          <button
            type="button"
            onClick={() =>
              handleCopyShareLink(activeBill?.invoiceRef || 'MB-2026-001')
            }
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 whitespace-nowrap shrink-0"
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>Ask Family to Pay</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection(NavSection.ASSISTANCE)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <HandHeart className="h-4 w-4 shrink-0 text-teal-700" />
            <span>Request Financial Assistance</span>
          </button>
        </div>
      </div>

      {/* Emergency Care Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3.5 text-sm text-slate-700">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
        <div>
          <span className="font-semibold text-navy-900">
            Healthcare should not wait for payment.
          </span>{' '}
          Emergency stabilization at {primaryPatient.hospitalName} is never delayed for
          upfront fees. Use this dashboard to coordinate direct payments, remote family
          contributions, or verified sponsor support.
        </div>
      </div>

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Outstanding Hospital Bill</p>
          <p className="mt-2 font-mono text-2xl font-bold text-navy-900 tabular-nums">
            {formatNaira(totalOutstanding)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {totalOutstanding === 0 ? 'Fully settled' : 'Balance remaining'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Original Billed Total</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatNaira(totalOriginal)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {patientBills.length} active{' '}
            {patientBills.length === 1 ? 'invoice' : 'invoices'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Previous Payments</p>
          <p className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
            {formatNaira(totalPaid)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {patientTransactions.length}{' '}
            {patientTransactions.length === 1 ? 'transaction' : 'transactions'} recorded
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Assistance Request Status</p>
          <p className="mt-2 text-base font-semibold text-navy-900">
            {patientAssistance[0]?.status || 'No Active Request'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {patientAssistance[0]
              ? `${patientAssistance[0].requestRef} · ${formatNaira(
                  patientAssistance[0].requestedAmount
                )}`
              : 'Submit request if co-pay needed'}
          </p>
        </div>
      </div>

      {/* Main Split: Itemised Hospital Bill Breakdown + Share With Family */}
      {activeBill && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-navy-900 tabular-nums">
                    {activeBill.invoiceRef}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBill.hospitalName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Issued {formatShortDate(activeBill.createdAt)}</span>
                </div>
                <h2 className="mt-1 text-base font-semibold text-navy-900">
                  {activeBill.title}
                </h2>
              </div>

              {patientBills.length > 1 && (
                <select
                  aria-label="Select hospital invoice"
                  value={activeBill.id}
                  onChange={(e) => setSelectedBillId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-navy-900 focus:outline-none"
                >
                  {patientBills.map((bill) => (
                    <option key={bill.id} value={bill.id}>
                      {bill.invoiceRef} ({formatNaira(bill.outstandingBalance)} due)
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Charge Item</th>
                    <th className="px-6 py-3">Department</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeBill.lineItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-medium text-slate-900">
                        {item.label}
                      </td>
                      <td className="px-6 py-3.5 text-slate-500">{item.category}</td>
                      <td className="px-6 py-3.5 text-right font-mono text-slate-900 tabular-nums">
                        {formatNaira(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50/60 text-sm">
                  <tr>
                    <td colSpan={2} className="px-6 py-2.5 text-slate-600">
                      Original Bill Total
                    </td>
                    <td className="px-6 py-2.5 text-right font-mono font-medium text-slate-900 tabular-nums">
                      {formatNaira(activeBill.totalAmount)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="px-6 py-2.5 text-teal-700">
                      Payments & Disbursements Received
                    </td>
                    <td className="px-6 py-2.5 text-right font-mono font-medium text-teal-700 tabular-nums">
                      -{formatNaira(activeBill.amountPaid)}
                    </td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td colSpan={2} className="px-6 py-3.5 font-semibold text-navy-900">
                      Current Outstanding Balance
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-base font-bold text-navy-900 tabular-nums">
                      {formatNaira(activeBill.outstandingBalance)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Shareable Family Reference Card */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-teal-700">
                <Share2 className="h-4 w-4 shrink-0" />
                <span className="text-xs font-semibold">Remote Family Support</span>
              </div>
              <h3 className="text-base font-semibold text-navy-900">
                Share Payment Reference with Family
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Send this verified invoice code or payment link to a family member (such as{' '}
                <span className="font-medium text-slate-900">
                  {primaryPatient.emergencyContact}
                </span>
                ) so they can contribute any amount directly to {activeBill.hospitalName}.
              </p>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Verified Invoice Reference</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-bold text-navy-900 tabular-nums">
                    {activeBill.invoiceRef}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyReference(activeBill.invoiceRef)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    {copiedRef ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Ref</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => handleCopyShareLink(activeBill.invoiceRef)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>Payment Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 shrink-0" />
                    <span>Copy Shareable Family Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handlePreviewFamilyFlow(activeBill.invoiceRef)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 whitespace-nowrap"
              >
                <span>Open Family Payment View</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment History & Assistance / Instalment Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Payment History Table */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900">Payment History</h2>
              <p className="text-xs text-slate-500">
                All patient, family, and sponsor payments recorded against your invoices
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {patientTransactions.length} records
            </span>
          </div>

          {patientTransactions.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No payments recorded yet on this demo profile
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pay directly, or test a remote family contribution of ₦50,000 using reference{' '}
                <span className="font-mono font-medium text-navy-900">MB-2026-001</span>.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSection(NavSection.PAY_BILL)}
                  className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
                >
                  Make Simulated Payment
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handlePreviewFamilyFlow(activeBill?.invoiceRef || 'MB-2026-001')
                  }
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Simulate Family Payment
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Transaction Ref</th>
                    <th className="px-6 py-3">Paid By</th>
                    <th className="px-6 py-3">Channel</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patientTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-medium text-navy-900 tabular-nums">
                        {tx.transactionRef}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-900">{tx.payerName}</div>
                        <div className="text-xs text-slate-500">{tx.payerRole}</div>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600">{tx.method}</td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 tabular-nums">
                        {formatDateTime(tx.timestamp)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-semibold text-teal-700 tabular-nums">
                        {formatNaira(tx.amount)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveReceipt(tx)}
                          className="text-xs font-semibold text-navy-900 underline-offset-2 hover:underline whitespace-nowrap"
                        >
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Assistance & Instalments Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy-900">
              Support & Payment Plans
            </h2>
            <button
              type="button"
              onClick={() => setActiveSection(NavSection.ASSISTANCE)}
              className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap"
            >
              Manage
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">Financial Assistance</p>
            {patientAssistance.length === 0 ? (
              <p className="text-xs text-slate-500">No financial assistance requests yet.</p>
            ) : (
              patientAssistance.map((req) => (
                <div
                  key={req.id}
                  className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-navy-900">
                      {req.requestRef}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {formatNaira(req.requestedAmount)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs">
                    {req.status === AssistanceStatus.DISBURSED ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    )}
                    <span
                      className={
                        req.status === AssistanceStatus.DISBURSED
                          ? 'font-medium text-teal-700'
                          : req.status === AssistanceStatus.REJECTED
                            ? 'font-medium text-red-700'
                            : 'font-medium text-amber-700'
                      }
                    >
                      {req.status}
                    </span>
                  </div>
                  {req.decisionNote && (
                    <p className="mt-1 text-xs text-slate-500">{req.decisionNote}</p>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <p className="text-xs font-medium text-slate-500">Instalment Proposals</p>
            {patientInstalments.length === 0 ? (
              <p className="text-xs text-slate-500">
                No instalment arrangement proposed yet.
              </p>
            ) : (
              patientInstalments.map((plan) => (
                <div
                  key={plan.id}
                  className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-navy-900">
                      {plan.planRef}
                    </span>
                    <span className="text-xs text-slate-700 tabular-nums">
                      {plan.numberOfInstalments} × {formatNaira(plan.amountPerInstalment)}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs font-medium ${
                      plan.status === InstalmentStatus.APPROVED
                        ? 'text-teal-700'
                        : plan.status === InstalmentStatus.REJECTED
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {plan.status}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
