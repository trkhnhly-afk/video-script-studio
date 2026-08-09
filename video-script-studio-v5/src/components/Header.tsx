import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Step } from '../types';

interface HeaderProps {
  currentStep: Step;
  onStepClick: (step: Step) => void;
  maxStepReached: Step;
}

export const Header: React.FC<HeaderProps> = ({ currentStep, onStepClick, maxStepReached }) => {
  const steps = [
    { num: 1 as Step, label: "Kịch bản", sub: "Ý tưởng & Nhân vật" },
    { num: 2 as Step, label: "Tham chiếu", sub: "Nhân vật & Môi trường" },
    { num: 3 as Step, label: "Prompt Cảnh", sub: "Khối A & Khối B" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-800 border-b border-slate-700 text-slate-100 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Brand Logo & Name */}
          <div className="flex items-center justify-between md:justify-start gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onStepClick(0)}>
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20 shrink-0">
                VS
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-semibold text-lg tracking-tight text-white">
                    Video Script Studio
                  </h1>
                  <span className="text-[10px] font-normal text-slate-400">
                    v2.0 Standalone
                  </span>
                </div>
                <p className="text-xs text-slate-400 hidden sm:block">Tạo kịch bản & prompt AI tự động</p>
              </div>
            </div>

            {/* Ready Status indicator on mobile */}
            <div className="md:hidden px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Gemini AI</span>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
            {/* Stepper Progress Bar */}
            {currentStep > 0 && (
              <nav className="flex items-center gap-3 sm:gap-6 bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-700/80">
                {steps.map((stepItem, index) => {
                  const isActive = currentStep === stepItem.num;
                  const isCompleted = maxStepReached > stepItem.num;
                  const isAccessible = stepItem.num <= maxStepReached;

                  return (
                    <React.Fragment key={stepItem.num}>
                      {index > 0 && (
                        <div className={`w-6 sm:w-8 h-[2px] ${isCompleted || isActive ? 'bg-indigo-500' : 'bg-slate-700'}`} />
                      )}
                      <button
                        onClick={() => isAccessible && onStepClick(stepItem.num)}
                        disabled={!isAccessible}
                        className={`flex flex-col items-center group transition-all ${
                          isActive
                            ? "text-indigo-400 font-semibold"
                            : isCompleted
                            ? "text-slate-300 hover:text-white"
                            : "text-slate-500 cursor-not-allowed opacity-50"
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs mb-1 font-medium transition-all ${
                            isActive
                              ? "border-indigo-500 bg-indigo-500/20 text-indigo-400"
                              : isCompleted
                              ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                              : "border-slate-500 text-slate-400"
                          }`}
                        >
                          {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : stepItem.num}
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-widest hidden sm:inline">
                          {stepItem.label}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </nav>
            )}

            {/* Ready Status Badge on Desktop */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Gemini AI Ready</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
