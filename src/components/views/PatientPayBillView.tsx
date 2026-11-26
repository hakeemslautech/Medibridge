import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Info,
  Printer,
  Smartphone,
} from 'lucide-react';
import React, { useState } from 'react';
import { ConfirmDialog } from '../ConfirmDialog';
import { useMediBridge } from '../../context/MediBridgeContext';
import {
  NavSection,
  PaymentMethod,
  PaymentTransaction,
} from '../../types/medibridge';
import { formatDateTime, formatNaira } from '../../utils/formatters';

export function PatientPayBillView() {
  const {
    state,
    processSimulatedPayment,
    setActiveSection,
    setActiveReceipt,
  } = useMediBridge();

  const primaryPatient =
    state.patients.find((p) => p.isDemoPrimary) || state.patients[0];
  const payableBills = state.bills.filter(
    (b) => b.patientId === primaryPatient.id
  );

  const [selectedBillId, setSelectedBillId] = useState<string>(
    payableBills.find((b) => b.outstandingBalance > 0)?.id ||
      payableBills[0]?.id ||
      ''
  );
  const selectedBill =
    payableBills.find((b) => b.id === selectedBillId) || payableBills[0];

  const [amountInput, setAmountInput] = useState<string>('50000');
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
  const [note, setNote] = useState<string>('');
  const [step, setStep] = useState<'form' | 'review' | 'success'>('form');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [completedTx, setCompletedTx] = useState<PaymentTransaction | null>(null);

  if (!selectedBill) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          No patient hospital bills available.
        </p>
      </div>
    );
  }

  const parsedAmount = Math.round(Number(amountInput) || 0);

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedBill.outstandingBalance <= 0) {
      setErrorMsg('This invoice has already been fully paid.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please enter an amount greater than ₦0.');
      return;
    }
    if (parsedAmount > selectedBill.outstandingBalance) {
      setErrorMsg(
        `Payment amount cannot exceed the remaining balance of ${formatNaira(
          selectedBill.outstandingBalance
        )}.`
      );
      return;
    }
    setStep('review');
  };

  const handleConfirmSimulatedPayment = () => {
    setConfirmOpen(false);
    const result = processSimulatedPayment({
      billId: selectedBill.id,
      amount: parsedAmount,
      method,
      payerName: primaryPatient.fullName,
      payerRole: 'Patient',
      note,
    });

    if (!result.ok || !result.data) {
      setErrorMsg(result.error || 'Could not process simulated payment.');
      setStep('form');
      return;
    }

    setCompletedTx(result.data);
    setStep('success');
  };

  if (step === 'success' && completedTx) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-teal-700">
                Payment Confirmed (Simulated)
              </p>
              <h1 className="mt-1 text-xl font-bold text-navy-900">
                {formatNaira(completedTx.amount)} Paid to {completedTx.hospitalName}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Your hospital invoice balance has been updated immediately across all MediBridge
                dashboards.
              </p>
            </div>
          </div>

          <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-200 text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Transaction Reference</dt>
              <dd className="font-mono font-semibold text-navy-900 tabular-nums">
                {completedTx.transactionRef}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Invoice Reference</dt>
              <dd className="font-mono text-slate-900 tabular-nums">
                {completedTx.invoiceRef}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Amount Paid</dt>
              <dd className="font-mono font-semibold text-teal-700 tabular-nums">
                {formatNaira(completedTx.amount)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Date & Time</dt>
              <dd className="text-slate-900 tabular-nums">
                {formatDateTime(completedTx.timestamp)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Payment Status</dt>
              <dd className="font-medium text-teal-700">{completedTx.status}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Remaining Balance</dt>
              <dd className="font-mono font-bold text-navy-900 tabular-nums">
                {formatNaira(completedTx.remainingBalanceAfter)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveSection(NavSection.DASHBOARD)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Patient Dashboard</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setAmountInput(
                    String(Math.min(25000, completedTx.remainingBalanceAfter))
                  );
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Make Another Payment
              </button>
              <button
                type="button"
                onClick={() => setActiveReceipt(completedTx)}
                className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                <span>View & Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Patient Self-Payment · Simulated Checkout
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Pay Hospital Bill
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setActiveSection(NavSection.DASHBOARD)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left: Full Bill Summary */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-navy-900">
              {selectedBill.invoiceRef}
            </span>
            <span className="text-xs text-slate-500">{selectedBill.hospitalName}</span>
          </div>

          {payableBills.length > 1 && (
            <div>
              <label
                htmlFor="patient-bill-select"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Select Invoice
              </label>
              <select
                id="patient-bill-select"
                value={selectedBill.id}
                onChange={(e) => {
                  setSelectedBillId(e.target.value);
                  setStep('form');
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-navy-900 focus:outline-none"
              >
                {payableBills.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.invoiceRef} — {formatNaira(b.outstandingBalance)} remaining
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <h2 className="text-base font-semibold text-navy-900">
              {selectedBill.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Patient: {selectedBill.patientName}
            </p>
          </div>

          <div className="divide-y divide-slate-100 border-y border-slate-200 text-sm">
            {selectedBill.lineItems.map((item) => (
              <div key={item.id} className="flex justify-between py-2.5 gap-3">
                <span className="text-slate-600">{item.label}</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatNaira(item.amount)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Total Bill</span>
              <span className="font-mono text-slate-800 tabular-nums">
                {formatNaira(selectedBill.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Paid to Date</span>
              <span className="font-mono text-teal-700 tabular-nums">
                {formatNaira(selectedBill.amountPaid)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="font-semibold text-navy-900">Outstanding Balance</span>
              <span className="font-mono text-lg font-bold text-navy-900 tabular-nums">
                {formatNaira(selectedBill.outstandingBalance)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Payment Form or Review */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-6">
          {selectedBill.outstandingBalance <= 0 ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-teal-700" />
              <h3 className="text-base font-semibold text-navy-900">
                Invoice {selectedBill.invoiceRef} is Fully Settled
              </h3>
              <p className="text-sm text-slate-600">
                There is no remaining balance due on this invoice.
              </p>
            </div>
          ) : step === 'form' ? (
            <form onSubmit={handleProceedToReview} className="space-y-6">
              <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" />
                <div>
                  <span className="font-semibold text-navy-900">
                    Simulated Payment Environment:
                  </span>{' '}
                  No real bank card details are collected and no live funds move. Production
                  Interswitch integration requires authorised sandbox credentials and technical
                  approval.
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="pay-amount"
                  className="block text-sm font-medium text-slate-800"
                >
                  Amount to Pay (₦)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    {
                      label: '₦25,000',
                      val: Math.min(25000, selectedBill.outstandingBalance),
                    },
                    {
                      label: '₦50,000',
                      val: Math.min(50000, selectedBill.outstandingBalance),
                    },
                    {
                      label: '50% Balance',
                      val: Math.ceil(selectedBill.outstandingBalance / 2),
                    },
                    {
                      label: `Full (${formatNaira(selectedBill.outstandingBalance)})`,
                      val: selectedBill.outstandingBalance,
                    },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setAmountInput(String(preset.val))}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        parsedAmount === preset.val
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  id="pay-amount"
                  type="number"
                  min={100}
                  max={selectedBill.outstandingBalance}
                  step={100}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="mt-3 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-base font-semibold text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                  required
                />
                <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                  Maximum payable: {formatNaira(selectedBill.outstandingBalance)}
                </p>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Select Simulated Payment Method
                </span>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      method: PaymentMethod.BANK_TRANSFER,
                      title: 'Bank Transfer',
                      desc: 'Simulated virtual account transfer',
                      icon: Building2,
                    },
                    {
                      method: PaymentMethod.CARD,
                      title: 'Debit Card',
                      desc: 'Simulated checkout token (no PAN)',
                      icon: CreditCard,
                    },
                    {
                      method: PaymentMethod.USSD,
                      title: 'USSD',
                      desc: 'Simulated *723# / bank USSD',
                      icon: Smartphone,
                    },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = method === opt.method;
                    return (
                      <button
                        key={opt.method}
                        type="button"
                        onClick={() => setMethod(opt.method)}
                        className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-navy-900 bg-navy-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            active ? 'text-navy-900' : 'text-slate-500'
                          }`}
                        />
                        <span className="mt-2 text-sm font-semibold text-navy-900">
                          {opt.title}
                        </span>
                        <span className="mt-0.5 text-xs text-slate-500">{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pay-note"
                  className="block text-sm font-medium text-slate-800"
                >
                  Optional Payment Note
                </label>
                <input
                  id="pay-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Part-payment for laboratory & medication"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
                >
                  Review Simulated Payment
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-teal-700">Step 2 of 2 · Review</p>
                <h3 className="mt-1 text-lg font-bold text-navy-900">
                  Confirm Simulated Payment Details
                </h3>
              </div>

              <dl className="divide-y divide-slate-100 border-y border-slate-200 text-sm">
                <div className="flex justify-between py-3">
                  <dt className="text-slate-500">Beneficiary Hospital</dt>
                  <dd className="font-medium text-slate-900">{selectedBill.hospitalName}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-slate-500">Invoice Reference</dt>
                  <dd className="font-mono font-medium text-navy-900">
                    {selectedBill.invoiceRef}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-slate-500">Payment Channel</dt>
                  <dd className="font-medium text-slate-900">{method}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-slate-500">Amount to Pay</dt>
                  <dd className="font-mono text-base font-bold text-navy-900 tabular-nums">
                    {formatNaira(parsedAmount)}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-slate-500">Projected Remaining Balance</dt>
                  <dd className="font-mono font-semibold text-teal-700 tabular-nums">
                    {formatNaira(selectedBill.outstandingBalance - parsedAmount)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Edit Amount
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 whitespace-nowrap"
                >
                  Confirm Payment (Simulated)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Simulated Hospital Payment"
        description={`Proceed to record a simulated ${method} payment of ${formatNaira(
          parsedAmount
        )} for invoice ${selectedBill.invoiceRef}? No real money will be charged.`}
        confirmLabel="Confirm Simulated Payment"
        tone="teal"
        onConfirm={handleConfirmSimulatedPayment}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
