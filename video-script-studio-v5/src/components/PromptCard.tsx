import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface PromptCardProps {
  title: string;
  subtitle?: string;
  promptText: string;
  displayText?: string;
  badge?: string;
  badgeColor?: 'blue' | 'purple' | 'emerald' | 'amber' | 'indigo';
  className?: string;
  copyLabel?: string;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  title,
  subtitle,
  promptText,
  displayText,
  badge,
  badgeColor = 'purple',
  className = '',
  copyLabel = 'Sao chép prompt',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const badgeColorClasses = {
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  };

  return (
    <div className={`bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg transition-all hover:border-slate-600 ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-slate-100 text-sm">{title}</h4>
          {badge && (
            <span className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-md border ${badgeColorClasses[badgeColor]}`}>
              {badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all shadow-md ${
              copied
                ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Đã sao chép!' : copyLabel}</span>
          </button>
        </div>
      </div>

      {subtitle && <p className="text-xs text-slate-400 mb-3">{subtitle}</p>}

      {/* Prompt Text Box */}
      <div className="relative group">
        <div className="p-3.5 bg-slate-900/50 border border-slate-700 rounded-lg text-[11px] leading-relaxed text-slate-300 font-sans whitespace-pre-wrap select-all">
          {displayText || promptText}
        </div>
      </div>
    </div>
  );
};

