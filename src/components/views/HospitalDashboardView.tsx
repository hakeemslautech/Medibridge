import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  FilePlus2,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { useMediBridge } from '../../context/MediBridgeContext';
import { InstalmentStatus, NavSection } from '../../types/medibridge';
import { formatDateTime, formatNaira, formatShortDate } from '../../utils/formatters';

interface LineItemDraft {
  label: string;
  category: string;
  amount: string;
}

export function HospitalDashboardView() {
  const {
    state,
    activeSection,
    setActiveSection,
    createHospitalBill,
    reviewInstalmentRequest,
    setActiveReceipt,
  } = useMediBridge();

  // Create Bill form state
  const [patientId, setPatientId] = useState<string>(state.patients[0]?.id || '');
  const [billTitle, setBillTitle] = useState<string>('');
  const [emergencyNote, setEmergencyNote] = useState<string>(
    'Emergency stabilization provided without delay. Payment coordinated via MediBridge.'
  );
  const [lineItems, setLineItems] = useState<LineItemDraft[]>([
    { label: 'Consultation', category: 'Clinical Consultation', amount: '15000' },
    { label: 'Laboratory investigations', category: 'Diagnostics', amount: '25000' },
  ]);
  const [billError, setBillError] = useState<string>('');

  // Transaction search state
  const [txSearch, setTxSearch] = useState<string>('');

  // Instalment review notes map
  const [instalmentNotes, setInstalmentNotes] = useState<Record<string, string>>({});
  const [instalmentError, setInstalmentError] = useState<string>('');

  const totalBilled = state.bills.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalCollected = state.bills.reduce((sum, b) => sum + b.amountPaid, 0);
  const totalOutstanding = state.bills.reduce(
    (sum, b) => sum + b.outstandingBalance,
    0
  );
  const pendingInstalmentsCount = state.instalmentRequests.filter(
    (i) => i.status === InstalmentStatus.PENDING
  ).length;

  const currentTab: NavSection =
    activeSection === NavSection.HOSPITAL_BILLS ||
    activeSection === NavSection.HOSPITAL_TRANSACTIONS ||
    activeSection === NavSection.HOSPITAL_INSTALMENTS
      ? activeSection
      : NavSection.DASHBOARD;

  const filteredTransactions = state.transactions.filter((tx) => {
    const q = txSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      tx.transactionRef.toLowerCase().includes(q) ||
      tx.invoiceRef.toLowerCase().includes(q) ||
      tx.patientName.toLowerCase().includes(q) ||
      tx.payerName.toLowerCase().includes(q)
    );
  });

  const handleAddLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      { label: '', category: 'Hospital Service', amount: '' },
    ]);
  };

  const handleRemoveLineItem = (idx: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    setBillError('');
    const parsedItems = lineItems.map((item) => ({
      label: item.label,
      category: item.category,
      amount: Number(item.amount) || 0,
    }));

    const res = createHospitalBill({
      patientId,
      title: billTitle,
      lineItems: parsedItems,
      emergencyCareNote: emergencyNote,
    });

    if (!res.ok) {
      setBillError(res.error || 'Could not create hospital bill.');
      return;
    }

    setBillTitle('');
    setLineItems([
      { label: 'Consultation', category: 'Clinical Consultation', amount: '15000' },
    ]);
    setActiveSection(NavSection.DASHBOARD);
  };

  const handleReviewInstalment = (planId: string, decision: 'approve' | 'reject') => {
    setInstalmentError('');
    const note =
      instalmentNotes[planId]?.trim() ||
      (decision === 'approve'
        ? 'Instalment arrangement approved by Unity Medical Centre billing desk.'
        : 'Proposed instalment schedule declined; please contact billing desk.');

    const res = reviewInstalmentRequest(planId, decision, note);
    if (!res.ok) {
      setInstalmentError(res.error || 'Could not review instalment plan.');
    }
  };

  const draftTotal = lineItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Hospital Billing & Revenue Desk · Unity Medical Centre (Demo)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Hospital Management Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor patient balances, issue transparent itemised bills, verify payment
            references, and review instalment arrangements.
          </p>
        </div>

        {/* Sub-navigation segmented tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 self-start">
          {[
            { section: NavSection.DASHBOARD, label: 'Overview & Patients' },
            { section: NavSection.HOSPITAL_BILLS, label: 'Create Bill' },
            { section: NavSection.HOSPITAL_TRANSACTIONS, label: 'Transactions' },
            {
              section: NavSection.HOSPITAL_INSTALMENTS,
              label: `Instalments (${pendingInstalmentsCount})`,
            },
          ].map((tab) => (
            <button
              key={tab.section}
              type="button"
              onClick={() => setActiveSection(tab.section)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                currentTab === tab.section
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Billed (Demo)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-navy-900 tabular-nums">
            {formatNaira(totalBilled)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{state.bills.length} invoices issued</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Collected Payments</p>
          <p className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
            {formatNaira(totalCollected)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {state.transactions.length} verified transactions
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Outstanding Receivables</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatNaira(totalOutstanding)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across registered demo patients</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Pending Instalment Plans</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {pendingInstalmentsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting billing desk review</p>
        </div>
      </div>

      {/* Tab Content */}
      {currentTab === NavSection.DASHBOARD && (
        <div className="space-y-6">
          {/* Patient Invoices Table */}
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-navy-900">
                  Registered Demo Patients & Active Bills
                </h2>
                <p className="text-xs text-slate-500">
                  All changes reflect immediately in patient and family payment screens
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection(NavSection.HOSPITAL_BILLS)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>New Hospital Bill</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Invoice Ref</th>
                    <th className="px-6 py-3">Patient</th>
                    <th className="px-6 py-3">Care Summary</th>
                    <th className="px-6 py-3 text-right">Original Bill</th>
                    <th className="px-6 py-3 text-right">Paid</th>
                    <th className="px-6 py-3 text-right">Outstanding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.bills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">
                        {bill.invoiceRef}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-900">{bill.patientName}</div>
                        <div className="text-xs text-slate-500">
                          Issued {formatShortDate(bill.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-slate-700 max-w-xs truncate">
                        {bill.title}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-slate-900 tabular-nums">
                        {formatNaira(bill.totalAmount)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-teal-700 tabular-nums">
                        {formatNaira(bill.amountPaid)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-bold text-navy-900 tabular-nums">
                        {formatNaira(bill.outstandingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Registered Demo Patient Directory */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-navy-900">
              <Users className="h-4 w-4 text-teal-700" />
              <h2 className="text-base font-semibold">Registered Demo Patients</h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {state.patients.map((pat) => {
                const patBalance = state.bills
                  .filter((b) => b.patientId === pat.id)
                  .reduce((s, b) => s + b.outstandingBalance, 0);
                return (
                  <div
                    key={pat.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-navy-900">{pat.fullName}</span>
                      <span className="font-mono text-xs font-semibold text-navy-900 tabular-nums">
                        {formatNaira(patBalance)} due
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {pat.age} yrs · {pat.gender} · {pat.city}
                    </p>
                    <p className="text-xs text-slate-500">
                      Emergency Contact: {pat.emergencyContact}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {currentTab === NavSection.HOSPITAL_BILLS && (
        <form
          onSubmit={handleCreateBill}
          className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 space-y-5"
        >
          <div>
            <h2 className="text-base font-semibold text-navy-900">
              Create New Hospital Bill
            </h2>
            <p className="text-xs text-slate-500">
              Generates a verified MediBridge invoice reference immediately visible to the
              patient and family payers.
            </p>
          </div>

          {billError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{billError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-bill-patient"
                className="block text-xs font-semibold text-slate-700"
              >
                Select Demo Patient
              </label>
              <select
                id="new-bill-patient"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              >
                {state.patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-bill-title"
                className="block text-xs font-semibold text-slate-700"
              >
                Encounter / Bill Title
              </label>
              <input
                id="new-bill-title"
                type="text"
                value={billTitle}
                onChange={(e) => setBillTitle(e.target.value)}
                placeholder="e.g., Outpatient Diagnostic & Pharmacy Review"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Itemised Charge Breakdown
              </span>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Charge Item</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {lineItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center"
                >
                  <input
                    type="text"
                    placeholder="Charge description"
                    value={item.label}
                    onChange={(e) =>
                      setLineItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, label: e.target.value } : row
                        )
                      )
                    }
                    className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Department"
                    value={item.category}
                    onChange={(e) =>
                      setLineItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, category: e.target.value } : row
                        )
                      )
                    }
                    className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={100}
                    step={100}
                    placeholder="Amount (₦)"
                    value={item.amount}
                    onChange={(e) =>
                      setLineItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, amount: e.target.value } : row
                        )
                      )
                    }
                    className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                    required
                  />
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={lineItems.length === 1}
                      onClick={() => handleRemoveLineItem(idx)}
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 disabled:opacity-30"
                      aria-label="Remove charge item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="new-bill-note"
              className="block text-xs font-semibold text-slate-700"
            >
              Care Continuity Note
            </label>
            <input
              id="new-bill-note"
              type="text"
              value={emergencyNote}
              onChange={(e) => setEmergencyNote(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
            <div className="text-sm">
              <span className="text-slate-500">New Invoice Total: </span>
              <span className="font-mono text-lg font-bold text-navy-900 tabular-nums">
                {formatNaira(draftTotal)}
              </span>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
            >
              Issue Hospital Invoice
            </button>
          </div>
        </form>
      )}

      {currentTab === NavSection.HOSPITAL_TRANSACTIONS && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Verified Transaction Ledger
              </h2>
              <p className="text-xs text-slate-500">
                Search by transaction reference, invoice code, patient, or payer
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search MB-TXN or MB-2026..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No matching transactions found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Transaction Ref</th>
                    <th className="px-6 py-3">Invoice</th>
                    <th className="px-6 py-3">Patient</th>
                    <th className="px-6 py-3">Payer</th>
                    <th className="px-6 py-3">Channel</th>
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">
                        {tx.transactionRef}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-700">
                        {tx.invoiceRef}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-900">
                        {tx.patientName}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="text-slate-900">{tx.payerName}</div>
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
                          className="text-xs font-semibold text-navy-900 hover:underline whitespace-nowrap"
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
      )}

      {currentTab === NavSection.HOSPITAL_INSTALMENTS && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-teal-700" />
              <h2 className="text-base font-semibold text-navy-900">
                Instalment Payment Arrangements
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Approve or decline patient-proposed repayment schedules
            </p>
          </div>

          {instalmentError && (
            <div
              role="alert"
              className="m-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{instalmentError}</span>
            </div>
          )}

          {state.instalmentRequests.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No instalment plan requests submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {state.instalmentRequests.map((plan) => (
                <div key={plan.id} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-navy-900">
                          {plan.planRef}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Invoice {plan.invoiceRef}</span>
                        <span aria-hidden="true">·</span>
                        <span>Submitted {formatDateTime(plan.submittedAt)}</span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-navy-900">
                        {plan.patientName}
                      </h3>
                      <p className="mt-1 text-sm text-slate-700">{plan.reason}</p>
                    </div>

                    <div className="text-right">
                      <p className="font-mono text-base font-bold text-navy-900 tabular-nums">
                        {plan.numberOfInstalments} × {formatNaira(plan.amountPerInstalment)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {plan.frequency} · Balance{' '}
                        {formatNaira(plan.totalBalanceAtRequest)}
                      </p>
                    </div>
                  </div>

                  {plan.status === InstalmentStatus.PENDING ? (
                    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={instalmentNotes[plan.id] ?? ''}
                        onChange={(e) =>
                          setInstalmentNotes((prev) => ({
                            ...prev,
                            [plan.id]: e.target.value,
                          }))
                        }
                        placeholder="Add hospital billing note (optional)..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-navy-900 focus:outline-none"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleReviewInstalment(plan.id, 'reject')}
                          className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
                        >
                          Reject Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewInstalment(plan.id, 'approve')}
                          className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-600 whitespace-nowrap"
                        >
                          Approve Plan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          plan.status === InstalmentStatus.APPROVED
                            ? 'text-teal-700'
                            : 'text-red-700'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{plan.status}</span>
                      </span>
                      {plan.hospitalNote && (
                        <span className="text-slate-600">Note: {plan.hospitalNote}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
