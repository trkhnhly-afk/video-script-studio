export type Step = 0 | 1 | 2 | 3;

export interface Character {
  id: string;
  name: string;
  age: string;
  role: string;
  appearance: string; // Detail face, body, outfit, style
}

export interface Scene {
  id: string;
  sceneNumber: number;
  title: string;
  location: string;
  charactersPresent: string[];
  summary: string;
  dialogueAndAction: string;
}

export interface EnvironmentPrompt {
  id: string;
  location: string;
  prompt: string;
  promptVi?: string;
}

export interface IndividualCharacterPrompt {
  characterId: string;
  characterName: string;
  prompt: string;
  promptVi?: string;
}

export interface ScenePrompt {
  sceneNumber: number;
  sceneTitle: string;
  location: string;
  charactersPresent: string[];
  initialFramePrompt: string; // Khối A - Prompt ảnh khởi đầu (tiếng Anh)
  initialFramePromptVi?: string; // Khối A - Bản dịch tiếng Việt hiển thị UI
  videoPrompt: string;       // Khối B - Prompt video (tiếng Anh)
  videoPromptVi?: string;    // Khối B - Bản dịch tiếng Việt hiển thị UI
}

export interface ProductInfo {
  dataUrl: string;
  mimeType: string;
  description?: string;
}

export interface ProjectData {
  title: string;
  characters: Character[];
  scriptNarrative: string;
  scenes: Scene[];
  style: string;
  aspectRatio: '9:16' | '16:9' | '1:1' | '4:3';
  characterReferencePrompt: string;
  characterReferencePromptVi?: string;
  individualCharacterPrompts: IndividualCharacterPrompt[];
  environmentPrompts: EnvironmentPrompt[];
  scenePrompts: ScenePrompt[];
}

export interface SampleIdea {
  title: string;
  description: string;
  hasProduct: boolean;
  category: string;
}
