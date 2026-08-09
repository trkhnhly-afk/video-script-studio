import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper for calling Gemini with JSON schema output
async function generateJson<T>(promptParts: any[], schema: any, systemInstruction?: string): Promise<T> {
  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: promptParts,
    config: {
      systemInstruction: systemInstruction || "Bạn là một đạo diễn kịch bản và chuyên gia AI prompt hàng đầu cho video ngắn (TikTok, Reels, Shorts). Hãy trả về JSON đúng cấu trúc yêu cầu.",
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.7,
    },
  });

  const text = response.text || "{}";
  return JSON.parse(text) as T;
}

// API Route 1: Generate Script & Structure from Idea
app.post("/api/generate-script", async (req, res) => {
  try {
    const { idea, hasProduct, productImage, isRegenerate } = req.body;

    if (!idea || typeof idea !== "string") {
      return res.status(400).json({ error: "Vui lòng nhập ý tưởng kịch bản." });
    }

    const contents: any[] = [];

    // If product image provided, include base64 part
    let productInstruction = "";
    if (hasProduct && productImage?.dataUrl) {
      const base64Data = productImage.dataUrl.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: productImage.mimeType || "image/jpeg",
          data: base64Data,
        },
      });
      productInstruction = "Trong hình ảnh đính kèm là sản phẩm thật. Hãy phân tích đặc điểm nổi bật của sản phẩm này (màu sắc, kiểu dáng, nhãn hiệu/logo, công dụng) và đưa mô tả sản phẩm vào kịch bản kịch bản một cách tự nhiên.";
    }

    const regenerateText = isRegenerate
      ? "LƯU Ý: Đây là yêu cầu VIẾT LẠI HOÀN TOÀN KỊCH BẢN. Hãy sáng tạo một cốt truyện MỚI HOÀN TOÀN, nhân vật mới hoặc góc nhìn mới khác biệt hẳn so with kịch bản trước, nhưng vẫn bám sát ý tưởng gốc bên dưới."
      : "";

    const promptText = `
Mô tả ý tưởng của người dùng: "${idea}"
${hasProduct ? "Có sản phẩm cụ thể cần xuất hiện trong video." : "Không có sản phẩm riêng biệt."}
${productInstruction}
${regenerateText}

Nhiệm vụ của bạn:
1. Tạo Tên dự án (tiêu đề hấp dẫn, ngắn gọn).
2. Phân tích sản phẩm (nếu có) thành mô tả chi tiết bằng lời.
3. Tạo Danh sách các Nhân vật chính: Tên, tuổi, vai trò/mối quan hệ, và MÔ TẢ NGOẠI HÌNH CHI TIẾT (khuôn mặt, kiểu tóc, dáng người, phong cách trang phục) để phục vụ làm prompt tạo ảnh nhân vật sau này.
4. Viết Kịch bản chi tiết dưới dạng văn xuôi liền mạch, lời thoại lồng ghép tự nhiên, diễn đạt sinh động, chia theo từng Cảnh (Scene) nhưng đọc mượt mà như một câu chuyện.
5. Tạo danh sách các Cảnh (Scene): số cảnh, tên cảnh, địa điểm (bối cảnh), nhân vật xuất hiện, tóm tắt diễn biến, và chi tiết thoại & hành động.
`;

    contents.push({ text: promptText });

    const schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Tên dự án" },
        productDescription: { type: Type.STRING, description: "Mô tả chi tiết sản phẩm (nếu có)" },
        characters: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              age: { type: Type.STRING },
              role: { type: Type.STRING },
              appearance: { type: Type.STRING, description: "Mô tả chi tiết khuôn mặt, trang phục, dáng người, phong cách" },
            },
            required: ["name", "age", "role", "appearance"],
          },
        },
        scriptNarrative: { type: Type.STRING, description: "Kịch bản chi tiết dạng văn xuôi liền mạch" },
        scenes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              sceneNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              location: { type: Type.STRING, description: "Bối cảnh địa điểm của cảnh" },
              charactersPresent: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              summary: { type: Type.STRING },
              dialogueAndAction: { type: Type.STRING },
            },
            required: ["sceneNumber", "title", "location", "charactersPresent", "summary", "dialogueAndAction"],
          },
        },
      },
      required: ["title", "characters", "scriptNarrative", "scenes"],
    };

    const result = await generateJson<any>(contents, schema);

    // Enrich missing IDs
    result.characters = result.characters.map((c: any, index: number) => ({
      id: c.id || `char_${index + 1}`,
      name: c.name,
      age: c.age || "Mới",
      role: c.role || "Nhân vật",
      appearance: c.appearance,
    }));

    result.scenes = result.scenes.map((s: any, index: number) => ({
      id: s.id || `scene_${index + 1}`,
      sceneNumber: s.sceneNumber || index + 1,
      title: s.title || `Cảnh ${index + 1}`,
      location: s.location || "Không xác định",
      charactersPresent: Array.isArray(s.charactersPresent) ? s.charactersPresent : [],
      summary: s.summary || "",
      dialogueAndAction: s.dialogueAndAction || "",
    }));

    res.json(result);
  } catch (error: any) {
    console.error("Error in /api/generate-script:", error);
    res.status(500).json({ error: error.message || "Không thể tạo kịch bản. Vui lòng thử lại." });
  }
});

