import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  HandHeart,
  XCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { useMediBridge } from '../../context/MediBridgeContext';
import { AssistanceStatus, InstalmentStatus } from '../../types/medibridge';
import { formatDateTime, formatNaira } from '../../utils/formatters';

export function AssistanceView() {
  const {
    state,
    submitAssistanceRequest,
    submitInstalmentRequest,
  } = useMediBridge();

  const primaryPatient =
    state.patients.find((p) => p.isDemoPrimary) || state.patients[0];
  const patientBills = state.bills.filter((b) => b.patientId === primaryPatient.id);
  const openBills = patientBills.filter((b) => b.outstandingBalance > 0);
  const defaultBill = openBills[0] || patientBills[0];

  const [tab, setTab] = useState<'assistance' | 'instalment'>('assistance');

  // Assistance form state
  const [assistBillId, setAssistBillId] = useState<string>(defaultBill?.id || '');
  const [requestedAmount, setRequestedAmount] = useState<string>('40000');
  const [category, setCategory] = useState<string>('Emergency Procedure Co-Pay');
  const [reason, setReason] = useState<string>('');
  const [assistError, setAssistError] = useState<string>('');

  // Instalment form state
  const [instBillId, setInstBillId] = useState<string>(defaultBill?.id || '');
  const [numInstalments, setNumInstalments] = useState<number>(3);
  const [frequency, setFrequency] = useState<'Weekly' | 'Bi-Weekly' | 'Monthly'>('Monthly');
  const [instReason, setInstReason] = useState<string>('');
  const [instError, setInstError] = useState<string>('');

  const selectedAssistBill =
    patientBills.find((b) => b.id === assistBillId) || defaultBill;
  const selectedInstBill =
    patientBills.find((b) => b.id === instBillId) || defaultBill;

  const patientRequests = state.assistanceRequests.filter(
    (r) => r.patientId === primaryPatient.id
  );
  const patientInstalments = state.instalmentRequests.filter(
    (i) => i.patientId === primaryPatient.id
  );

  const handleSubmitAssistance = (e: React.FormEvent) => {
    e.preventDefault();
    setAssistError('');
    if (!selectedAssistBill) {
      setAssistError('No hospital bill selected.');
      return;
    }
    const res = submitAssistanceRequest({
      billId: selectedAssistBill.id,
      requestedAmount: Number(requestedAmount),
      category,
      reason,
    });
    if (!res.ok) {
      setAssistError(res.error || 'Could not submit request.');
      return;
    }
    setReason('');
  };

  const handleSubmitInstalment = (e: React.FormEvent) => {
    e.preventDefault();
    setInstError('');
    if (!selectedInstBill) {
      setInstError('No hospital bill selected.');
      return;
    }
    const res = submitInstalmentRequest({
      billId: selectedInstBill.id,
      numberOfInstalments: numInstalments,
      frequency,
      reason: instReason,
    });
    if (!res.ok) {
      setInstError(res.error || 'Could not submit instalment proposal.');
      return;
    }
    setInstReason('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Patient Support Options · {primaryPatient.fullName}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Financial Assistance & Instalment Plans
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Request co-pay support from verified sponsors or propose a structured instalment
            schedule for hospital billing approval.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('assistance')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'assistance'
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HandHeart className="h-3.5 w-3.5" />
            <span>Sponsor Assistance</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('instalment')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'instalment'
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Instalment Proposal</span>
          </button>
        </div>
      </div>

      {tab === 'assistance' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Submit Financial Assistance Form */}
          <form
            onSubmit={handleSubmitAssistance}
            className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-4 self-start"
          >
            <h2 className="text-base font-semibold text-navy-900">
              Submit Financial Assistance Request
            </h2>
            <p className="text-xs leading-relaxed text-slate-500">
              Requests are reviewed by verified financial sponsors. Note: An approval only
              commits support—your hospital balance updates once the sponsor records a
              disbursement.
            </p>

            {assistError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{assistError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="assist-bill"
                className="block text-xs font-medium text-slate-700"
              >
                Hospital Invoice
              </label>
              <select
                id="assist-bill"
                value={selectedAssistBill?.id || ''}
                onChange={(e) => setAssistBillId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              >
                {patientBills.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.invoiceRef} · Balance {formatNaira(b.outstandingBalance)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="assist-category"
                className="block text-xs font-medium text-slate-700"
              >
                Support Category
              </label>
              <select
                id="assist-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              >
                <option value="Emergency Procedure Co-Pay">Emergency Procedure Co-Pay</option>
                <option value="Medication & Pharmacy Support">
                  Medication & Pharmacy Support
                </option>
                <option value="Laboratory Diagnostics Aid">Laboratory Diagnostics Aid</option>
                <option value="Post-Discharge Recovery Aid">
                  Post-Discharge Recovery Aid
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="assist-amount"
                className="block text-xs font-medium text-slate-700"
              >
                Amount Required (₦)
              </label>
              <input
                id="assist-amount"
                type="number"
                min={500}
                max={selectedAssistBill?.outstandingBalance || 500000}
                step={500}
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm font-semibold text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                required
              />
              {selectedAssistBill && (
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Current remaining balance: {formatNaira(selectedAssistBill.outstandingBalance)}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="assist-reason"
                className="block text-xs font-medium text-slate-700"
              >
                Reason for Support Request
              </label>
              <textarea
                id="assist-reason"
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain your financial gap and how the support helps settle the hospital bill..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={!selectedAssistBill || selectedAssistBill.outstandingBalance <= 0}
              className="w-full rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Submit Assistance Request
            </button>
          </form>

          {/* Submitted Assistance Requests */}
          <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-navy-900">
                Your Financial Assistance Requests
              </h2>
              <p className="text-xs text-slate-500">
                Track sponsor review notes and simulated disbursements
              </p>
            </div>

            {patientRequests.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500">
                No assistance requests submitted yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {patientRequests.map((req) => (
                  <div key={req.id} className="p-6 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-navy-900">
                            {req.requestRef}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Invoice {req.invoiceRef}</span>
                          <span aria-hidden="true">·</span>
                          <span>{req.category}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-800">{req.reason}</p>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-base font-bold text-navy-900 tabular-nums">
                          {formatNaira(req.requestedAmount)}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatDateTime(req.submittedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          req.status === AssistanceStatus.DISBURSED
                            ? 'text-teal-700'
                            : req.status === AssistanceStatus.REJECTED
                              ? 'text-red-700'
                              : req.status === AssistanceStatus.APPROVED
                                ? 'text-navy-700'
                                : 'text-amber-700'
                        }`}
                      >
                        {req.status === AssistanceStatus.DISBURSED ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : req.status === AssistanceStatus.REJECTED ? (
                          <XCircle className="h-4 w-4" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                        <span>{req.status}</span>
                      </span>

                      {req.disbursementTxRef && (
                        <span className="font-mono text-slate-600">
                          Disbursement Ref: {req.disbursementTxRef}
                        </span>
                      )}
                    </div>

                    {req.decisionNote && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                        <span className="font-semibold text-navy-900">
                          Sponsor Note ({req.reviewedBy || 'Sponsor'}):{' '}
                        </span>
                        {req.decisionNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Propose Instalment Plan */}
          <form
            onSubmit={handleSubmitInstalment}
            className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-4 self-start"
          >
            <h2 className="text-base font-semibold text-navy-900">
              Propose Hospital Instalment Plan
            </h2>
            <p className="text-xs leading-relaxed text-slate-500">
              Propose a structured repayment schedule for {primaryPatient.hospitalName} billing
              staff to review.
            </p>

            {instError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{instError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="inst-bill"
                className="block text-xs font-medium text-slate-700"
              >
                Hospital Invoice
              </label>
              <select
                id="inst-bill"
                value={selectedInstBill?.id || ''}
                onChange={(e) => setInstBillId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
              >
                {patientBills.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.invoiceRef} · Balance {formatNaira(b.outstandingBalance)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inst-count"
                  className="block text-xs font-medium text-slate-700"
                >
                  Instalments
                </label>
                <select
                  id="inst-count"
                  value={numInstalments}
                  onChange={(e) => setNumInstalments(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  {[2, 3, 4, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} payments
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="inst-freq"
                  className="block text-xs font-medium text-slate-700"
                >
                  Frequency
                </label>
                <select
                  id="inst-freq"
                  value={frequency}
                  onChange={(e) =>
                    setFrequency(e.target.value as 'Weekly' | 'Bi-Weekly' | 'Monthly')
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Bi-Weekly">Bi-Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
            </div>

            {selectedInstBill && selectedInstBill.outstandingBalance > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 tabular-nums">
                Estimated schedule:{' '}
                <span className="font-mono font-semibold text-navy-900">
                  {numInstalments} ×{' '}
                  {formatNaira(
                    Math.ceil(selectedInstBill.outstandingBalance / numInstalments)
                  )}
                </span>{' '}
                ({frequency})
              </div>
            )}

            <div>
              <label
                htmlFor="inst-reason"
                className="block text-xs font-medium text-slate-700"
              >
                Repayment Plan Note
              </label>
              <textarea
                id="inst-reason"
                rows={3}
                value={instReason}
                onChange={(e) => setInstReason(e.target.value)}
                placeholder="Describe proposed dates or salary-cycle alignment..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={!selectedInstBill || selectedInstBill.outstandingBalance <= 0}
              className="w-full rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Send Instalment Proposal to Hospital
            </button>
          </form>

          {/* Existing Instalment Proposals */}
          <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-navy-900">
                Your Instalment Proposals
              </h2>
              <p className="text-xs text-slate-500">
                Decisions made by Unity Medical Centre billing staff appear here immediately
              </p>
            </div>

            {patientInstalments.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500">
                No instalment arrangements proposed yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {patientInstalments.map((plan) => (
                  <div key={plan.id} className="p-6 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-navy-900">
                          {plan.planRef}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Invoice {plan.invoiceRef}</span>
                      </div>
                      <span className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                        {plan.numberOfInstalments} × {formatNaira(plan.amountPerInstalment)} (
                        {plan.frequency})
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{plan.reason}</p>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span
                        className={`font-semibold ${
                          plan.status === InstalmentStatus.APPROVED
                            ? 'text-teal-700'
                            : plan.status === InstalmentStatus.REJECTED
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {plan.status}
                      </span>
                      <span className="text-slate-400 tabular-nums">
                        {formatDateTime(plan.submittedAt)}
                      </span>
                    </div>
                    {plan.hospitalNote && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700">
                        <span className="font-semibold text-navy-900">Hospital Note: </span>
                        {plan.hospitalNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
