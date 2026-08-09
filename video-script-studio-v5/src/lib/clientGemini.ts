const EMBEDDED_API_KEY = 'AQ.Ab8RN6I677waNgEKJiCEQf5y_Diu4odfkmPQYpaundiMEpmAIw';

export function getStoredApiKey(): string {
  return localStorage.getItem('gemini_api_key') || EMBEDDED_API_KEY;
}

export function saveApiKey(key: string): void {
  localStorage.setItem('gemini_api_key', key.trim());
}

export function clearApiKey(): void {
  localStorage.removeItem('gemini_api_key');
}

export async function callGeminiJson<T = any>(
  promptText: string,
  imageBase64?: string | null,
  systemInstructionText?: string
): Promise<T> {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    throw new Error('Thiếu Gemini API Key. Vui lòng kiểm tra lại cấu hình.');
  }

  const models = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-flash-latest'];
  let lastError: Error | null = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;

      const parts: any[] = [];
      if (imageBase64) {
        const match = imageBase64.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
        if (match) {
          parts.push({
            inlineData: {
              mimeType: match[1],
              data: match[2],
            },
          });
        }
      }
      parts.push({ text: promptText });

      const requestBody: any = {
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      };

      if (systemInstructionText) {
        requestBody.systemInstruction = {
          parts: [{ text: systemInstructionText }],
        };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => ({}));
        const errMsg = errorJson.error?.message || `Lỗi HTTP ${res.status}`;
        throw new Error(`[${model}] ${errMsg}`);
      }

      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error(`[${model}] Phản hồi từ Gemini không có nội dung văn bản.`);
      }

      let cleaned = rawText.trim();
      if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
      } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      return JSON.parse(cleaned) as T;
    } catch (err: any) {
      lastError = err;
      console.warn(`Attempt with ${model} failed:`, err);
    }
  }

  throw lastError || new Error('Không thể kết nối đến Gemini API. Vui lòng thử lại.');
}

// 1. Sinh Kịch Bản (Generate Script)
export async function generateScriptClient(params: {
  idea: string;
  hasProduct: boolean;
  productImage?: string | null;
  isRegenerate?: boolean;
}) {
  const { idea, hasProduct, productImage, isRegenerate } = params;

  const promptText = `
### DỮ LIỆU ĐẦU VÀO
- Ý tưởng gốc: "${idea}"
- Sản phẩm đính kèm: ${hasProduct ? "Có sản phẩm xuất hiện trong video." : "Không có."} ${hasProduct && productImage ? "(Có ảnh sản phẩm)." : ""}
${isRegenerate ? "- YÊU CẦU LÀM MỚI: Viết cốt truyện & tuyến nhân vật MỚI HOÀN TOÀN so với kịch bản cũ, bám sát ý tưởng gốc." : ""}

### NHIỆM VỤ
1. Tiêu đề (title): Tên dự án hấp dẫn, ngắn gọn.
2. Nhân vật (characters): Khai báo danh sách nhân vật (id, name, age, role, appearance [mô tả chi tiết khuôn mặt, dáng người, kiểu tóc, trang phục], personality).
3. Kịch bản văn xuôi (scriptNarrative): Viết văn bản tường thuật liền mạch bối cảnh, hành động, tâm lý, biểu cảm và lời thoại.
4. Cảnh phim (scenes): Phân chia kịch bản thành danh sách cảnh (sceneNumber, title, location, charactersPresent, summary, dialogueAndAction).

### CẤU TRÚC JSON ĐẦU RA
{
  "title": "Tên dự án",
  "characters": [
    {
      "id": "char_1",
      "name": "Tên nhân vật",
      "age": "25",
      "role": "Vai chính",
      "appearance": "Mô tả ngoại hình...",
      "personality": "Tính cách..."
    }
  ],
  "scriptNarrative": "Kịch bản văn xuôi liền mạch...",
  "scenes": [
    {
      "id": "scene_1",
      "sceneNumber": 1,
      "title": "Tiêu đề cảnh",
      "location": "Địa điểm",
      "charactersPresent": ["Tên nhân vật"],
      "summary": "Tóm tắt cảnh",
      "dialogueAndAction": "Lời thoại và hành động"
    }
  ]
}
`;

  return callGeminiJson(promptText, productImage);
}

