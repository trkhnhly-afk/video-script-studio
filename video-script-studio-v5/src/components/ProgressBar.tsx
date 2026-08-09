import React from 'react';
import { Loader2, Sparkles, Cpu } from 'lucide-react';

interface ProgressBarProps {
  isLoading: boolean;
  progress: number;
  statusText: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  isLoading,
  progress,
  statusText,
}) => {
  if (!isLoading) return null;

  const currentPercent = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div className="sticky top-[61px] z-30 bg-slate-900/95 backdrop-blur-md border-b border-indigo-500/30 shadow-xl transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Spinner & Dynamic Message */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 shrink-0">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <Sparkles className="w-2.5 h-2.5 text-purple-300 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-indigo-300 truncate">
                {statusText || 'Đang kết nối Gemini AI xử lý...'}
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Cpu className="w-2.5 h-2.5 mr-1" /> AI Engine
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate">Hệ thống đang gọi Gemini AI & cấu trúc dữ liệu tự động</p>
          </div>
        </div>

        {/* Right: Percentage Counter */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-indigo-400 font-mono tracking-tight">
            {currentPercent}%
          </span>
        </div>
      </div>

      {/* Progress Track Bar */}
      <div className="w-full bg-slate-800 h-1.5 relative overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(129,140,248,0.8)]"
          style={{ width: `${currentPercent}%` }}
        />
      </div>
    </div>
  );
};
