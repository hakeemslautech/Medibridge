import { HeartPulse, LockKeyhole, ShieldCheck, Users } from 'lucide-react';
import { useMediBridge } from '../../context/MediBridgeContext';
import { NavSection, UserRole } from '../../types/medibridge';

export function SafetyAndAboutView() {
  const { setRole, openGuidedDemo } = useMediBridge();

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-teal-700">
          Platform Principles · Safety, Privacy & Trust
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900">
          Healthcare should not wait for payment.
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          MediBridge is a healthcare payment coordination and financial assistance prototype
          designed to connect patients, remote family members, hospitals, and verified
          sponsors around transparent, auditable hospital billing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-navy-900">
            <HeartPulse className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold">Not a Clinical Decision System</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            MediBridge does not diagnose patients, prescribe medication, or determine clinical
            eligibility. All medical care remains strictly under qualified hospital clinicians.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-navy-900">
            <ShieldCheck className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold">Emergency Care Comes First</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Emergency medical attention must never be delayed because of upfront payment
            barriers. MediBridge separates clinical stabilization from multi-party payment
            coordination.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-navy-900">
            <Users className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold">Four-Party Coordination</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Patients, remote family contributors, hospital billing desks, and verified
            financial sponsors share one consistent ledger—reducing cash-handling friction and
            billing ambiguity.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-navy-900">
            <LockKeyhole className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold">Simulated Prototype Boundaries</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            All patient profiles, invoices, and transactions are fictional demonstration data
            persisted locally in your browser. No real card details or live funds are
            processed; a production Interswitch integration requires authorised sandbox
            credentials and technical approval.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-6">
        <button
          type="button"
          onClick={() => openGuidedDemo(1)}
          className="rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
        >
          Continue Guided Walkthrough
        </button>
        <button
          type="button"
          onClick={() => setRole(UserRole.PATIENT, NavSection.DASHBOARD)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          Go to Amina Bello’s Dashboard
        </button>
        <button
          type="button"
          onClick={() => setRole(UserRole.FAMILY, NavSection.FAMILY_PAY)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          Try Remote Family Payment
        </button>
      </div>
    </div>
  );
}
