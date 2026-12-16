import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const app = express();
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
});

app.post('/api/analyze-food', async (req, res) => {
  const ai = getAiClient();
  const { query, userGoal, isKeto, netCarbLimitG, remainingCalories } = req.body ?? {};
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Sila masukkan nama makanan atau hidangan.' });
  }
  if (!ai) {
    return res.status(503).json({
      fallback: true,
      error: 'Perkhidmatan Gemini belum dikonfigurasikan pada pelayan.',
    });
  }

  try {
    const prompt = `Analisis hidangan berikut secara terperinci untuk pengguna Malaysia (${userGoal || 'Kekal Sihat'}).
${isKeto ? `Pengguna berada dalam mod Keto (had karbo bersih ${netCarbLimitG || 30}g/hari).` : ''}
${typeof remainingCalories === 'number' ? `Baki kalori harian pengguna ialah ${Math.round(remainingCalories)} kcal.` : ''}

Makanan/Hidangan: "${query}"

Pulangkan JSON yang tepat dalam Bahasa Melayu mengikut skema. Anggarkan berat hidangan realistik Malaysia (contoh: 1 pinggan / 1 mangkuk / 1 gelas), pastikan kalori mematuhi formula Atwater (~ protein*4 + carbs*4 + fat*9), sertakan 1-2 alternatif lebih sihat dalam "alternatives", dan 2-3 langkah pengesahan dalam "agenticSteps".`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'Anda ialah pakar pemakanan klinikal Malaysia (NutriSync). Berikan jawapan fakta pemakanan yang realistik, tepat secara Atwater, dan ringkas dalam Bahasa Melayu.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            dishSummary: { type: 'string' },
            healthScore: { type: 'integer' },
            healthTip: { type: 'string' },
            confidenceNote: { type: 'string' },
            webSearchSummary: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  servingSize: { type: 'string' },
                  calories: { type: 'integer' },
                  proteinG: { type: 'number' },
                  carbsG: { type: 'number' },
                  fatG: { type: 'number' },
                  fiberG: { type: 'number' },
                  sugarG: { type: 'number' },
                  sodiumMg: { type: 'number' },
                  saturatedFatG: { type: 'number' },
                  confidencePercent: { type: 'integer' },
                  calculationNote: { type: 'string' },
                },
                required: ['name', 'servingSize', 'calories', 'proteinG', 'carbsG', 'fatG'],
              },
            },
            alternatives: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  servingSize: { type: 'string' },
                  calories: { type: 'integer' },
                  proteinG: { type: 'number' },
                  carbsG: { type: 'number' },
                  fatG: { type: 'number' },
                  fiberG: { type: 'number' },
                  sugarG: { type: 'number' },
                  sodiumMg: { type: 'number' },
                },
                required: ['name', 'servingSize', 'calories', 'proteinG', 'carbsG', 'fatG'],
              },
            },
            agenticSteps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  stepTitle: { type: 'string' },
                  detail: { type: 'string' },
                  status: { type: 'string' },
                },
                required: ['stepTitle', 'detail'],
              },
            },
          },
          required: ['dishSummary', 'healthScore', 'healthTip', 'items'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw);
    return res.json(parsed);
  } catch (err) {
    console.error('Gemini analyze-food error:', err);
    return res.status(502).json({
      fallback: true,
      error: err instanceof Error ? err.message : 'Gagal menghubungi analisis AI.',
    });
  }
});

