'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export interface WizardStep {
  id: number;
  label: string;
  description?: string;
}

interface StepWizardProps {
  steps: WizardStep[];
  currentStep: number;
  className?: string;
}

export function StepWizard({ steps, currentStep, className }: StepWizardProps) {
  return (
    <nav className={cn('w-full', className)} aria-label="Progress">
      {/* Desktop — horizontal stepper */}
      <ol className="hidden md:flex items-center w-full">
        {steps.map((step, idx) => {
          const isCompleted = step.id < currentStep;
          const isCurrent   = step.id === currentStep;
          const isUpcoming  = step.id > currentStep;
          const isLast      = idx === steps.length - 1;

          return (
            <li key={step.id} className={cn('flex items-center', !isLast && 'flex-1')}>
              {/* Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'step-circle w-9 h-9 text-sm',
                    isCompleted && 'bg-brand-600 border-brand-600 text-white',
                    isCurrent   && 'bg-white border-brand-600 text-brand-600 shadow-glow-sm',
                    isUpcoming  && 'bg-white border-slate-300 text-slate-400',
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step.id}
                </div>
                <div className="mt-1.5 text-center">
                  <span className={cn(
                    'text-xs font-medium whitespace-nowrap',
                    isCurrent   ? 'text-brand-700' : 'text-slate-500'
                  )}>
                    {step.label}
                  </span>
                </div>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className={cn(
                  'step-line mx-2 mb-5',
                  isCompleted ? 'bg-brand-500' : 'bg-slate-200'
                )} />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile — progress bar + label */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-900">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-sm text-brand-600 font-medium">
            {steps.find(s => s.id === currentStep)?.label}
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-600 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>
      </div>
    </nav>
  );
}

/* ── Mini inline step counter (for mobile header) ── */
export function StepCounter({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center">
        {current}
      </div>
      <div>
        <div className="text-xs text-slate-500">Step {current} of {total}</div>
        <div className="text-sm font-semibold text-slate-900">{label}</div>
      </div>
    </div>
  );
}