// 2. Chỉnh Sửa Kịch Bản (Refine Script)
export async function refineScriptClient(params: {
  currentData: any;
  userRequest: string;
}) {
  const { currentData, userRequest } = params;

  const promptText = `
Kịch bản hiện tại:
${JSON.stringify(currentData, null, 2)}

Yêu cầu chỉnh sửa:
"${userRequest}"

Nhiệm vụ: Cập nhật kịch bản theo yêu cầu người dùng, giữ nguyên định dạng JSON (title, characters, scriptNarrative, scenes).
`;

  return callGeminiJson(promptText);
}

// 3. Sinh Prompt Tham Chiếu (Generate Reference Prompts)
export async function generateReferencePromptsClient(params: {
  characters: any[];
  scenes: any[];
  style: string;
  aspectRatio: string;
}) {
  const { characters, scenes, style, aspectRatio } = params;

  const promptText = `
### DỮ LIỆU ĐẦU VÀO
- Danh sách nhân vật: ${JSON.stringify(characters, null, 2)}
- Danh sách cảnh: ${JSON.stringify(scenes, null, 2)}
- Phong cách hình ảnh: "${style}"
- Tỉ lệ khung hình: "${aspectRatio}"

### QUY TẮC BẮT BUỘC
1. ĐỊNH DẠNG SONG NGỮ ANH - VIỆT:
   - Bản tiếng Anh (characterReferencePrompt, prompt): Tiếng Anh chuẩn, chi tiết, tối ưu cho AI Image Generator (Midjourney, Flux, Ideogram...).
   - Bản tiếng Việt (characterReferencePromptVi, promptVi): Dịch sát nghĩa, tự nhiên để hiển thị UI.

2. QUỐC TỊCH / DÂN TỘC NHÂN VẬT:
   - Nêu rõ quốc tịch/dân tộc trong mô tả ngoại hình (mặc định "Vietnamese / người Việt Nam", trừ khi có chỉ định khác).

3. KHÓA NGOẠI HÌNH TRUNG LẬP (MẪU GỘP & CÁ NHÂN):
   - ĐÂY LÀ ẢNH MẪU KHÓA NGOẠI HÌNH, KHÔNG PHẢI BỐI CẢNH KỊCH BẢN.
   - Tư thế: Chuẩn "A-pose" toàn thân từ đầu đến chân (standing in A-pose with arms slightly angled down forming an A-shape, full front view, facing camera, full body character reference sheet from head to toe). Nhân vật đứng cạnh nhau hàng ngang.
   - Biểu cảm: Trung tính, thư giãn tự nhiên (neutral, relaxed expression). KHÔNG tả nụ cười hay cảm xúc.
   - Phông nền: Nền trắng trơn studio (plain seamless solid white background, uniform studio lighting, soft shadows). KHÔNG bối cảnh hay nội thất.
   - Cấm: Không cầm đạo cụ, không tương tác, KHÔNG chữ, watermark, logo.
   - Cú pháp kết thúc chuỗi tiếng Anh: "A-pose, full body character reference sheet, neutral relaxed expression, no text, no watermark, no logo, no props, plain white background. Style: ${style}, --ar ${aspectRatio}".

4. PROMPT MÔI TRƯỜNG (ENVIRONMENT PROMPTS):
   - Bối cảnh góc rộng cho từng địa điểm duy nhất. TUYỆT ĐỐI KHÔNG có người hoặc động vật.
   - Kết thúc chuỗi tiếng Anh bằng: "Style: ${style}, --ar ${aspectRatio}".

### CẤU TRÚC JSON ĐẦU RA
{
  "characterReferencePrompt": "Full body character sheet in English ending with A-pose, full body character reference sheet, neutral relaxed expression, no text, no watermark, no logo, no props, plain white background. Style: ${style}, --ar ${aspectRatio}",
  "characterReferencePromptVi": "Bản dịch tiếng Việt mô tả tất cả nhân vật...",
  "individualCharacterPrompts": [
    {
      "characterId": "char_1",
      "characterName": "Tên nhân vật",
      "prompt": "English prompt ending with A-pose, full body, neutral relaxed expression, no text, no watermark, no logo, no props, plain white background. Style: ${style}, --ar ${aspectRatio}",
      "promptVi": "Bản dịch tiếng Việt..."
    }
  ],
  "environmentPrompts": [
    {
      "id": "env_1",
      "location": "Địa điểm",
      "prompt": "English environment prompt ending with Style: ${style}, --ar ${aspectRatio}",
      "promptVi": "Bản dịch tiếng Việt..."
    }
  ]
}
`;

  return callGeminiJson(promptText);
}

