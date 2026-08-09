import React, { useState } from 'react';
import { Palette, Maximize, CheckCircle2, ArrowRight, Users, User, MapPin, AlertCircle } from 'lucide-react';
import { PromptCard } from './PromptCard';
import { EnvironmentPrompt, IndividualCharacterPrompt, ProjectData } from '../types';
import { VISUAL_STYLES, ASPECT_RATIOS } from '../data/samples';

interface Step2Props {
  projectData: ProjectData;
  onUpdateProjectData: (newData: ProjectData) => void;
  onGenerateReferencePrompts: (style: string, aspectRatio: '9:16' | '16:9' | '1:1' | '4:3') => Promise<void>;
  onNextStep: () => void;
  onGoToStep1?: () => void;
  isScriptModifiedAfterGenerate?: boolean;
  isLoading: boolean;
}

export const Step2ReferencePrompts: React.FC<Step2Props> = ({
  projectData,
  onUpdateProjectData,
  onGenerateReferencePrompts,
  onNextStep,
  onGoToStep1,
  isScriptModifiedAfterGenerate = false,
  isLoading,
}) => {
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [showRatioModal, setShowRatioModal] = useState(false);

  // Handle Style Change
  const handleSelectStyle = async (newStyle: string) => {
    setShowStyleModal(false);
    onUpdateProjectData({ ...projectData, style: newStyle });
    await onGenerateReferencePrompts(newStyle, projectData.aspectRatio);
  };

  // Handle Aspect Ratio Change
  const handleSelectRatio = async (newRatio: '9:16' | '16:9' | '1:1' | '4:3') => {
    setShowRatioModal(false);
    onUpdateProjectData({ ...projectData, aspectRatio: newRatio });
    await onGenerateReferencePrompts(projectData.style, newRatio);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 pb-28 space-y-6">
      {/* Script Modified Warning Banner */}
      {isScriptModifiedAfterGenerate && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-300 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>⚠️ Kịch bản ở Tab 1 đã thay đổi — nội dung dưới đây có thể chưa cập nhật theo, nhấn 'Tạo lại theo kịch bản mới' nếu cần đồng bộ.</span>
          </div>
          <button
            onClick={() => onGenerateReferencePrompts(projectData.style, projectData.aspectRatio)}
            disabled={isLoading}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs shrink-0 transition-all shadow-md disabled:opacity-50"
          >
            {isLoading ? 'Đang tạo lại...' : 'Tạo lại theo kịch bản mới'}
          </button>
        </div>
      )}

      {/* Settings Bar (Style & Aspect Ratio) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Style selection display */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-widest">Phong cách hình ảnh:</span>
            <span className="text-sm font-bold text-slate-100">{projectData.style || "Hiện thực (mặc định)"}</span>
          </div>
          <button
            onClick={() => setShowStyleModal(true)}
            className="ml-2 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold border border-slate-600 transition-colors"
          >
            Đổi phong cách
          </button>
        </div>

        {/* Aspect Ratio selection display */}
        <div className="flex items-center gap-3 border-t md:border-t-0 md:border-l border-slate-700 pt-3 md:pt-0 md:pl-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
            <Maximize className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-widest">Tỉ lệ khung hình:</span>
            <span className="text-sm font-bold text-slate-100">{projectData.aspectRatio}</span>
          </div>
          <button
            onClick={() => setShowRatioModal(true)}
            className="ml-2 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold border border-slate-600 transition-colors"
          >
            Đổi tỉ lệ
          </button>
        </div>
      </div>

      {/* 1. Character Reference Prompt Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                Prompt ảnh mẫu nhân vật (Character Reference Prompt)
              </h3>
              <p className="text-xs text-slate-400">
                Gộp tất cả nhân vật trong một ảnh tham chiếu góc đứng trung lập, nền trắng trơn, phục vụ khóa tạo hình.
              </p>
            </div>
          </div>
        </div>

        <PromptCard
          title="Tất cả nhân vật (Ảnh gộp tham chiếu)"
          subtitle="Tư thế trung lập • Nền trắng trơn • Không sản phẩm • Không chữ"
          promptText={projectData.characterReferencePrompt || "Đang khởi tạo prompt nhân vật..."}
          displayText={projectData.characterReferencePromptVi}
          badge="Character Ref"
          badgeColor="purple"
        />
      </div>

      {/* 1B. Individual Character Reference Prompts Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                Prompt ảnh mẫu riêng cho từng nhân vật (Individual Character Prompts)
              </h3>
              <p className="text-xs text-slate-400">
                Liệt kê prompt tham chiếu tạo hình riêng cho mỗi nhân vật theo hồ sơ ngoại hình.
              </p>
            </div>
          </div>
        </div>

        {projectData.individualCharacterPrompts && projectData.individualCharacterPrompts.length > 0 ? (
          <div className="space-y-4">
            {projectData.individualCharacterPrompts.map((indivItem, idx) => {
              const charKey = indivItem.characterId || indivItem.characterName || `char_${idx}`;
              return (
                <div key={charKey} className="bg-slate-900/50 border border-slate-700/80 rounded-xl p-4 space-y-3">
                  <PromptCard
                    title={`Nhân vật: ${indivItem.characterName}`}
                    subtitle="Tham chiếu cá nhân • Tư thế đứng trung lập • Nền trắng trơn • Không chữ"
                    promptText={indivItem.prompt}
                    displayText={indivItem.promptVi}
                    badge={`Ref: ${indivItem.characterName}`}
                    badgeColor="indigo"
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-700">
            Prompt ảnh riêng cho từng nhân vật sẽ tự động xuất hiện tại đây sau khi sinh prompt tham chiếu.
          </div>
        )}
      </div>

      {/* 2. Environment Reference Prompts Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                Prompt ảnh môi trường (Environment Reference Prompts)
              </h3>
              <p className="text-xs text-slate-400">
                Mỗi địa điểm duy nhất có 1 prompt bối cảnh: Không người • Không động vật • Đúng phong cách {projectData.style}.
              </p>
            </div>
          </div>
        </div>

        {projectData.environmentPrompts && projectData.environmentPrompts.length > 0 ? (
          <div className="space-y-4">
            {projectData.environmentPrompts.map((envItem, idx) => (
              <div key={envItem.id || idx} className="bg-slate-900/50 border border-slate-700/80 rounded-xl p-4 space-y-3">
                <PromptCard
                  title={`Địa điểm: ${envItem.location}`}
                  subtitle={`Bối cảnh góc rộng • Không người • Tỉ lệ ${projectData.aspectRatio}`}
                  promptText={envItem.prompt}
                  displayText={envItem.promptVi}
                  badge="Environment Ref"
                  badgeColor="emerald"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center text-slate-500 text-xs bg-slate-900/50 rounded-xl border border-slate-700">
            Đang khởi tạo prompt môi trường cho các địa điểm trong kịch bản...
          </div>
        )}
      </div>


      {/* Modal Change Style */}
      {showStyleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-100 text-base">Chọn phong cách hình ảnh</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto p-1">
              {VISUAL_STYLES.map((styleOpt) => (
                <button
                  key={styleOpt.id}
                  onClick={() => handleSelectStyle(styleOpt.id)}
                  className={`text-left p-3 rounded-xl border text-xs transition-all ${
                    projectData.style === styleOpt.id
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 font-bold'
                      : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <div className="font-semibold mb-0.5">{styleOpt.name}</div>
                  <div className="text-[10px] text-slate-400 line-clamp-1">{styleOpt.promptTag}</div>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowStyleModal(false)}
                className="px-4 py-2 bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Change Aspect Ratio */}
      {showRatioModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-100 text-base">Chọn tỉ lệ khung hình</h3>
            <div className="space-y-2">
              {ASPECT_RATIOS.map((ratioOpt) => (
                <button
                  key={ratioOpt.value}
                  onClick={() => handleSelectRatio(ratioOpt.value as any)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between ${
                    projectData.aspectRatio === ratioOpt.value
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 font-bold'
                      : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{ratioOpt.label}</div>
                    <div className="text-[10px] text-slate-400">{ratioOpt.desc}</div>
                  </div>
                  {projectData.aspectRatio === ratioOpt.value && (
                    <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                  )}
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowRatioModal(false)}
                className="px-4 py-2 bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-800/95 backdrop-blur border-t border-slate-700 py-3.5 px-4 z-30 shadow-2xl">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={onNextStep}
            disabled={isLoading}
            className="ml-auto px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-900/20 flex items-center gap-2 transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>[✅ Đồng ý, sang bước 3]</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