// API Route 2: Refine Script based on feedback
app.post("/api/refine-script", async (req, res) => {
  try {
    const { currentData, userRequest } = req.body;

    if (!userRequest) {
      return res.status(400).json({ error: "Vui lòng nhập nội dung muốn điều chỉnh." });
    }

    const promptText = `
Dữ liệu dự án hiện tại:
${JSON.stringify(currentData, null, 2)}

Yêu cầu chỉnh sửa của người dùng: "${userRequest}"

Quy tắc:
- Chỉ sửa đổi đúng những phần liên quan đến yêu cầu của người dùng.
- Giữ nguyên các thông tin không bị ảnh hưởng.
- Nếu chỉnh sửa một nhân vật, cảnh hay tình tiết dẫn đến thay đổi dây chuyền (vd: thứ tự cảnh, tên nhân vật trong kịch bản), hãy cập nhật đồng bộ toàn bộ kịch bản và danh sách cảnh.
- Đảm bảo kịch bản vẫn đọc liền mạch, tự nhiên.
`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        productDescription: { type: Type.STRING },
        characters: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              age: { type: Type.STRING },
              role: { type: Type.STRING },
              appearance: { type: Type.STRING },
            },
            required: ["name", "age", "role", "appearance"],
          },
        },
        scriptNarrative: { type: Type.STRING },
        scenes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              sceneNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              location: { type: Type.STRING },
              charactersPresent: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              summary: { type: Type.STRING },
              dialogueAndAction: { type: Type.STRING },
            },
            required: ["sceneNumber", "title", "location", "charactersPresent", "summary", "dialogueAndAction"],
          },
        },
      },
      required: ["title", "characters", "scriptNarrative", "scenes"],
    };

    const result = await generateJson<any>([{ text: promptText }], schema);

    result.characters = result.characters.map((c: any, index: number) => ({
      id: c.id || `char_${index + 1}`,
      name: c.name,
      age: c.age || "",
      role: c.role || "",
      appearance: c.appearance,
    }));

    result.scenes = result.scenes.map((s: any, index: number) => ({
      id: s.id || `scene_${index + 1}`,
      sceneNumber: s.sceneNumber || index + 1,
      title: s.title || `Cảnh ${index + 1}`,
      location: s.location || "",
      charactersPresent: Array.isArray(s.charactersPresent) ? s.charactersPresent : [],
      summary: s.summary || "",
      dialogueAndAction: s.dialogueAndAction || "",
    }));

    res.json(result);
  } catch (error: any) {
    console.error("Error in /api/refine-script:", error);
    res.status(500).json({ error: error.message || "Không thể cập nhật kịch bản." });
  }
});

