import { SampleIdea } from '../types';

export const SAMPLE_IDEAS: SampleIdea[] = [
  {
    title: "🎧 Review Tai nghe chống ồn",
    category: "Sản phẩm",
    hasProduct: true,
    description: "Video review tai nghe không dây chống ồn chủ động trong tình huống văn phòng ồn ào và chuyến xe buýt giờ cao điểm.",
  },
  {
    title: "🍰 Tiệm bánh ngọt khởi nghiệp",
    category: "Câu chuyện",
    hasProduct: true,
    description: "Câu chuyện truyền cảm hứng của cô gái trẻ vượt qua thử thách để tự tay làm ra những chiếc bánh ngọt thơm lừng tại tiệm bánh riêng.",
  },
  {
    title: "☕ Vlog Cà phê phong cách Địa Trung Hải",
    category: "Vlog / LIFESTYLE",
    hasProduct: false,
    description: "Một ngày dạo quanh không gian quán cà phê phong cách Santorini ngập tràn ánh nắng, thưởng thức bánh pastry cùng bạn thân.",
  },
  {
    title: "🚀 Phim viễn tưởng Điệp viên thời gian",
    category: "Phim ngắn AI",
    hasProduct: false,
    description: "Phim ngắn kịch tính về điệp viên du hành thời gian trở về quá khứ tìm lại chìa khóa bí mật giải cứu trái đất.",
  },
  {
    title: "🍳 Nồi chiên không dầu 15 phút",
    category: "Gia dụng",
    hasProduct: true,
    description: "Trải nghiệm unbox và nấu bữa tối giòn rụm thơm ngon bằng nồi chiên không dầu thông minh cho gia đình trẻ bận rộn.",
  },
];

export const VISUAL_STYLES = [
  { id: "Hiện thực", name: "Hiện thực (Photorealistic)", promptTag: "Photorealistic, highly detailed 8k, natural studio lighting, ultra-realistic texture" },
  { id: "Điện ảnh 35mm", name: "Điện ảnh (Cinematic 35mm)", promptTag: "Cinematic film still, 35mm lens, moody lighting, shallow depth of field, blockbuster movie aesthetic" },
  { id: "Hoạt hình 3D", name: "Hoạt hình 3D (Pixar/Disney)", promptTag: "3D animation style, Pixar inspired, smooth textures, vibrant color palette, expressiveness" },
  { id: "Anime Nhật Bản", name: "Anime / Manga", promptTag: "Makoto Shinkai style anime, detailed hand-drawn aesthetic, dramatic skies, expressive eyes" },
  { id: "Cyberpunk", name: "Cyberpunk Neon", promptTag: "Cyberpunk aesthetic, glowing neon lights, futuristic city rain reflections, high tech dark visual" },
  { id: "Chân dung Studio", name: "Chân dung Studio", promptTag: "Professional studio portrait, rembrandt lighting, sharp focus, clean backdrop" },
  { id: "Vintage 90s", name: "Vintage / Retro 90s", promptTag: "90s nostalgic film photo, subtle film grain, warm muted tones, retro vibe" },
];

export const ASPECT_RATIOS = [
  { value: "9:16", label: "9:16 (TikTok, Reels, Shorts)", desc: "Khung hình dọc tiêu chuẩn cho video ngắn" },
  { value: "16:9", label: "16:9 (YouTube, TV, PC)", desc: "Khung hình ngang truyền thống" },
  { value: "1:1", label: "1:1 (Instagram Square)", desc: "Khung hình vuông cân đối" },
  { value: "4:3", label: "4:3 (Màn ảnh cổ điển)", desc: "Khung hình vuông chuẩn điện ảnh xưa" },
];
