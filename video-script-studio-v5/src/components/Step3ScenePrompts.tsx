import React, { useState } from 'react';
import { Film, Image as ImageIcon, Video, Copy, Check, RotateCcw, Layers, Sparkles, AlertCircle } from 'lucide-react';
import { PromptCard } from './PromptCard';
import { ProjectData } from '../types';

interface Step3Props {
  projectData: ProjectData;
  onUpdateProjectData: (newData: ProjectData) => void;
  onResetProject: () => void;
  onGenerateScenePrompts: () => Promise<void>;
  onGoToStep1?: () => void;
  isScriptModifiedAfterGenerate?: boolean;
  isLoading: boolean;
}

export const Step3ScenePrompts: React.FC<Step3Props> = ({
  projectData,
  onUpdateProjectData,
  onResetProject,
  onGenerateScenePrompts,
  onGoToStep1,
  isScriptModifiedAfterGenerate = false,
  isLoading,
}) => {
  const [copiedAll, setCopiedAll] = useState(false);

  // Combine all video prompts sequentially for UI DISPLAY (Vietnamese)
  const allVideoPromptsMergedVi = (projectData.scenePrompts || [])
    .map((sp, idx) => {
      const label =
        idx === 0
          ? `[Ảnh tham chiếu 1 — mở đầu | ${sp.sceneTitle}]`
          : `[Ảnh tham chiếu ${sp.sceneNumber} — tiếp nối cảnh trước | ${sp.sceneTitle}]`;
      return `${label}\n${sp.videoPromptVi || sp.videoPrompt}`;
    })
    .join('\n\n');

  // Combine all video prompts sequentially for COPY BUTTON (English)
  const allVideoPromptsMergedEn = (projectData.scenePrompts || [])
    .map((sp, idx) => {
      const label =
        idx === 0
          ? `[Ảnh tham chiếu 1 — mở đầu | ${sp.sceneTitle}]`
          : `[Ảnh tham chiếu ${sp.sceneNumber} — tiếp nối cảnh trước | ${sp.sceneTitle}]`;
      return `${label}\n${sp.videoPrompt}`;
    })
    .join('\n\n');

  const handleCopyAllVideoPrompts = async () => {
    try {
      await navigator.clipboard.writeText(allVideoPromptsMergedEn);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch (err) {
      console.error('Failed to copy all video prompts: ', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 pb-28 space-y-8">
      {/* Script Modified Warning Banner */}
      {isScriptModifiedAfterGenerate && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-300 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>⚠️ Kịch bản ở Tab 1 đã thay đổi — nội dung dưới đây có thể chưa cập nhật theo, nhấn 'Tạo lại theo kịch bản mới' nếu cần đồng bộ.</span>
          </div>
          <button
            onClick={onGenerateScenePrompts}
            disabled={isLoading}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs shrink-0 transition-all shadow-md disabled:opacity-50"
          >
            {isLoading ? 'Đang tạo lại...' : 'Tạo lại theo kịch bản mới'}
          </button>
        </div>
      )}

      {/* Page Header Intro */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Bước 3 — Prompt Ảnh Khởi Đầu & Prompt Video Từng Cảnh
            </h2>
            <p className="text-xs text-slate-400">
              Mỗi cảnh được chia làm 2 khối riêng biệt: Khối A (tạo ảnh mở đầu) và Khối B (tạo chuyển động video từ ảnh).
            </p>
          </div>
        </div>

        {/* Workflow Guide */}
        <div className="mt-4 p-3.5 bg-slate-900/60 rounded-xl border border-slate-700 text-xs text-slate-300 space-y-1.5">
          <div className="font-semibold text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quy trình sử dụng chuẩn:</span>
          </div>
          <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1">
            <li>
              <strong className="text-white">Bước 3.1:</strong> Sao chép <span className="text-indigo-400 font-semibold">Khối A (Prompt ảnh khởi đầu)</span> dán vào công cụ tạo ảnh (Midjourney, Ideogram...) để tạo ra ảnh khung hình đầu tiên.
            </li>
            <li>
              <strong className="text-white">Bước 3.2:</strong> Tải bức ảnh vừa tạo lên công cụ video AI (Kling, Runway, Luma, Pika...), sau đó sao chép <span className="text-amber-400 font-semibold">Khối B (Prompt video)</span> dán vào ô mô tả chuyển động.
            </li>
          </ol>
        </div>
      </div>

      {/* Scene Prompts List */}
      {projectData.scenePrompts && projectData.scenePrompts.length > 0 ? (
        <div className="space-y-6">
          {projectData.scenePrompts.map((sp, idx) => (
            <div
              key={idx}
              className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg space-y-4 hover:border-slate-600 transition-colors"
            >
              {/* Scene Header with Title and Location/Characters */}
              <div className="border-b border-slate-700/80 pb-3.5 space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                    {sp.sceneNumber < 10 ? `0${sp.sceneNumber}` : sp.sceneNumber}
                  </span>
                  <h3 className="font-bold text-slate-100 text-base sm:text-lg tracking-tight">{sp.sceneTitle}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-300 pl-11">
                  <div className="flex items-center gap-1.5">
                    <span>📍</span>
                    <span className="font-medium text-slate-400">Địa điểm:</span>
                    <span className="font-semibold text-slate-100">{sp.location || 'N/A'}</span>
                  </div>
                  {sp.charactersPresent && sp.charactersPresent.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span>👥</span>
                      <span className="font-medium text-slate-400">Nhân vật:</span>
                      <span className="font-semibold text-purple-300">{sp.charactersPresent.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Block A & Block B Container */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Khối A — Prompt ảnh khởi đầu */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                    <ImageIcon className="w-4 h-4" />
                    <span>Khối A — Prompt Ảnh Khởi Đầu Cảnh</span>
                  </div>
                  <PromptCard
                    title="Prompt tạo ảnh tĩnh mở đầu cảnh"
                    subtitle="Đã tự bao gồm mô tả ngoại hình + bối cảnh + tư thế mở đầu"
                    promptText={sp.initialFramePrompt}
                    displayText={sp.initialFramePromptVi}
                    badge="Khối A (Image)"
                    badgeColor="indigo"
                    copyLabel="Sao chép prompt ảnh"
                  />
                </div>

                {/* Khối B — Prompt video */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                    <Video className="w-4 h-4" />
                    <span>Khối B — Prompt Video Của Cảnh</span>
                  </div>
                  <PromptCard
                    title="Prompt dán kèm ảnh vào AI Video (Image-to-Video)"
                    subtitle="Tả diễn biến hành động liền mạch • Không lặp lại ngoại hình • Đúng thoại"
                    promptText={sp.videoPrompt}
                    displayText={sp.videoPromptVi}
                    badge="Khối B (Video)"
                    badgeColor="amber"
                    copyLabel="Sao chép prompt video"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center text-slate-400 bg-slate-800 border border-slate-700 rounded-2xl shadow-lg">
          Đang tạo bộ prompt cảnh...
        </div>
      )}

      {/* Merged Video Prompts Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                Video đa ảnh tham chiếu (xem liền mạch toàn bộ cảnh)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Toàn bộ prompt Khối B nối tiếp theo thứ tự — dùng để rà soát tính liên tục giữa các cảnh, hoặc dán cho công cụ AI video hỗ trợ nạp nhiều ảnh tham chiếu theo thứ tự trong một lần tạo
              </p>
            </div>
          </div>

          <button
            onClick={handleCopyAllVideoPrompts}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              copiedAll
                ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
            }`}
          >
            {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedAll ? 'Đã sao chép tất cả!' : 'Sao chép toàn bộ'}</span>
          </button>
        </div>

        <div className="p-4 bg-slate-900/50 border border-slate-700 rounded-xl text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap select-all max-h-96 overflow-y-auto">
          {allVideoPromptsMergedVi}
        </div>
      </div>

      {/* Final Reset Button */}
      <div className="pt-4 flex justify-center">
        <button
          onClick={onResetProject}
          className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/30 text-white font-bold text-sm shadow-lg shadow-emerald-900/20 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>BẮT ĐẦU DỰ ÁN MỚI</span>
        </button>
      </div>
    </div>
  );
};