// API Route 3: Generate Reference Prompts (Character Ref & Environment Ref)
app.post("/api/generate-reference-prompts", async (req, res) => {
  try {
    const { characters, scenes, style = "Hiện thực", aspectRatio = "9:16" } = req.body;

    const promptText = `
Danh sách nhân vật:
${JSON.stringify(characters, null, 2)}

Danh sách cảnh & địa điểm:
${JSON.stringify(scenes, null, 2)}

Phong cách hình ảnh: "${style}"
Tỉ lệ khung hình: "${aspectRatio}"

Nhiệm vụ của bạn:
1. Tạo 1 khối Prompt ảnh mẫu gộp tất cả nhân vật (Character Reference Prompt) duy nhất mô tả TẤT CẢ các nhân vật trong cùng một bức ảnh tham chiếu gộp.
   - Tư thế tham chiếu trung lập: đứng thẳng, hai tay buông tự nhiên hoặc dang nhẹ hai bên, mặt hướng chính diện, toàn thân từ đầu đến chân (full body character sheet from head to toe).
   - Mô tả tỉ mỉ ngoại hình, khuôn mặt, kiểu tóc, trang phục, tỷ lệ cơ thể cho từng nhân vật.
   - Nền trắng trơn (plain white studio background), ánh sáng đều studio.
   - BẮT BUỘC kết thúc bằng chuỗi yêu cầu: "không chữ, không nhãn tên, không watermark, không logo, không đạo cụ, nhân vật không cầm hay tương tác với bất kỳ sản phẩm nào. Style: ${style}, --ar ${aspectRatio}".

2. Tạo Prompt ảnh mẫu riêng cho TỪNG nhân vật (Individual Character Reference Prompts):
   - Với MỖI nhân vật trong danh sách nhân vật ở trên, tạo 1 prompt ảnh mẫu riêng mô tả nhân vật đó.
   - Tư thế tham chiếu trung lập, toàn thân (full body character sheet from head to toe), đứng trên nền trắng trơn studio.
   - Mô tả chi tiết khuôn mặt, nụ cười nhẹ/biểu cảm tự nhiên, kiểu tóc, trang phục đặc trưng, dáng người của đúng nhân vật đó.
   - BẮT BUỘC kết thúc bằng: "không chữ, không watermark, không logo, không đạo cụ, nhân vật không cầm hay tương tác với sản phẩm. Style: ${style}, --ar ${aspectRatio}".

3. Tạo Prompt ảnh môi trường (Environment Reference Prompt) cho mỗi địa điểm DUY NHẤT xuất hiện trong dự án.
   - Nếu nhiều cảnh chung 1 địa điểm, chỉ sinh 1 prompt môi trường cho địa điểm đó.
   - Nội dung: Mô tả bối cảnh góc rộng/trung tâm địa điểm.
   - BẮT BUỘC: Không người, không động vật, không chữ, không watermark, không logo.
   - Áp dụng đúng phong cách "${style}" và tỉ lệ "--ar ${aspectRatio}".
`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        characterReferencePrompt: {
          type: Type.STRING,
          description: "Khối prompt duy nhất mô tả toàn bộ nhân vật trong ảnh gộp tham chiếu",
        },
        individualCharacterPrompts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              characterId: { type: Type.STRING },
              characterName: { type: Type.STRING },
              prompt: { type: Type.STRING, description: "Prompt ảnh mẫu riêng cho nhân vật này" },
            },
            required: ["characterName", "prompt"],
          },
        },
        environmentPrompts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              location: { type: Type.STRING },
              prompt: { type: Type.STRING },
            },
            required: ["location", "prompt"],
          },
        },
      },
      required: ["characterReferencePrompt", "individualCharacterPrompts", "environmentPrompts"],
    };

    const result = await generateJson<any>([{ text: promptText }], schema);

    result.individualCharacterPrompts = (result.individualCharacterPrompts || []).map((ic: any, index: number) => ({
      characterId: ic.characterId || characters[index]?.id || `char_${index + 1}`,
      characterName: ic.characterName || characters[index]?.name || `Nhân vật ${index + 1}`,
      prompt: ic.prompt,
    }));

    result.environmentPrompts = result.environmentPrompts.map((e: any, index: number) => ({
      id: e.id || `env_${index + 1}`,
      location: e.location,
      prompt: e.prompt,
    }));

    res.json(result);
  } catch (error: any) {
    console.error("Error in /api/generate-reference-prompts:", error);
    res.status(500).json({ error: error.message || "Không thể tạo prompt tham chiếu." });
  }
});

