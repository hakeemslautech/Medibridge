import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Printer,
  Send,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../ConfirmDialog';
import { useMediBridge } from '../../context/MediBridgeContext';
import { AssistanceStatus, PaymentTransaction } from '../../types/medibridge';
import { formatDateTime, formatNaira } from '../../utils/formatters';

type FilterType = 'all' | 'pending' | 'approved' | 'disbursed' | 'rejected';

export function SponsorDashboardView() {
  const {
    state,
    reviewAssistanceRequest,
    disburseAssistance,
    setActiveReceipt,
  } = useMediBridge();

  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedId, setSelectedId] = useState<string>(
    state.assistanceRequests[0]?.id || ''
  );
  const [decisionNote, setDecisionNote] = useState<string>(
    'Verified hospital invoice and patient care summary. Approved for support.'
  );
  const [approvedAmountInput, setApprovedAmountInput] = useState<string>('');
  const [actionError, setActionError] = useState<string>('');
  const [disburseTargetId, setDisburseTargetId] = useState<string | null>(null);
  const [lastDisbursedTx, setLastDisbursedTx] = useState<PaymentTransaction | null>(
    null
  );

  const filteredRequests = state.assistanceRequests.filter((req) => {
    if (filter === 'pending') return req.status === AssistanceStatus.PENDING;
    if (filter === 'approved') return req.status === AssistanceStatus.APPROVED;
    if (filter === 'disbursed') return req.status === AssistanceStatus.DISBURSED;
    if (filter === 'rejected') return req.status === AssistanceStatus.REJECTED;
    return true;
  });

  const selectedReq =
    filteredRequests.find((r) => r.id === selectedId) ||
    filteredRequests[0] ||
    state.assistanceRequests[0];

  const associatedBill = selectedReq
    ? state.bills.find((b) => b.id === selectedReq.billId)
    : undefined;

  const pendingCount = state.assistanceRequests.filter(
    (r) => r.status === AssistanceStatus.PENDING
  ).length;
  const approvedAwaitingCount = state.assistanceRequests.filter(
    (r) => r.status === AssistanceStatus.APPROVED
  ).length;
  const totalDisbursed = state.assistanceRequests
    .filter((r) => r.status === AssistanceStatus.DISBURSED)
    .reduce((sum, r) => sum + (r.approvedAmount ?? r.requestedAmount), 0);

  const handleSelectRequest = (reqId: string, requestedAmount: number) => {
    setSelectedId(reqId);
    setApprovedAmountInput(String(requestedAmount));
    setActionError('');
  };

  const handleReview = (decision: 'approve' | 'reject') => {
    if (!selectedReq) return;
    setActionError('');

    const parsedApproved = approvedAmountInput
      ? Number(approvedAmountInput)
      : selectedReq.requestedAmount;

    const res = reviewAssistanceRequest(
      selectedReq.id,
      decision,
      decisionNote,
      parsedApproved
    );
    if (!res.ok) {
      setActionError(res.error || 'Could not update request.');
    }
  };

  const handleConfirmDisbursement = () => {
    if (!disburseTargetId) return;
    const res = disburseAssistance(disburseTargetId);
    setDisburseTargetId(null);
    if (!res.ok) {
      setActionError(res.error || 'Could not record simulated disbursement.');
      return;
    }
    if (res.data) {
      setLastDisbursedTx(res.data);
    }
  };

  const disburseTarget = disburseTargetId
    ? state.assistanceRequests.find((r) => r.id === disburseTargetId)
    : undefined;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-teal-700">
          Verified Financial Sponsor · CareBridge Health Fund (Demo)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
          Financial Assistance Review & Disbursement
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Review patient support requests, record approval decisions, and issue simulated
          disbursements directly to partner hospital invoices.
        </p>
      </div>

      {/* Governance Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
        <div>
          <span className="font-semibold text-navy-900">Two-Step Disbursement Rule: </span>
          Approving a request does not mark a hospital bill as paid. The patient’s outstanding
          balance only updates after you click{' '}
          <span className="font-medium text-teal-700">Record Simulated Disbursement</span>.
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Pending Review</p>
          <p className="mt-2 font-mono text-2xl font-bold text-navy-900 tabular-nums">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Requests awaiting sponsor decision</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Approved (Awaiting Disbursement)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {approvedAwaitingCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Committed, not yet credited to bill</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Disbursed (Simulated)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
            {formatNaira(totalDisbursed)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Settled directly to hospital invoices</p>
        </div>
      </div>

      {lastDisbursedTx && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-5 py-4 text-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-teal-700 shrink-0" />
            <div>
              <span className="font-semibold text-navy-900">
                Disbursement {lastDisbursedTx.transactionRef} completed:
              </span>{' '}
              {formatNaira(lastDisbursedTx.amount)} credited to {lastDisbursedTx.patientName}’s
              invoice ({lastDisbursedTx.invoiceRef}). Remaining balance:{' '}
              <span className="font-mono font-semibold tabular-nums">
                {formatNaira(lastDisbursedTx.remainingBalanceAfter)}
              </span>
              .
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveReceipt(lastDisbursedTx)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Disbursement Receipt</span>
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 p-1 w-fit">
        {(
          [
            { id: 'all', label: 'All Requests' },
            { id: 'pending', label: 'Pending Review' },
            { id: 'approved', label: 'Approved' },
            { id: 'disbursed', label: 'Disbursed' },
            { id: 'rejected', label: 'Rejected' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === item.id
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Split View: Request Queue + Detail Review */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Queue */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-navy-900">
              Submitted Requests ({filteredRequests.length})
            </h2>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              No requests match the selected filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredRequests.map((req) => {
                const isSelected = selectedReq?.id === req.id;
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => handleSelectRequest(req.id, req.requestedAmount)}
                    className={`w-full px-5 py-4 text-left transition-colors ${
                      isSelected ? 'bg-navy-50' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-900">
                        {req.requestRef}
                      </span>
                      <span className="font-mono text-sm font-bold text-navy-900 tabular-nums">
                        {formatNaira(req.requestedAmount)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {req.patientName} · {req.invoiceRef}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                      {req.category}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
                      {req.status === AssistanceStatus.DISBURSED ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                      ) : req.status === AssistanceStatus.REJECTED ? (
                        <XCircle className="h-3.5 w-3.5 text-red-700" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      <span
                        className={
                          req.status === AssistanceStatus.DISBURSED
                            ? 'text-teal-700'
                            : req.status === AssistanceStatus.REJECTED
                              ? 'text-red-700'
                              : req.status === AssistanceStatus.APPROVED
                                ? 'text-navy-700'
                                : 'text-amber-700'
                        }
                      >
                        {req.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail Review Pane */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-6">
          {!selectedReq ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Select a request from the queue to inspect details.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-navy-900">
                      {selectedReq.requestRef}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Submitted {formatDateTime(selectedReq.submittedAt)}</span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-navy-900">
                    {selectedReq.patientName} — {selectedReq.category}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedReq.hospitalName} · Invoice {selectedReq.invoiceRef}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">Requested Support</p>
                  <p className="font-mono text-2xl font-bold text-navy-900 tabular-nums">
                    {formatNaira(selectedReq.requestedAmount)}
                  </p>
                </div>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold text-slate-500">
                  Patient Financial Justification
                </h3>
                <p className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
                  {selectedReq.reason}
                </p>
              </div>

              {associatedBill && (
                <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-3 text-sm">
                  <div>
                    <span className="text-xs text-slate-500">Total Hospital Bill</span>
                    <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                      {formatNaira(associatedBill.totalAmount)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Paid So Far</span>
                    <p className="mt-0.5 font-mono font-semibold text-teal-700 tabular-nums">
                      {formatNaira(associatedBill.amountPaid)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Current Balance Due</span>
                    <p className="mt-0.5 font-mono font-bold text-navy-900 tabular-nums">
                      {formatNaira(associatedBill.outstandingBalance)}
                    </p>
                  </div>
                </div>
              )}

              {selectedReq.status === AssistanceStatus.PENDING && (
                <div className="space-y-4 border-t border-slate-200 pt-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="sponsor-approved-amount"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Approved Amount (₦)
                      </label>
                      <input
                        id="sponsor-approved-amount"
                        type="number"
                        min={500}
                        max={
                          associatedBill?.outstandingBalance || selectedReq.requestedAmount
                        }
                        value={
                          approvedAmountInput || String(selectedReq.requestedAmount)
                        }
                        onChange={(e) => setApprovedAmountInput(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm font-semibold text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sponsor-note"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Sponsor Decision Note (Required)
                      </label>
                      <input
                        id="sponsor-note"
                        type="text"
                        value={decisionNote}
                        onChange={(e) => setDecisionNote(e.target.value)}
                        placeholder="Add verification or decision note..."
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => handleReview('reject')}
                      className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
                    >
                      Reject Request
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview('approve')}
                      className="rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
                    >
                      Approve Request (Commit Support)
                    </button>
                  </div>
                </div>
              )}

              {selectedReq.status === AssistanceStatus.APPROVED && (
                <div className="space-y-4 border-t border-slate-200 pt-5">
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-slate-800">
                    <p className="font-semibold text-navy-900">
                      Approved for{' '}
                      <span className="font-mono tabular-nums">
                        {formatNaira(
                          selectedReq.approvedAmount ?? selectedReq.requestedAmount
                        )}
                      </span>{' '}
                      — Pending Disbursement
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Note: {selectedReq.decisionNote}
                    </p>
                    <p className="mt-2 text-xs text-amber-800 font-medium">
                      The hospital invoice balance has not changed yet. Click below to simulate
                      disbursing funds to {selectedReq.hospitalName}.
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!associatedBill || associatedBill.outstandingBalance <= 0}
                      onClick={() => setDisburseTargetId(selectedReq.id)}
                      className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <Send className="h-4 w-4" />
                      <span>Record Simulated Disbursement</span>
                    </button>
                  </div>
                </div>
              )}

              {selectedReq.status === AssistanceStatus.DISBURSED && (
                <div className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-teal-800">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      Disbursed{' '}
                      {formatNaira(
                        selectedReq.approvedAmount ?? selectedReq.requestedAmount
                      )}{' '}
                      to {selectedReq.hospitalName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Disbursement Transaction Reference:{' '}
                    <span className="font-mono font-semibold text-navy-900">
                      {selectedReq.disbursementTxRef}
                    </span>
                  </p>
                  {selectedReq.decisionNote && (
                    <p className="text-xs text-slate-600">
                      Decision Note: {selectedReq.decisionNote}
                    </p>
                  )}
                </div>
              )}

              {selectedReq.status === AssistanceStatus.REJECTED && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 space-y-1">
                  <p className="font-semibold">Request Rejected</p>
                  {selectedReq.decisionNote && (
                    <p className="text-xs">Sponsor Note: {selectedReq.decisionNote}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(disburseTarget)}
        title="Record Simulated Sponsor Disbursement"
        description={
          disburseTarget
            ? `Disburse ${formatNaira(
                disburseTarget.approvedAmount ?? disburseTarget.requestedAmount
              )} directly to ${disburseTarget.hospitalName} for ${
                disburseTarget.patientName
              } (${disburseTarget.invoiceRef})? This will immediately reduce the outstanding hospital balance.`
            : ''
        }
        confirmLabel="Confirm Simulated Disbursement"
        tone="teal"
        onConfirm={handleConfirmDisbursement}
        onCancel={() => setDisburseTargetId(null)}
      />
    </div>
  );
}
