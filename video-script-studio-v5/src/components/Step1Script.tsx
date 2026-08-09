import React, { useState } from 'react';
import { Pencil, User, FileText, Send, CheckCircle2, ArrowRight, Plus, Trash2, RotateCcw } from 'lucide-react';
import { Character, ProjectData, Scene } from '../types';

interface Step1Props {
  projectData: ProjectData;
  onUpdateProjectData: (newData: ProjectData) => void;
  onRefineWithAi: (userRequest: string) => Promise<void>;
  onRegenerateFullScript: () => Promise<void>;
  onNextStep: () => void;
  isLoading: boolean;
}

export const Step1Script: React.FC<Step1Props> = ({
  projectData,
  onUpdateProjectData,
  onRefineWithAi,
  onRegenerateFullScript,
  onNextStep,
  isLoading,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(projectData.title);
  const [refineInput, setRefineInput] = useState('');
  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const [editingNarrative, setEditingNarrative] = useState(false);
  const [narrativeInput, setNarrativeInput] = useState(projectData.scriptNarrative);
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);

  // Focus ref for refinement input
  const refineInputRef = React.useRef<HTMLInputElement>(null);

  // Title Save
  const handleSaveTitle = () => {
    if (titleInput.trim()) {
      onUpdateProjectData({ ...projectData, title: titleInput.trim() });
    }
    setEditingTitle(false);
  };

  const handleConfirmRegenerate = async () => {
    setShowRegenerateModal(false);
    await onRegenerateFullScript();
  };

  // Character inline update
  const handleUpdateChar = (id: string, field: keyof Character, value: string) => {
    const updatedChars = projectData.characters.map((c) =>
      c.id === id ? { ...c, [field]: value } : c
    );
    onUpdateProjectData({ ...projectData, characters: updatedChars });
  };

  const handleAddChar = () => {
    const newChar: Character = {
      id: `char_${Date.now()}`,
      name: 'Nhân vật mới',
      age: '25 tuổi',
      role: 'Phụ',
      appearance: 'Gương mặt thanh tú, tóc đen tự nhiên, phong cách năng động.',
    };
    onUpdateProjectData({
      ...projectData,
      characters: [...projectData.characters, newChar],
    });
    setEditingCharId(newChar.id);
  };

  const handleDeleteChar = (id: string) => {
    const updatedChars = projectData.characters.filter((c) => c.id !== id);
    onUpdateProjectData({ ...projectData, characters: updatedChars });
  };

  // Narrative Save
  const handleSaveNarrative = () => {
    onUpdateProjectData({ ...projectData, scriptNarrative: narrativeInput });
    setEditingNarrative(false);
  };

  // Submit AI refinement
  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim()) return;
    await onRefineWithAi(refineInput.trim());
    setRefineInput('');
  };

  const handleFocusRefine = () => {
    refineInputRef.current?.focus();
    refineInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 pb-28">
      {/* Top Global Action Bar for Full Script Regeneration */}
      <div className="mb-6 bg-slate-800/80 border border-indigo-500/30 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-slate-800 via-slate-800 to-indigo-950/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Chưa ưng ý với kịch bản này?</h3>
            <p className="text-xs text-slate-400">
              Sinh phiên bản kịch bản & nhân vật hoàn toàn mới từ ý tưởng ban đầu của bạn.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowRegenerateModal(true)}
          disabled={isLoading}
          className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 shrink-0"
        >
          <RotateCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>🔄 Viết lại toàn bộ kịch bản</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {showRegenerateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-100 text-base">Xác nhận viết lại toàn bộ kịch bản</h3>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/60">
              Toàn bộ nhân vật và kịch bản hiện tại sẽ bị thay thế, bạn có chắc chắn?
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRegenerateModal(false)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl text-xs font-medium"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmRegenerate}
                disabled={isLoading}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg flex items-center gap-1.5"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5" />
                )}
                <span>Đồng ý viết lại</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Title Section */}
      <div className="mb-6 bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
            Khối 1 — Tên dự án
          </span>
          {!editingTitle && (
            <button
              onClick={() => {
                setTitleInput(projectData.title);
                setEditingTitle(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Đổi tên dự án</span>
            </button>
          )}
        </div>

        {editingTitle ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-900/50 border border-indigo-500 rounded-xl text-lg font-bold text-white focus:outline-none"
              autoFocus
            />
            <button
              onClick={handleSaveTitle}
              className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-semibold text-xs transition-colors"
            >
              Lưu
            </button>
            <button
              onClick={() => setEditingTitle(false)}
              className="px-3 py-2 bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs"
            >
              Hủy
            </button>
          </div>
        ) : (
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {projectData.title}
          </h2>
        )}
      </div>

      {/* Characters List Section */}
      <div className="mb-6 bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 block">
              Khối 2 — Danh sách nhân vật
            </span>
            <p className="text-xs text-slate-400">
              Mô tả ngoại hình này sẽ làm gốc cho prompt ảnh nhân vật ở Bước 2.
            </p>
          </div>
          <button
            onClick={handleAddChar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm nhân vật</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projectData.characters.map((char) => {
            const isEditingThis = editingCharId === char.id;

            return (
              <div
                key={char.id}
                className="bg-slate-900/50 border border-slate-700 rounded-xl p-4 flex flex-col justify-between hover:border-slate-600 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-100 text-sm">{char.name}</h4>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span>{char.age}</span>
                          <span>•</span>
                          <span className="text-amber-400">{char.role}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingCharId(isEditingThis ? null : char.id)}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                        title="Sửa nhân vật"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {projectData.characters.length > 1 && (
                        <button
                          onClick={() => handleDeleteChar(char.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                          title="Xóa nhân vật"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditingThis ? (
                    <div className="space-y-2 mt-3 pt-3 border-t border-slate-800 text-xs">
                      <div>
                        <label className="text-slate-400 block mb-1">Tên nhân vật:</label>
                        <input
                          type="text"
                          value={char.name}
                          onChange={(e) => handleUpdateChar(char.id, 'name', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-slate-400 block mb-1">Tuổi:</label>
                          <input
                            type="text"
                            value={char.age}
                            onChange={(e) => handleUpdateChar(char.id, 'age', e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">Vai trò/Mối quan hệ:</label>
                          <input
                            type="text"
                            value={char.role}
                            onChange={(e) => handleUpdateChar(char.id, 'role', e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1">
                          Mô tả ngoại hình (khuôn mặt, dáng người, trang phục, phong cách):
                        </label>
                        <textarea
                          rows={3}
                          value={char.appearance}
                          onChange={(e) => handleUpdateChar(char.id, 'appearance', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        />
                      </div>
                      <button
                        onClick={() => setEditingCharId(null)}
                        className="w-full py-1.5 bg-indigo-600 text-white rounded-lg font-semibold text-xs"
                      >
                        Xong
                      </button>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800/60 text-xs text-slate-300 leading-relaxed mt-2">
                      <span className="font-semibold text-slate-400 block mb-0.5">Ngoại hình:</span>
                      {char.appearance}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Narrative Script Section */}
      <div className="mb-6 bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 block">
              Khối 3 — Kịch bản chi tiết (Văn xuôi liền mạch)
            </span>
            <p className="text-xs text-slate-400">
              Kịch bản đọc như một câu chuyện, lời thoại lồng ghép tự nhiên theo thứ tự diễn biến.
            </p>
          </div>
          {!editingNarrative && (
            <button
              onClick={() => {
                setNarrativeInput(projectData.scriptNarrative);
                setEditingNarrative(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Chỉnh sửa văn bản</span>
            </button>
          )}
        </div>

        {editingNarrative ? (
          <div className="space-y-3">
            <textarea
              rows={12}
              value={narrativeInput}
              onChange={(e) => setNarrativeInput(e.target.value)}
              className="w-full p-4 bg-slate-900/50 border border-indigo-500 rounded-xl text-slate-100 text-sm leading-relaxed focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setEditingNarrative(false)}
                className="px-4 py-2 bg-slate-700 text-slate-300 rounded-xl text-xs"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveNarrative}
                className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-semibold text-xs"
              >
                Lưu kịch bản
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 bg-slate-900/50 border border-slate-700 rounded-xl text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-sans">
            {projectData.scriptNarrative}
          </div>
        )}
      </div>

      {/* AI Refinement Request Input Box */}
      <div className="mb-6 bg-slate-800 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg">
        <label className="block text-[10px] font-bold uppercase tracking-widest text-amber-400 mb-1.5">
          Muốn sửa gì không? (Gửi yêu cầu cho Gemini AI)
        </label>
        <p className="text-xs text-slate-400 mb-3">
          Nhập yêu cầu (ví dụ: "Đổi tên nhân vật nam thành Tuấn", "Thêm 1 cảnh ở quán cà phê", "Cho kịch bản hài hước hơn"). Gemini sẽ chỉ cập nhật đúng phần liên quan và giữ nguyên các phần còn lại.
        </p>
        <form onSubmit={handleRefineSubmit} className="flex gap-2">
          <input
            ref={refineInputRef}
            type="text"
            value={refineInput}
            onChange={(e) => setRefineInput(e.target.value)}
            placeholder="Nhập yêu cầu sửa kịch bản..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
          />
          <button
            type="submit"
            disabled={isLoading || !refineInput.trim()}
            className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Gửi yêu cầu sửa</span>
          </button>
        </form>
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 py-3.5 px-4 z-30 shadow-2xl">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={handleFocusRefine}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center gap-2"
          >
            <Pencil className="w-4 h-4 text-amber-400" />
            <span>[✏️ Tôi muốn sửa]</span>
          </button>

          <button
            onClick={onNextStep}
            disabled={isLoading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>[✅ Đồng ý, sang bước 2]</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
