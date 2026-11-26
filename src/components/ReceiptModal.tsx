import { CheckCircle2, Printer, X } from 'lucide-react';
import { PaymentTransaction } from '../types/medibridge';
import { formatDateTime, formatNaira } from '../utils/formatters';
import { MediBridgeLogo } from './MediBridgeLogo';

interface ReceiptModalProps {
  transaction: PaymentTransaction | null;
  onClose: () => void;
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
    >
      <div className="print-only-container w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <span className="text-sm font-semibold text-navy-900">Digital Payment Receipt</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close receipt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <MediBridgeLogo />
              <p className="mt-2 text-xs text-slate-500">
                Healthcare should not wait for payment.
              </p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{transaction.status}</span>
              </div>
              <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                {transaction.transactionRef}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
            <p className="text-xs font-medium text-slate-500">Amount Paid</p>
            <p
              id="receipt-title"
              className="mt-1 font-mono text-3xl font-semibold text-navy-900 tabular-nums"
            >
              {formatNaira(transaction.amount)}
            </p>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">
              Remaining Invoice Balance: {formatNaira(transaction.remainingBalanceAfter)}
            </p>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="flex justify-between py-2.5 gap-4">
              <dt className="text-slate-500">Hospital</dt>
              <dd className="font-medium text-slate-900 text-right">{transaction.hospitalName}</dd>
            </div>
            <div className="flex justify-between py-2.5 gap-4">
              <dt className="text-slate-500">Patient Name</dt>
              <dd className="font-medium text-slate-900 text-right">{transaction.patientName}</dd>
            </div>
            <div className="flex justify-between py-2.5 gap-4">
              <dt className="text-slate-500">Invoice Reference</dt>
              <dd className="font-mono font-medium text-navy-900 text-right tabular-nums">
                {transaction.invoiceRef}
              </dd>
            </div>
            <div className="flex justify-between py-2.5 gap-4">
              <dt className="text-slate-500">Paid By</dt>
              <dd className="font-medium text-slate-900 text-right">
                {transaction.payerName} · {transaction.payerRole}
              </dd>
            </div>
            <div className="flex justify-between py-2.5 gap-4">
              <dt className="text-slate-500">Payment Channel</dt>
              <dd className="font-medium text-slate-900 text-right">{transaction.method}</dd>
            </div>
            <div className="flex justify-between py-2.5 gap-4">
              <dt className="text-slate-500">Date & Time</dt>
              <dd className="text-slate-900 text-right tabular-nums">
                {formatDateTime(transaction.timestamp)}
              </dd>
            </div>
            {transaction.note && (
              <div className="flex justify-between py-2.5 gap-4">
                <dt className="text-slate-500">Reference Note</dt>
                <dd className="text-slate-700 text-right max-w-xs">{transaction.note}</dd>
              </div>
            )}
          </dl>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
            Demonstration Receipt: Simulated transaction for prototype evaluation. Real Interswitch
            payment switching requires authorised sandbox credentials and technical approval.
          </div>
        </div>

        <div className="no-print flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