app.post('/api/analyze-label', async (req, res) => {
  const ai = getAiClient();
  const { ocrText, imageBase64, mimeType } = req.body ?? {};
  if (!ocrText && !imageBase64) {
    return res.status(400).json({ error: 'Sila berikan teks OCR atau gambar label pemakanan.' });
  }
  if (!ai) {
    return res.status(503).json({
      fallback: true,
      error: 'Perkhidmatan Gemini belum dikonfigurasikan pada pelayan.',
    });
  }

  try {
    const schema = {
      type: 'object',
      properties: {
        productName: { type: 'string' },
        servingSizeValue: { type: 'number' },
        servingSizeUnit: { type: 'string' },
        rawOcrText: { type: 'string' },
        per100: {
          type: 'object',
          properties: {
            energyValue: { type: 'number' },
            energyUnit: { type: 'string' },
            proteinG: { type: 'number' },
            carbsG: { type: 'number' },
            fatG: { type: 'number' },
            saturatedFatG: { type: 'number' },
            sugarG: { type: 'number' },
            fiberG: { type: 'number' },
            sodiumValue: { type: 'number' },
            sodiumKind: { type: 'string' },
            sodiumUnit: { type: 'string' },
          },
        },
        perServing: {
          type: 'object',
          properties: {
            energyValue: { type: 'number' },
            energyUnit: { type: 'string' },
            proteinG: { type: 'number' },
            carbsG: { type: 'number' },
            fatG: { type: 'number' },
            saturatedFatG: { type: 'number' },
            sugarG: { type: 'number' },
            fiberG: { type: 'number' },
            sodiumValue: { type: 'number' },
            sodiumKind: { type: 'string' },
            sodiumUnit: { type: 'string' },
          },
        },
        snippets: {
          type: 'object',
          properties: {
            ENERGY: { type: 'string' },
            PROTEIN: { type: 'string' },
            CARBS: { type: 'string' },
            FAT: { type: 'string' },
            SATURATED_FAT: { type: 'string' },
            SUGAR: { type: 'string' },
            FIBER: { type: 'string' },
            SODIUM: { type: 'string' },
          },
        },
      },
    };

    const instructionText = `Extract nutrition facts strictly as printed on the Malaysian/Indonesian/English nutrition label.
Rules:
1. Never invent numbers not shown on the label. Omit missing fields rather than guessing.
2. Separate "per 100g / 100ml" (per100) from "per serving / setiap hidangan" (perServing).
3. Keep energyUnit as "kcal" or "kJ" exactly as printed.
4. For sodium/salt, set sodiumKind to "sodium" or "salt", and sodiumUnit to "mg" or "g".
5. Include exact short source substrings in snippets and rawOcrText if reading from an image.`;

    const input = imageBase64
      ? [
          {
            type: 'image' as const,
            mime_type: typeof mimeType === 'string' && mimeType ? mimeType : 'image/jpeg',
            data: String(imageBase64).replace(/^data:[^;]+;base64,/, ''),
          },
          {
            type: 'text' as const,
            text: `${instructionText}\nRead the nutrition facts table from this product label image.`,
          },
        ]
      : `${instructionText}\n\nOCR TEXT:\n${ocrText}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw);
    return res.json(parsed);
  } catch (err) {
    console.error('Gemini analyze-label error:', err);
    return res.status(502).json({
      fallback: true,
      error: err instanceof Error ? err.message : 'Gagal membaca label pemakanan.',
    });
  }
});

app.post('/api/ask-ai', async (req, res) => {
  const ai = getAiClient();
  const { question, contextSummary } = req.body ?? {};
  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: 'Sila masukkan soalan anda.' });
  }
  if (!ai) {
    return res.status(503).json({
      fallback: true,
      error: 'Perkhidmatan Gemini belum dikonfigurasikan pada pelayan.',
    });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `Konteks pemakanan pengguna hari ini: ${contextSummary || 'Tiada ringkasan.'}\n\nSoalan pengguna: ${question}`,
      system_instruction:
        'Anda ialah jurulatih pemakanan dan kesihatan NutriSync. Jawab dalam Bahasa Melayu yang mesra, ringkas, berasaskan sains pemakanan, dan terus kepada tindakan praktikal (maksimum 150 patah perkataan).',
      store: false,
    });
    return res.json({ answer: interaction.output_text?.trim() || 'Maaf, tiada jawapan dijana.' });
  } catch (err) {
    console.error('Gemini ask-ai error:', err);
    return res.status(502).json({
      fallback: true,
      error: err instanceof Error ? err.message : 'Gagal menghubungi pembantu AI.',
    });
  }
});

app.get('/api/barcode/:code', async (req, res) => {
  const code = (req.params.code || '').replace(/[^0-9A-Za-z]/g, '');
  if (!code) {
    return res.status(400).json({ error: 'Kod bar tidak sah.' });
  }
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json`, {
      headers: {
        'User-Agent': 'NutriSyncWeb/2.2.2 (contact@nutrisync.app)',
      },
    });
    if (!response.ok) {
      return res.status(404).json({ error: 'Produk tidak ditemui di OpenFoodFacts.' });
    }
    const payload = (await response.json()) as {
      status?: number;
      product?: {
        product_name?: string;
        product_name_ms?: string;
        brands?: string;
        serving_size?: string;
        nutriments?: Record<string, number | undefined>;
      };
    };

    if (payload.status !== 1 || !payload.product) {
      return res.status(404).json({ error: 'Produk tiada dalam pangkalan data OpenFoodFacts.' });
    }

    const p = payload.product;
    const n = p.nutriments || {};
    const name = p.product_name_ms || p.product_name || `Produk ${code}`;
    const brand = p.brands ? `${p.brands} — ` : '';
    const kcal = Math.round(
      Number(n['energy-kcal_serving'] ?? n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0)
    );
    const proteinG = Number(n['proteins_serving'] ?? n['proteins_100g'] ?? 0);
    const carbsG = Number(n['carbohydrates_serving'] ?? n['carbohydrates_100g'] ?? 0);
    const fatG = Number(n['fat_serving'] ?? n['fat_100g'] ?? 0);
    const fiberG = Number(n['fiber_serving'] ?? n['fiber_100g'] ?? 0);
    const sugarG = Number(n['sugars_serving'] ?? n['sugars_100g'] ?? 0);
    const sodiumMg = Math.round(Number(n['sodium_serving'] ?? n['sodium_100g'] ?? 0) * 1000);
    const saturatedFatG = Number(n['saturated-fat_serving'] ?? n['saturated-fat_100g'] ?? 0);
    const hasServing = n['energy-kcal_serving'] !== undefined;

    return res.json({
      name: `${brand}${name}`,
      servingSize: hasServing && p.serving_size ? p.serving_size : '100g / 100ml',
      calories: kcal,
      proteinG: Number(proteinG.toFixed(1)),
      carbsG: Number(carbsG.toFixed(1)),
      fatG: Number(fatG.toFixed(1)),
      fiberG: Number(fiberG.toFixed(1)),
      sugarG: Number(sugarG.toFixed(1)),
      sodiumMg,
      saturatedFatG: Number(saturatedFatG.toFixed(1)),
      confidencePercent: 92,
      calculationNote: `Diambil daripada OpenFoodFacts (Kod Bar: ${code})`,
    });
  } catch (err) {
    console.error('OpenFoodFacts proxy error:', err);
    return res.status(502).json({ error: 'Ralat rangkaian OpenFoodFacts.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NutriSync server running on http://localhost:${PORT}`);
  });
}

startServer();