// API Route 4: Generate Scene Prompts (Khối A: Initial Frame Image Prompt, Khối B: Image-to-Video Prompt)
app.post("/api/generate-scene-prompts", async (req, res) => {
  try {
    const {
      scenes,
      characters,
      style = "Hiện thực",
      aspectRatio = "9:16",
      characterReferencePrompt,
      environmentPrompts,
      productDescription,
    } = req.body;

    const promptText = `
Kịch bản từng cảnh:
${JSON.stringify(scenes, null, 2)}

Mô tả nhân vật gốc:
${JSON.stringify(characters, null, 2)}

Prompt tham chiếu nhân vật:
${characterReferencePrompt || "N/A"}

Prompt môi trường:
${JSON.stringify(environmentPrompts || [], null, 2)}

Mô tả sản phẩm (nếu có):
${productDescription || "Không có"}

Phong cách hình ảnh chọn: "${style}"
Tỉ lệ khung hình: "${aspectRatio}"

Nhiệm vụ của bạn: Tạo thẻ prompt cho từng cảnh trong kịch bản. Mỗi cảnh gồm đúng 2 khối:

--- KHỐI A: Prompt ảnh khởi đầu của cảnh (Initial Frame Image Prompt) ---
- Đây là prompt tạo ảnh tĩnh cho khung hình đầu tiên của cảnh (để dán vào Midjourney/Ideogram).
- Vì chưa có ảnh tham chiếu khi tạo ảnh này, prompt PHẢI tự chứa đầy đủ:
  1. Rút gọn mô tả ngoại hình nhân vật xuất hiện trong cảnh này (đủ để nhận diện đúng khuôn mặt/trang phục).
  2. Rút gọn mô tả bối cảnh địa điểm của cảnh.
  3. Mô tả tư thế, hành động, biểu cảm ngay tại KHOẢNH KHẮC MỞ ĐẦU cảnh (không tả cả quá trình).
  4. Nếu cảnh có sản phẩm, mô tả vị trí/xuất hiện của sản phẩm.
  5. Phong cách "${style}" và tỉ lệ "--ar ${aspectRatio}".
  6. Kết thúc bằng: "không chữ, không watermark, không logo".

--- KHỐI B: Prompt video của cảnh (Image-to-Video Prompt) ---
- Đây là prompt dán cùng với ảnh vừa tạo (Khối A) vào các công cụ AI Video (Kling, Runway, Luma, Pika...).
- NGUYÊN TẮC BẮT BUỘC DÀNH CHO KHỐI B:
  1. 'videoPrompt' (tiếng Anh): Viết bằng tiếng Anh chuẩn, MỘT đoạn văn xuôi liền mạch duy nhất mô tả toàn bộ diễn biến hành động từ đầu đến cuối cảnh. KHÔNG chia giây/shot, KHÔNG lặp lại mô tả ngoại hình hay bối cảnh. Kết thúc BẮT BUỘC bằng: "Do not add any text, icons, or symbols (including shopping cart icons) into the video."
  2. 'videoPromptVi' (tiếng Việt): Bản dịch tiếng Việt sát nghĩa tương ứng của 'videoPrompt' để hiển thị UI. Kết thúc BẮT BUỘC bằng dòng yêu cầu: "Không chèn thêm bất kỳ chữ, icon, hay biểu tượng nào (kể cả icon giỏ hàng) vào video."

--- TRƯỜNG "LOCATION" CỦA MỖI CẢNH ---
- Trường "location" của mỗi cảnh PHẢI lấy nguyên văn (copy chính xác, không diễn giải lại) một trong các giá trị "location" đã có sẵn trong danh sách environmentPrompts được truyền vào — không được tự đặt tên khác cho cùng một địa điểm.
`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        scenePrompts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sceneNumber: { type: Type.INTEGER },
              sceneTitle: { type: Type.STRING },
              location: { type: Type.STRING, description: "Địa điểm lấy nguyên văn từ environmentPrompts" },
              charactersPresent: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              initialFramePrompt: { type: Type.STRING, description: "Khối A - Prompt ảnh khởi đầu (tiếng Anh)" },
              initialFramePromptVi: { type: Type.STRING, description: "Khối A - Bản dịch tiếng Việt hiển thị UI" },
              videoPrompt: { type: Type.STRING, description: "Khối B - Prompt video image-to-video (tiếng Anh)" },
              videoPromptVi: { type: Type.STRING, description: "Khối B - Bản dịch tiếng Việt hiển thị UI" },
            },
            required: ["sceneNumber", "sceneTitle", "initialFramePrompt", "initialFramePromptVi", "videoPrompt", "videoPromptVi"],
          },
        },
      },
      required: ["scenePrompts"],
    };

    const result = await generateJson<any>([{ text: promptText }], schema);

    if (result && Array.isArray(result.scenePrompts) && Array.isArray(environmentPrompts)) {
      const validLocations = environmentPrompts.map((e: any) => e.location).filter(Boolean);
      if (validLocations.length > 0) {
        result.scenePrompts = result.scenePrompts.map((sp: any) => {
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

    res.json(result);
  } catch (error: any) {
    console.error("Error in /api/generate-scene-prompts:", error);
    res.status(500).json({ error: error.message || "Không thể tạo prompt từng cảnh." });
  }
});

// API Route 5: Refine individual prompt
app.post("/api/refine-prompt", async (req, res) => {
  try {
    const { currentPromptText, instruction, context } = req.body;

    const promptText = `
Prompt hiện tại:
"${currentPromptText || ""}"

Ngữ cảnh:
${JSON.stringify(context || {}, null, 2)}

Yêu cầu sửa đổi: "${instruction || "Hãy tạo một phiên bản viết lại khác linh hoạt, độc đáo và tối ưu hơn dựa trên ngữ cảnh kịch bản đã có."}"

Hãy viết lại prompt đạt chất lượng tối ưu nhất theo đúng các quy tắc prompt tạo ảnh/video ngắn, áp dụng yêu cầu sửa đổi của người dùng.
Trả về định dạng JSON { "newPrompt": "..." }.
`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        newPrompt: { type: Type.STRING },
      },
      required: ["newPrompt"],
    };

    const result = await generateJson<any>([{ text: promptText }], schema);
    res.json(result);
  } catch (error: any) {
    console.error("Error in /api/refine-prompt:", error);
    res.status(500).json({ error: error.message || "Không thể viết lại prompt." });
  }
});

