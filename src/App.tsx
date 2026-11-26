import {
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FilePlus2,
  HandHeart,
  LayoutDashboard,
  Menu,
  Presentation,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { GuidedDemoPanel } from './components/GuidedDemoPanel';
import { MediBridgeLogo } from './components/MediBridgeLogo';
import { ReceiptModal } from './components/ReceiptModal';
import { AssistanceView } from './components/views/AssistanceView';
import { FamilyPaymentView } from './components/views/FamilyPaymentView';
import { HospitalDashboardView } from './components/views/HospitalDashboardView';
import { PatientDashboardView } from './components/views/PatientDashboardView';
import { PatientPayBillView } from './components/views/PatientPayBillView';
import { SafetyAndAboutView } from './components/views/SafetyAndAboutView';
import { SponsorDashboardView } from './components/views/SponsorDashboardView';
import { MediBridgeProvider, useMediBridge } from './context/MediBridgeContext';
import { ROLE_METADATA } from './data/demoData';
import { NavSection, UserRole } from './types/medibridge';

interface NavItem {
  section: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  [UserRole.PATIENT]: [
    { section: NavSection.DASHBOARD, label: 'Patient Dashboard', icon: LayoutDashboard },
    { section: NavSection.PAY_BILL, label: 'Pay Hospital Bill', icon: CreditCard },
    { section: NavSection.ASSISTANCE, label: 'Assistance & Plans', icon: HandHeart },
    { section: NavSection.SAFETY_TRUST, label: 'Safety & Trust', icon: ShieldCheck },
  ],
  [UserRole.FAMILY]: [
    { section: NavSection.FAMILY_PAY, label: 'Remote Family Pay', icon: Users },
    { section: NavSection.SAFETY_TRUST, label: 'Safety & Trust', icon: ShieldCheck },
  ],
  [UserRole.HOSPITAL]: [
    { section: NavSection.DASHBOARD, label: 'Hospital Overview', icon: LayoutDashboard },
    { section: NavSection.HOSPITAL_BILLS, label: 'Create New Bill', icon: FilePlus2 },
    {
      section: NavSection.HOSPITAL_TRANSACTIONS,
      label: 'Transaction Ledger',
      icon: ReceiptText,
    },
    {
      section: NavSection.HOSPITAL_INSTALMENTS,
      label: 'Instalment Requests',
      icon: CalendarClock,
    },
    { section: NavSection.SAFETY_TRUST, label: 'Safety & Trust', icon: ShieldCheck },
  ],
  [UserRole.SPONSOR]: [
    { section: NavSection.SPONSOR_QUEUE, label: 'Sponsor Queue', icon: HandHeart },
    { section: NavSection.SAFETY_TRUST, label: 'Safety & Trust', icon: ShieldCheck },
  ],
};

const SECTION_TITLES: Record<NavSection, string> = {
  [NavSection.DASHBOARD]: 'Dashboard',
  [NavSection.PAY_BILL]: 'Pay Hospital Bill',
  [NavSection.FAMILY_PAY]: 'Remote Family Payment',
  [NavSection.ASSISTANCE]: 'Financial Assistance & Instalments',
  [NavSection.HOSPITAL_BILLS]: 'Create Hospital Bill',
  [NavSection.HOSPITAL_TRANSACTIONS]: 'Transaction Ledger',
  [NavSection.HOSPITAL_INSTALMENTS]: 'Instalment Arrangements',
  [NavSection.SPONSOR_QUEUE]: 'Assistance Review Queue',
  [NavSection.SAFETY_TRUST]: 'Safety, Privacy & Trust',
};

function MediBridgeShell() {
  const {
    activeRole,
    activeSection,
    setRole,
    setActiveSection,
    openGuidedDemo,
    guidedDemoOpen,
    resetDemoData,
    activeReceipt,
    setActiveReceipt,
    toast,
    clearToast,
  } = useMediBridge();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const navItems = ROLE_NAV_ITEMS[activeRole];
  const roleInfo = ROLE_METADATA[activeRole];

  const handleSelectRole = (role: UserRole) => {
    setRole(role);
    setMobileMenuOpen(false);
  };

  const handleSelectNav = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const renderActiveView = () => {
    if (activeSection === NavSection.SAFETY_TRUST) {
      return <SafetyAndAboutView />;
    }

    switch (activeRole) {
      case UserRole.PATIENT:
        if (activeSection === NavSection.PAY_BILL) return <PatientPayBillView />;
        if (activeSection === NavSection.ASSISTANCE) return <AssistanceView />;
        return <PatientDashboardView />;

      case UserRole.FAMILY:
        return <FamilyPaymentView />;

      case UserRole.HOSPITAL:
        return <HospitalDashboardView />;

      case UserRole.SPONSOR:
        return <SponsorDashboardView />;

      default:
        return <PatientDashboardView />;
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div className="space-y-6 p-5">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <div>
            <MediBridgeLogo />
            <p className="mt-1.5 text-xs text-slate-500">
              Healthcare should not wait for payment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Demo Role Selector */}
        <div className="space-y-2 border-t border-slate-200 pt-5">
          <p className="text-xs font-semibold text-slate-500">Demo Role Selector</p>
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                {
                  role: UserRole.PATIENT,
                  icon: UserRound,
                  name: 'Patient',
                  sub: 'Amina Bello',
                },
                {
                  role: UserRole.FAMILY,
                  icon: Users,
                  name: 'Family Member',
                  sub: 'Tunde Bello',
                },
                {
                  role: UserRole.HOSPITAL,
                  icon: Building2,
                  name: 'Hospital Staff',
                  sub: 'Unity Medical Centre',
                },
                {
                  role: UserRole.SPONSOR,
                  icon: HandHeart,
                  name: 'Financial Sponsor',
                  sub: 'CareBridge Fund',
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const selected = activeRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleSelectRole(item.role)}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-teal-300' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.name}</div>
                    <div
                      className={`text-xs truncate ${
                        selected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {item.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Role Navigation */}
        <nav aria-label="Primary Navigation" className="space-y-1 border-t border-slate-200 pt-5">
          <p className="mb-2 text-xs font-semibold text-slate-500">Workspace</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.section;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => handleSelectNav(item.section)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-teal-700' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Trust Note */}
      <div className="border-t border-slate-200 p-5 text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-navy-900">Demonstration Environment</p>
        <p className="leading-relaxed">
          All patient records and payments are fictional simulations stored locally in your
          browser.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:block lg:w-68 lg:shrink-0">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full overflow-y-auto bg-white">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (3-zone clean contract) */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="font-semibold text-navy-900 whitespace-nowrap">
                {roleInfo.label}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="text-slate-600 truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo Data</span>
              <span className="sm:hidden">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => openGuidedDemo(0)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                guidedDemoOpen
                  ? 'bg-teal-700 text-white'
                  : 'bg-navy-900 text-white hover:bg-navy-800'
              }`}
            >
              <Presentation className="h-3.5 w-3.5" />
              <span>Start Guided Demo</span>
            </button>
          </div>
        </header>

        {/* Guided Presentation Panel */}
        <GuidedDemoPanel />

        {/* Toast Banner */}
        {toast && (
          <div className="no-print mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6">
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
                toast.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : toast.type === 'info'
                    ? 'border-slate-200 bg-white text-slate-800'
                    : 'border-teal-200 bg-teal-50 text-teal-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={clearToast}
                className="rounded p-1 hover:bg-black/5"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="no-print mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {renderActiveView()}
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-slate-700">
              Student Concept Prototype | Interswitch Discovery Series, LAUTECH
            </span>
            <span>
              Simulated healthcare payment coordination demo · Not a clinical system · Real
              Interswitch integration requires authorised sandbox credentials
            </span>
          </div>
        </footer>
      </div>

      {/* Printable Receipt Modal */}
      <ReceiptModal
        transaction={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />

      {/* Reset Demo Confirmation */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demonstration Data?"
        description="This restores Amina Bello’s original ₦185,000 invoice (MB-2026-001), resets sample transactions, and restores the pending sponsor assistance and instalment requests."
        confirmLabel="Reset Demo Data"
        tone="navy"
        onConfirm={() => {
          setResetConfirmOpen(false);
          resetDemoData();
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MediBridgeProvider>
      <MediBridgeShell />
    </MediBridgeProvider>
  );
}
