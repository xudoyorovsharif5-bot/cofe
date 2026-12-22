require("dotenv").config();

const express = require("express");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const OpenAI = require("openai");
const { toFile } = require("openai/uploads");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const publicDir = path.join(__dirname, "public");
const generatedDir = path.join(__dirname, "generated");

fs.mkdirSync(generatedDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)) {
      return cb(new Error("Faqat PNG, JPG yoki WebP rasm yuklang."));
    }
    cb(null, true);
  }
});

app.use(express.json({ limit: "1mb" }));
app.use(express.static(publicDir));
app.use("/generated", express.static(generatedDir));

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("OPENAI_API_KEY topilmadi. .env fayliga API kalitini kiriting.");
    error.status = 503;
    throw error;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function buildPrompt({ productName, description, style, format, extraPrompt }) {
  const styles = {
    premium: "premium luxury commercial photography, elegant art direction, refined typography, sophisticated lighting",
    minimal: "minimal clean advertising design, lots of negative space, simple composition, modern typography",
    nature: "natural organic advertising style, fresh ingredients, botanical details, warm daylight",
    bold: "bold energetic campaign, strong contrast, expressive composition, impactful headline",
    vintage: "tasteful retro editorial advertising, film texture, warm nostalgic palette"
  };
  const formats = {
    square: "square 1:1 social media advertisement",
    portrait: "vertical 4:5 social media advertisement",
    story: "vertical 9:16 story advertisement",
    landscape: "horizontal 16:9 web banner advertisement"
  };

  return [
    "Create a polished, commercially usable product advertisement.",
    `Product: ${productName || "the uploaded product"}.`,
    description ? `Product details: ${description}.` : "",
    `Art direction: ${styles[style] || styles.premium}.`,
    `Layout: ${formats[format] || formats.square}.`,
    "Keep the product recognizable and visually accurate. Make the product the main focal point.",
    "Use professional studio lighting, balanced composition, realistic materials, crisp details and a cohesive color palette.",
    "If text is included, keep it short, correctly spelled, readable and well placed. Do not invent certifications, prices, health claims or brand logos.",
    extraPrompt ? `Additional direction: ${extraPrompt}.` : "",
    "Output one finished advertisement image, without mockup frames or watermarks."
  ].filter(Boolean).join("\n");
}

app.post("/api/generate", upload.single("productImage"), async (req, res, next) => {
  try {
    const client = getClient();
    const { productName, description, style, format, extraPrompt, mode } = req.body;
    const prompt = buildPrompt({ productName, description, style, format, extraPrompt });
    let result;

    if (mode === "edit" && req.file) {
      result = await client.images.edit({
        model: "gpt-image-2.6-flare",
        image: await toFile(req.file.buffer, req.file.originalname, { type: req.file.mimetype }),
        prompt,
        size: format === "landscape" ? "1536x1024" : format === "story" ? "1024x1536" : "1024x1024"
      });
    } else {
      result = await client.images.generate({
        model: "gpt-image-2.6-flare",
        prompt: req.file ? `${prompt}\nUse the uploaded product image as the visual reference and preserve the product.` : prompt,
        size: format === "landscape" ? "1536x1024" : format === "story" || format === "portrait" ? "1024x1536" : "1024x1024",
        n: 1
      });
    }

    const imageData = result.data && result.data[0] && result.data[0].b64_json;
    if (!imageData) throw new Error("AI xizmatidan rasm qaytmadi.");

    const filename = `ad-${Date.now()}.png`;
    fs.writeFileSync(path.join(generatedDir, filename), Buffer.from(imageData, "base64"));
    res.json({ ok: true, imageUrl: `/generated/${filename}`, prompt });
  } catch (error) {
    next(error);
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, apiKeyConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || (err.message && err.message.includes("File too large") ? 413 : 500);
  res.status(status).json({
    ok: false,
    error: status === 500
      ? "Rasm yaratishda xatolik yuz berdi. API kaliti, hisob holati va server logini tekshiring."
      : err.message
  });
});

app.listen(PORT, () => {
  console.log(`AI Ad Studio: http://localhost:${PORT}`);
});