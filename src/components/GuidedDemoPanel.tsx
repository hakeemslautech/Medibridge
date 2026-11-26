import { ChevronLeft, ChevronRight, Presentation, X } from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import { GUIDED_DEMO_STEPS, ROLE_METADATA } from '../data/demoData';

export function GuidedDemoPanel() {
  const {
    guidedDemoOpen,
    guidedStepIndex,
    goToGuidedStep,
    closeGuidedDemo,
  } = useMediBridge();

  if (!guidedDemoOpen) return null;

  const step = GUIDED_DEMO_STEPS[guidedStepIndex];
  const isFirst = guidedStepIndex === 0;
  const isLast = guidedStepIndex === GUIDED_DEMO_STEPS.length - 1;

  return (
    <section
      aria-label="Guided Presentation Mode"
      className="no-print border-b border-navy-800 bg-navy-900 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-teal-300">
              <Presentation className="h-4 w-4 shrink-0" />
              <span className="font-semibold">
                Guided Demo · Step {step.id} of {GUIDED_DEMO_STEPS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">
                Active Role: {ROLE_METADATA[step.role].label} ({ROLE_METADATA[step.role].actorName})
              </span>
            </div>

            <h2 className="text-base font-semibold text-white">{step.title}</h2>
            <p className="text-sm text-slate-200 leading-relaxed">{step.problemOrContext}</p>
            <div className="rounded-lg border border-navy-700 bg-navy-950/60 px-3.5 py-2.5 text-xs leading-relaxed text-slate-100">
              <span className="font-semibold text-teal-300">Presenter Action: </span>
              {step.actionGuide}
            </div>
            <p className="text-xs text-slate-300">
              <span className="font-medium text-white">Key Takeaway: </span>
              {step.keyTakeaway}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isFirst}
                onClick={() => goToGuidedStep(guidedStepIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800 px-3 py-2 text-xs font-medium text-white hover:bg-navy-700 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              {!isLast ? (
                <button
                  type="button"
                  onClick={() => goToGuidedStep(guidedStepIndex + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-500 whitespace-nowrap shrink-0"
                >
                  <span>Next Step</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closeGuidedDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-500 whitespace-nowrap shrink-0"
                >
                  <span>Finish Guided Demo</span>
                </button>
              )}
              <button
                type="button"
                onClick={closeGuidedDemo}
                className="rounded-lg border border-navy-700 p-2 text-slate-300 hover:bg-navy-800 hover:text-white"
                aria-label="Exit guided presentation mode"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1">
              {GUIDED_DEMO_STEPS.map((item, idx) => {
                const active = idx === guidedStepIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToGuidedStep(idx)}
                    title={item.title}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-navy-900'
                        : 'bg-navy-800 text-slate-300 hover:bg-navy-700 hover:text-white'
                    }`}
                  >
                    {item.id}. {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