// API Route 6: Rewrite scene block (Khối A - Image or Khối B - Video) automatically
app.post("/api/rewrite-scene-block", async (req, res) => {
  try {
    const { scenePrompt, blockType, style = "Hiện thực", aspectRatio = "9:16", characters = [] } = req.body;

    if (!scenePrompt || !blockType) {
      return res.status(400).json({ error: "Thiếu thông tin cảnh hoặc loại khối." });
    }

    let promptInstructions = "";
    if (blockType === "A") {
      promptInstructions = `
Tạo một phiên bản MỚI HOÀN TOÀN cho KHỐI A (Prompt ảnh tĩnh khởi đầu cảnh).
Dữ liệu cảnh:
- Cảnh ${scenePrompt.sceneNumber}: ${scenePrompt.sceneTitle}
- Địa điểm: ${scenePrompt.location}
- Nhân vật có mặt: ${(scenePrompt.charactersPresent || []).join(", ")}
- Prompt hiện tại: "${scenePrompt.initialFramePrompt}"
- Danh sách nhân vật gốc: ${JSON.stringify(characters, null, 2)}
- Phong cách: "${style}", Tỉ lệ: "${aspectRatio}"

Yêu cầu cho Khối A:
1. Tạo prompt ảnh tĩnh cho khung hình đầu tiên của cảnh.
2. Tự bao gồm rút gọn ngoại hình nhân vật + bối cảnh địa điểm + tư thế/biểu cảm tại khoảnh khắc mở đầu.
3. Phong cách "${style}" và tỉ lệ "--ar ${aspectRatio}".
4. BẮT BUỘC kết thúc bằng: "không chữ, không watermark, không logo".
`;
    } else {
      promptInstructions = `
Tạo một phiên bản MỚI HOÀN TOÀN cho KHỐI B (Prompt video Image-to-Video).
Dữ liệu cảnh:
- Cảnh ${scenePrompt.sceneNumber}: ${scenePrompt.sceneTitle}
- Địa điểm: ${scenePrompt.location}
- Nhân vật có mặt: ${(scenePrompt.charactersPresent || []).join(", ")}
- Prompt video hiện tại: "${scenePrompt.videoPrompt}"

Yêu cầu cho Khối B:
1. Viết thành MỘT đoạn văn xuôi liền mạch duy nhất tả toàn bộ diễn biến hành động của cảnh từ đầu đến cuối.
2. Không chia giây, không chia shot, không tả camera gượng ép.
3. KHÔNG mô tả lại ngoại hình hay bối cảnh địa điểm (vì đã có ảnh tham chiếu Khối A).
4. Chỉ giữ lại: hành động, chuyển động cơ thể, biểu cảm và lời thoại đồng bộ.
5. Kết thúc BẮT BUỘC bằng: "Không chèn thêm bất kỳ chữ, icon, hay biểu tượng nào (kể cả icon giỏ hàng) vào video."
`;
    }

    const schema = {
      type: Type.OBJECT,
      properties: {
        newPrompt: { type: Type.STRING },
      },
      required: ["newPrompt"],
    };

    const result = await generateJson<any>([{ text: promptInstructions }], schema);
    res.json(result);
  } catch (error: any) {
    console.error("Error in /api/rewrite-scene-block:", error);
    res.status(500).json({ error: error.message || "Không thể sinh lại prompt cảnh." });
  }
});

// Vite Middleware setup for dev vs production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