// 4. Sinh Prompt Từng Cảnh (Generate Scene Prompts)
export async function generateScenePromptsClient(params: {
  scenes: any[];
  characters: any[];
  style: string;
  aspectRatio: string;
  characterReferencePrompt: string;
  environmentPrompts: any[];
}) {
  const { scenes, characters, style, aspectRatio, characterReferencePrompt, environmentPrompts } = params;

  const promptText = `
### DỮ LIỆU ĐẦU VÀO
- Danh sách cảnh: ${JSON.stringify(scenes, null, 2)}
- Danh sách nhân vật: ${JSON.stringify(characters, null, 2)}
- Phong cách hình ảnh: "${style}"
- Tỉ lệ khung hình: "${aspectRatio}"
- Prompt mẫu nhân vật gộp: "${characterReferencePrompt}"
- Prompt môi trường: ${JSON.stringify(environmentPrompts, null, 2)}

### QUY TẮC BẮT BUỘC
1. KHỐI A — PROMPT ẢNH TĨNH KHỞI ĐẦU CẢNH (INITIAL FRAME):
   - 'initialFramePrompt' (tiếng Anh): Tiếng Anh chuẩn + mô tả ngắn ngoại hình (có quốc tịch, mặc định Vietnamese) + bối cảnh địa điểm + tư thế/biểu cảm mở đầu + phong cách "${style}" + tỉ lệ "--ar ${aspectRatio}". Kết thúc bằng: "no text, no watermark, no logo".
   - 'initialFramePromptVi' (tiếng Việt): Bản dịch tiếng Việt sát nghĩa tương ứng để hiển thị UI.

2. KHỐI B — PROMPT VIDEO (IMAGE-TO-VIDEO MOTION PROMPT):
   - 'videoPrompt' (tiếng Anh): Đoạn văn xuôi tiếng Anh liền mạch mô tả chuyển động và diễn biến hành động từ đầu đến cuối cảnh. KHÔNG lặp lại mô tả ngoại hình hay bối cảnh. Kết thúc bằng: "Do not add any text, icons, or symbols (including shopping cart icons) into the video."
   - 'videoPromptVi' (tiếng Việt): Bản dịch tiếng Việt sát nghĩa tương ứng của 'videoPrompt' để hiển thị UI. Kết thúc bằng: "Không chèn thêm bất kỳ chữ, icon, hay biểu tượng nào (kể cả icon giỏ hàng) vào video."

3. TRƯỜNG "LOCATION" CỦA MỖI CẢNH:
   - Trường "location" của mỗi cảnh PHẢI lấy nguyên văn (copy chính xác, không diễn giải lại) một trong các giá trị "location" đã có sẵn trong danh sách environmentPrompts được truyền vào — không được tự đặt tên khác cho cùng một địa điểm.

### CẤU TRÚC JSON ĐẦU RA
{
  "scenePrompts": [
    {
      "sceneNumber": 1,
      "sceneTitle": "Tiêu đề cảnh",
      "location": "Địa điểm",
      "charactersPresent": ["Tên NV"],
      "initialFramePrompt": "English image prompt for Block A ending with no text, no watermark, no logo",
      "initialFramePromptVi": "Bản dịch tiếng Việt của Khối A...",
      "videoPrompt": "English video motion prompt for Block B...",
      "videoPromptVi": "Bản dịch tiếng Việt sát nghĩa của Khối B..."
    }
  ]
}
`;

  const res = await callGeminiJson<{ scenePrompts: any[] }>(promptText);

  // Safeguard: Ensure location in scenePrompts matches exact string from environmentPrompts
  if (res && Array.isArray(res.scenePrompts) && Array.isArray(environmentPrompts)) {
    const validLocations = environmentPrompts.map((e: any) => e.location).filter(Boolean);
    if (validLocations.length > 0) {
      res.scenePrompts = res.scenePrompts.map((sp: any) => {
        if (sp.location) {
          const exactMatch = validLocations.find((loc: string) => loc === sp.location);
          if (exactMatch) {
            sp.location = exactMatch;
          } else {
            const lowerSpLoc = String(sp.location).trim().toLowerCase();
            const fuzzyMatch = validLocations.find((loc: string) => {
              const lowerLoc = String(loc).trim().toLowerCase();
              return lowerLoc === lowerSpLoc || lowerLoc.includes(lowerSpLoc) || lowerSpLoc.includes(lowerLoc);
            });
            if (fuzzyMatch) {
              sp.location = fuzzyMatch;
            }
          }
        }
        return sp;
      });
    }
  }

  return res;
}
