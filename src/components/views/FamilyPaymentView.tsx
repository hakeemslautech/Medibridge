import {
  AlertCircle,
  Building2,
  CheckCircle2,
  CreditCard,
  Info,
  Printer,
  Search,
  Smartphone,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ConfirmDialog } from '../ConfirmDialog';
import { useMediBridge } from '../../context/MediBridgeContext';
import { PaymentMethod, PaymentTransaction } from '../../types/medibridge';
import { formatDateTime, formatNaira } from '../../utils/formatters';

export function FamilyPaymentView() {
  const {
    state,
    prefilledFamilyRef,
    processSimulatedPayment,
    setActiveReceipt,
  } = useMediBridge();

  const [refInput, setRefInput] = useState<string>(prefilledFamilyRef || 'MB-2026-001');
  const [lookedUpRef, setLookedUpRef] = useState<string>(
    prefilledFamilyRef || 'MB-2026-001'
  );
  const [lookupError, setLookupError] = useState<string>('');

  const [payerName, setPayerName] = useState<string>('Tunde Bello');
  const [contributionInput, setContributionInput] = useState<string>('50000');
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
  const [note, setNote] = useState<string>('Family support from Lagos');
  const [formError, setFormError] = useState<string>('');
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [completedTx, setCompletedTx] = useState<PaymentTransaction | null>(null);

  useEffect(() => {
    if (prefilledFamilyRef) {
      setRefInput(prefilledFamilyRef);
      setLookedUpRef(prefilledFamilyRef);
      setLookupError('');
      setCompletedTx(null);
    }
  }, [prefilledFamilyRef]);

  const matchedBill = state.bills.find(
    (b) => b.invoiceRef.toUpperCase() === lookedUpRef.trim().toUpperCase()
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setFormError('');
    setCompletedTx(null);
    const cleaned = refInput.trim().toUpperCase();
    if (!cleaned) {
      setLookupError('Please enter a patient payment reference (e.g. MB-2026-001).');
      return;
    }
    const found = state.bills.find((b) => b.invoiceRef.toUpperCase() === cleaned);
    if (!found) {
      setLookedUpRef('');
      setLookupError(
        `No verified hospital invoice found for reference "${cleaned}". Try MB-2026-001 or MB-2026-002.`
      );
      return;
    }
    setLookedUpRef(cleaned);
    if (found.outstandingBalance > 0) {
      setContributionInput(String(Math.min(50000, found.outstandingBalance)));
    }
  };

  const parsedAmount = Math.round(Number(contributionInput) || 0);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!matchedBill) return;

    if (matchedBill.outstandingBalance <= 0) {
      setFormError('This hospital invoice is already settled.');
      return;
    }
    if (!payerName.trim()) {
      setFormError('Please enter your name for the hospital payment record.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Contribution amount must be greater than ₦0.');
      return;
    }
    if (parsedAmount > matchedBill.outstandingBalance) {
      setFormError(
        `Contribution exceeds remaining balance (${formatNaira(
          matchedBill.outstandingBalance
        )}).`
      );
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmFamilyPayment = () => {
    if (!matchedBill) return;
    setConfirmOpen(false);

    const res = processSimulatedPayment({
      billId: matchedBill.id,
      amount: parsedAmount,
      method,
      payerName: payerName.trim(),
      payerRole: 'Family Member',
      note,
    });

    if (!res.ok || !res.data) {
      setFormError(res.error || 'Simulated payment failed.');
      return;
    }

    setCompletedTx(res.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-teal-700">
          Remote Family Contribution Portal · Direct-to-Hospital Settlement
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
          Pay a Relative’s Hospital Bill Remotely
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Enter the verified MediBridge invoice reference shared by your family member to view
          hospital charges and pay any amount directly.
        </p>
      </div>

      {/* Reference Lookup Bar */}
      <form
        onSubmit={handleLookup}
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="family-ref-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Patient Payment Reference
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="family-ref-input"
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                placeholder="Enter reference e.g. MB-2026-001"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 font-mono text-sm font-medium text-navy-900 focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRefInput('MB-2026-001');
                setLookedUpRef('MB-2026-001');
                setLookupError('');
                setCompletedTx(null);
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              Use Demo Ref: MB-2026-001
            </button>
            <button
              type="submit"
              className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
            >
              Verify Reference
            </button>
          </div>
        </div>

        {lookupError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}
      </form>

      {/* Main Content after lookup */}
      {completedTx ? (
        <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-teal-700">
                Remote Family Contribution Confirmed
              </p>
              <h2 className="mt-1 text-xl font-bold text-navy-900">
                {formatNaira(completedTx.amount)} Credited to {completedTx.patientName}’s Bill
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {completedTx.hospitalName} and the patient dashboard have been updated
                immediately.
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
              <dt className="text-slate-500">Paid By</dt>
              <dd className="font-medium text-slate-900">
                {completedTx.payerName} · Family Member
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Invoice Reference</dt>
              <dd className="font-mono text-slate-900">{completedTx.invoiceRef}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Date & Time</dt>
              <dd className="text-slate-900 tabular-nums">
                {formatDateTime(completedTx.timestamp)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Updated Remaining Balance</dt>
              <dd className="font-mono text-base font-bold text-navy-900 tabular-nums">
                {formatNaira(completedTx.remainingBalanceAfter)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCompletedTx(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Make Another Contribution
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
      ) : matchedBill ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Verified Bill Summary */}
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
              <Users className="h-4 w-4 shrink-0" />
              <span>Verified Demo Bill Summary</span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy-900">{matchedBill.patientName}</h2>
              <p className="text-xs text-slate-500">
                {matchedBill.hospitalName} ·{' '}
                <span className="font-mono font-medium text-navy-900">
                  {matchedBill.invoiceRef}
                </span>
              </p>
              <p className="mt-2 text-sm font-medium text-slate-800">{matchedBill.title}</p>
            </div>

            <div className="divide-y divide-slate-100 border-y border-slate-200 text-sm">
              {matchedBill.lineItems.map((item) => (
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
                <span className="text-slate-500">Original Hospital Bill</span>
                <span className="font-mono text-slate-800 tabular-nums">
                  {formatNaira(matchedBill.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Already Paid</span>
                <span className="font-mono text-teal-700 tabular-nums">
                  {formatNaira(matchedBill.amountPaid)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5">
                <span className="font-semibold text-navy-900">Remaining Balance</span>
                <span className="font-mono text-xl font-bold text-navy-900 tabular-nums">
                  {formatNaira(matchedBill.outstandingBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Contribution Form */}
          <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-6">
            {matchedBill.outstandingBalance <= 0 ? (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 className="mx-auto h-10 w-10 text-teal-700" />
                <h3 className="text-base font-semibold text-navy-900">
                  This Hospital Bill Has Been Fully Settled
                </h3>
                <p className="text-sm text-slate-600">
                  No additional family contribution is needed for {matchedBill.invoiceRef}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-5">
                <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" />
                  <div>
                    Payments here are simulated for hackathon demonstration. No real card
                    details are collected. Live Interswitch switching requires authorised
                    sandbox credentials.
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="family-payer-name"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Your Name (Family Payer)
                  </label>
                  <input
                    id="family-payer-name"
                    type="text"
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    placeholder="e.g., Tunde Bello"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="family-amount"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Contribution Amount (₦)
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      {
                        label: '₦25,000',
                        val: Math.min(25000, matchedBill.outstandingBalance),
                      },
                      {
                        label: '₦50,000 (Demo)',
                        val: Math.min(50000, matchedBill.outstandingBalance),
                      },
                      {
                        label: '₦100,000',
                        val: Math.min(100000, matchedBill.outstandingBalance),
                      },
                      {
                        label: `Full (${formatNaira(matchedBill.outstandingBalance)})`,
                        val: matchedBill.outstandingBalance,
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setContributionInput(String(preset.val))}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          parsedAmount === preset.val
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    id="family-amount"
                    type="number"
                    min={100}
                    max={matchedBill.outstandingBalance}
                    step={100}
                    value={contributionInput}
                    onChange={(e) => setContributionInput(e.target.value)}
                    className="mt-3 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-base font-semibold text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                    required
                  />
                  <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                    After this contribution, remaining balance will be{' '}
                    <span className="font-mono font-semibold text-navy-900">
                      {formatNaira(
                        Math.max(0, matchedBill.outstandingBalance - parsedAmount)
                      )}
                    </span>
                  </p>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800">
                    Simulated Payment Method
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        method: PaymentMethod.BANK_TRANSFER,
                        title: 'Bank Transfer',
                        icon: Building2,
                      },
                      {
                        method: PaymentMethod.CARD,
                        title: 'Debit Card',
                        icon: CreditCard,
                      },
                      {
                        method: PaymentMethod.USSD,
                        title: 'USSD',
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
                          className={`flex items-center gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-navy-900 bg-navy-50 text-navy-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="text-sm font-medium">{opt.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="family-note"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Message for Patient / Hospital
                  </label>
                  <input
                    id="family-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g., Contribution towards medical procedure"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 whitespace-nowrap"
                  >
                    Complete Simulated Family Payment
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Remote Family Contribution"
        description={
          matchedBill
            ? `Send a simulated ${method} contribution of ${formatNaira(
                parsedAmount
              )} from ${payerName} towards ${matchedBill.patientName}’s bill (${
                matchedBill.invoiceRef
              }) at ${matchedBill.hospitalName}?`
            : ''
        }
        confirmLabel="Confirm Contribution"
        tone="teal"
        onConfirm={handleConfirmFamilyPayment}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
