import React, { useState, useRef } from 'react';
import { Header } from './components/Header';
import { ProgressBar } from './components/ProgressBar';
import { Step0InputIdea } from './components/Step0InputIdea';
import { Step1Script } from './components/Step1Script';
import { Step2ReferencePrompts } from './components/Step2ReferencePrompts';
import { Step3ScenePrompts } from './components/Step3ScenePrompts';
import { ProjectData, ProductInfo, Step } from './types';
import {
  generateScriptClient,
  refineScriptClient,
  generateReferencePromptsClient,
  generateScenePromptsClient,
} from './lib/clientGemini';

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>(0);
  const [maxStepReached, setMaxStepReached] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const progressIntervalRef = useRef<any>(null);

  const startLoading = (initialStatus: string) => {
    setIsLoading(true);
    setLoadingProgress(10);
    setLoadingStatus(initialStatus);

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    progressIntervalRef.current = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 92) return prev;
        const diff = Math.max(1, Math.floor((95 - prev) / 6));
        return prev + diff;
      });
    }, 350);
  };

  const updateLoadingStatus = (status: string) => {
    setLoadingStatus(status);
  };

  const stopLoading = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    setLoadingProgress(100);
    setTimeout(() => {
      setIsLoading(false);
      setLoadingProgress(0);
      setLoadingStatus('');
    }, 350);
  };

  // Raw user idea from Step 0
  const [rawIdea, setRawIdea] = useState<string>('');

  // Core Project State
  const [projectData, setProjectData] = useState<ProjectData>({
    title: '',
    characters: [],
    scriptNarrative: '',
    scenes: [],
    style: 'Hiện thực',
    aspectRatio: '9:16',
    characterReferencePrompt: '',
    characterReferencePromptVi: '',
    individualCharacterPrompts: [],
    environmentPrompts: [],
    scenePrompts: [],
  });

  const [productInfo, setProductInfo] = useState<ProductInfo | null>(null);
  const [hasProductFlag, setHasProductFlag] = useState(false);

  // Script modified sync tracking
  const [isScriptModifiedAfterGenerate, setIsScriptModifiedAfterGenerate] = useState(false);

  const markScriptAsModified = () => {
    if (maxStepReached >= 2) {
      setIsScriptModifiedAfterGenerate(true);
    }
  };

  // Reset to Step 0
  const handleResetProject = () => {
    setCurrentStep(0);
    setMaxStepReached(1);
    setRawIdea('');
    setProjectData({
      title: '',
      characters: [],
      scriptNarrative: '',
      scenes: [],
      style: 'Hiện thực',
      aspectRatio: '9:16',
      characterReferencePrompt: '',
      characterReferencePromptVi: '',
      individualCharacterPrompts: [],
      environmentPrompts: [],
      scenePrompts: [],
    });
    setProductInfo(null);
    setHasProductFlag(false);
    setErrorMsg(null);
    setIsScriptModifiedAfterGenerate(false);
  };

  // Step 0 -> Step 1: Generate Script
  const handleGenerateScript = async (
    idea: string,
    hasProduct: boolean,
    productImage: ProductInfo | null
  ) => {
    startLoading('Đang gửi ý tưởng tới Gemini AI để khởi tạo kịch bản...');
    setErrorMsg(null);
    setRawIdea(idea);
    setHasProductFlag(hasProduct);
    setProductInfo(productImage);

    const timer = setTimeout(() => {
      updateLoadingStatus('Đang cấu trúc tuyến nhân vật & phân cảnh chi tiết...');
    }, 2500);

    try {
      const data = await generateScriptClient({
        idea,
        hasProduct,
        productImage: productImage?.dataUrl || null,
      });

      setProjectData((prev) => ({
        ...prev,
        title: data.title || 'Dự án Video Script',
        characters: data.characters || [],
        scriptNarrative: data.scriptNarrative || '',
        scenes: data.scenes || [],
        characterReferencePrompt: '',
        individualCharacterPrompts: [],
        environmentPrompts: [],
        scenePrompts: [],
      }));

      setCurrentStep(1);
      setMaxStepReached((prev) => (Math.max(prev, 1) as Step));
      setIsScriptModifiedAfterGenerate(false);
    } catch (err: any) {
      console.error('Error in handleGenerateScript:', err);
      setErrorMsg(err.message || 'Có lỗi xảy ra khi sinh kịch bản. Vui lòng thử lại.');
    } finally {
      clearTimeout(timer);
      stopLoading();
    }
  };

  // Step 1: Regenerate Full Script
  const handleRegenerateFullScript = async () => {
    startLoading('Đang gọi AI viết lại toàn bộ kịch bản mới...');
    setErrorMsg(null);

    const timer = setTimeout(() => {
      updateLoadingStatus('Đang làm mới cốt truyện & danh sách phân cảnh...');
    }, 2500);

    try {
      const data = await generateScriptClient({
        idea: rawIdea,
        hasProduct: hasProductFlag,
        productImage: productInfo?.dataUrl || null,
        isRegenerate: true,
      });

      setProjectData((prev) => ({
        ...prev,
        title: data.title || prev.title,
        characters: data.characters || [],
        scriptNarrative: data.scriptNarrative || '',
        scenes: data.scenes || [],
        characterReferencePrompt: '',
        individualCharacterPrompts: [],
        environmentPrompts: [],
        scenePrompts: [],
      }));

      markScriptAsModified();
    } catch (err: any) {
      console.error('Error in handleRegenerateFullScript:', err);
      setErrorMsg(err.message || 'Không thể viết lại toàn bộ kịch bản. Vui lòng thử lại.');
    } finally {
      clearTimeout(timer);
      stopLoading();
    }
  };

  // AI Refine Script (Step 1)
  const handleRefineScriptWithAi = async (userRequest: string) => {
    startLoading('Đang gửi yêu cầu điều chỉnh kịch bản tới AI...');
    setErrorMsg(null);

    const timer = setTimeout(() => {
      updateLoadingStatus('Đang tinh chỉnh kịch bản theo phản hồi...');
    }, 2000);

    try {
      const data = await refineScriptClient({
        currentData: projectData,
        userRequest,
      });

      setProjectData((prev) => ({
        ...prev,
        title: data.title || prev.title,
        characters: data.characters || prev.characters,
        scriptNarrative: data.scriptNarrative || prev.scriptNarrative,
        scenes: data.scenes || prev.scenes,
      }));

      markScriptAsModified();
    } catch (err: any) {
      console.error('Error in handleRefineScriptWithAi:', err);
      setErrorMsg(err.message || 'Không thể điều chỉnh kịch bản.');
    } finally {
      clearTimeout(timer);
      stopLoading();
    }
  };

  // Step 1 -> Step 2: Generate Reference Prompts
  const handleGenerateReferencePrompts = async (
    overrideStyle?: string,
    overrideRatio?: '9:16' | '16:9' | '1:1' | '4:3'
  ) => {
    startLoading('Đang khởi tạo prompt tham chiếu nhân vật & môi trường...');
    setErrorMsg(null);

    const targetStyle = overrideStyle || projectData.style;
    const targetRatio = overrideRatio || projectData.aspectRatio;

    const timer = setTimeout(() => {
      updateLoadingStatus('Đang chuẩn hóa dạng A-pose, nền trắng & sinh bản dịch song ngữ...');
    }, 2500);

    try {
      const data = await generateReferencePromptsClient({
        characters: projectData.characters,
        scenes: projectData.scenes,
        style: targetStyle,
        aspectRatio: targetRatio,
      });

      setProjectData((prev) => ({
        ...prev,
        style: targetStyle,
        aspectRatio: targetRatio,
        characterReferencePrompt: data.characterReferencePrompt || '',
        characterReferencePromptVi: data.characterReferencePromptVi || '',
        individualCharacterPrompts: data.individualCharacterPrompts || [],
        environmentPrompts: data.environmentPrompts || [],
      }));

      setIsScriptModifiedAfterGenerate(false);

      if (currentStep === 1) {
        setCurrentStep(2);
        setMaxStepReached((prev) => (Math.max(prev, 2) as Step));
      }
    } catch (err: any) {
      console.error('Error in handleGenerateReferencePrompts:', err);
      setErrorMsg(err.message || 'Lỗi khi sinh prompt tham chiếu.');
    } finally {
      clearTimeout(timer);
      stopLoading();
    }
  };

  // Step 2 -> Step 3: Generate Scene Prompts
  const handleGenerateScenePrompts = async () => {
    startLoading('Đang tổng hợp kịch bản & khởi tạo prompt từng cảnh phim...');
    setErrorMsg(null);

    const timer = setTimeout(() => {
      updateLoadingStatus('Đang phân chia Khối A (Ảnh tĩnh) & Khối B (Video chuyển động)...');
    }, 2500);

    try {
      const data = await generateScenePromptsClient({
        scenes: projectData.scenes,
        characters: projectData.characters,
        style: projectData.style,
        aspectRatio: projectData.aspectRatio,
        characterReferencePrompt: projectData.characterReferencePrompt,
        environmentPrompts: projectData.environmentPrompts,
      });

      setProjectData((prev) => ({
        ...prev,
        scenePrompts: data.scenePrompts || [],
      }));

      setIsScriptModifiedAfterGenerate(false);

      setCurrentStep(3);
      setMaxStepReached(3);
    } catch (err: any) {
      console.error('Error in handleGenerateScenePrompts:', err);
      setErrorMsg(err.message || 'Lỗi khi sinh prompt từng cảnh.');
    } finally {
      clearTimeout(timer);
      stopLoading();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <Header
        currentStep={currentStep}
        onStepClick={(step) => setCurrentStep(step)}
        maxStepReached={maxStepReached}
      />

      {/* Progress Bar under Header */}
      <ProgressBar
        isLoading={isLoading}
        progress={loadingProgress}
        statusText={loadingStatus}
      />

      {/* Main Content Area */}
      <main className="flex-1 transition-all duration-300">
        {/* Global Error Alert Banner */}
        {errorMsg && (
          <div className="max-w-5xl mx-auto mt-4 px-4">
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs font-semibold flex items-center justify-between gap-3 shadow-lg">
              <span>{errorMsg}</span>
              <button
                onClick={() => setErrorMsg(null)}
                className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded-lg text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        {/* Step 0: Input Idea */}
        {currentStep === 0 && (
          <Step0InputIdea
            onGenerateScript={handleGenerateScript}
            isLoading={isLoading}
          />
        )}

        {/* Step 1: Script Review */}
        {currentStep === 1 && (
          <Step1Script
            projectData={projectData}
            onUpdateProjectData={(newData) => {
              setProjectData(newData);
              markScriptAsModified();
            }}
            onRefineWithAi={handleRefineScriptWithAi}
            onRegenerateFullScript={handleRegenerateFullScript}
            onNextStep={() => handleGenerateReferencePrompts()}
            isLoading={isLoading}
          />
        )}

        {/* Step 2: Reference Prompts */}
        {currentStep === 2 && (
          <Step2ReferencePrompts
            projectData={projectData}
            onUpdateProjectData={(newData) => setProjectData(newData)}
            onGenerateReferencePrompts={handleGenerateReferencePrompts}
            onNextStep={handleGenerateScenePrompts}
            onGoToStep1={() => setCurrentStep(1)}
            isScriptModifiedAfterGenerate={isScriptModifiedAfterGenerate}
            isLoading={isLoading}
          />
        )}

        {/* Step 3: Scene Prompts */}
        {currentStep === 3 && (
          <Step3ScenePrompts
            projectData={projectData}
            onUpdateProjectData={(newData) => setProjectData(newData)}
            onResetProject={handleResetProject}
            onGenerateScenePrompts={handleGenerateScenePrompts}
            onGoToStep1={() => setCurrentStep(1)}
            isScriptModifiedAfterGenerate={isScriptModifiedAfterGenerate}
            isLoading={isLoading}
          />
        )}
      </main>

      {/* Professional Polish Footer */}
      <footer className="px-6 py-3 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] text-slate-400 uppercase tracking-widest mt-auto">
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span>Gemini API Sẵn sàng</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
            <span>Client-side Standalone App</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">
          © 2024 Video Script Studio - Standalone Client App
        </p>
      </footer>
    </div>
  );
}
