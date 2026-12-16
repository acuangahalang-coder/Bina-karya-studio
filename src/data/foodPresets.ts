import { ClarificationPrompt, FoodItem } from '../types';

export interface FoodPreset {
  keywords: string[];
  item: FoodItem;
  clarificationPrompt?: ClarificationPrompt;
  alternatives?: FoodItem[];
}

function makeItem(
  name: string,
  servingSize: string,
  calories: number,
  proteinG: number,
  carbsG: number,
  fatG: number,
  fiberG = 0,
  sugarG = 0,
  sodiumMg = 0,
  saturatedFatG = 0
): FoodItem {
  return {
    id: `preset_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
    name,
    servingSize,
    calories,
    proteinG,
    carbsG,
    fatG,
    fiberG,
    sugarG,
    sodiumMg,
    saturatedFatG,
    confidencePercent: 90,
  };
}

export const ALL_PRESETS: FoodPreset[] = [
  {
    keywords: ['nasi lemak ayam', 'nasi lemak ayam goreng', 'nasi lemak telur ayam'],
    item: makeItem('Nasi Lemak Ayam Goreng', '1 pinggan (360g)', 640, 26, 62, 32, 3, 5, 780, 11),
    alternatives: [
      makeItem('Nasi Lemak Biasa (Telur Rebus)', '1 pinggan (230g)', 390, 12, 52, 15, 2.5, 4, 480, 6),
      makeItem('Nasi Kukus Ayam Bakar', '1 pinggan (320g)', 470, 32, 54, 13, 3, 3, 520, 3.5),
    ],
  },
  {
    keywords: ['nasi lemak', 'nasi lemak biasa', 'nasi lemak telur'],
    item: makeItem('Nasi Lemak Biasa (Telur & Ikan Bilis)', '1 bungkus/pinggan (230g)', 390, 12, 52, 15, 2.5, 4, 480, 6),
    alternatives: [
      makeItem('Nasi Kerabu Ayam Percik', '1 pinggan (340g)', 480, 28, 56, 15, 4, 5, 620, 4),
    ],
  },
  {
    keywords: ['nasi ayam', 'chicken rice', 'nasi ayam hainan', 'nasi ayam panggang'],
    item: makeItem('Nasi Ayam (Hainan / Panggang)', '1 pinggan (340g)', 590, 29, 64, 23, 2, 3, 890, 6.5),
    alternatives: [
      makeItem('Nasi Ayam Kukus (Tanpa Kulit)', '1 pinggan (330g)', 460, 31, 60, 10, 2, 2, 690, 2.5),
    ],
  },
  {
    keywords: ['nasi goreng kampung', 'nasi goreng'],
    item: makeItem('Nasi Goreng Kampung', '1 pinggan (320g)', 580, 18, 66, 26, 3, 4, 920, 6),
    alternatives: [
      makeItem('Nasi Goreng Cina (Kurang Minyak)', '1 pinggan (300g)', 470, 16, 64, 16, 2, 3, 740, 3.5),
    ],
  },
  {
    keywords: ['nasi briyani', 'nasi beriani', 'nasi kandar'],
    item: makeItem('Nasi Briyani / Kandar Ayam', '1 pinggan (400g)', 740, 31, 82, 31, 4, 6, 1050, 9),
  },
  {
    keywords: ['nasi kerabu'],
    item: makeItem('Nasi Kerabu Ayam Bakar', '1 pinggan (340g)', 490, 29, 58, 15, 4.5, 4, 640, 4),
  },
  {
    keywords: ['nasi putih', 'nasi kukus', 'white rice', 'rice'],
    item: makeItem('Nasi Putih Kukus', '1 mangkuk/senduk penuh (180g)', 234, 4.5, 51, 0.5, 0.8, 0.2, 5, 0.1),
  },
  {
    keywords: ['bubur ayam', 'porridge', 'bubur nasi'],
    item: makeItem('Bubur Ayam', '1 mangkuk (350g)', 260, 14, 34, 7, 1.5, 2, 760, 1.5),
  },
  {
    keywords: ['roti canai telur', 'roti telur'],
    item: makeItem('Roti Canai Telur + Kuah Dal', '1 keping (155g)', 410, 12, 49, 18, 2.5, 3, 610, 7),
  },
  {
    keywords: ['roti canai', 'roti kosong', 'prata'],
    item: makeItem('Roti Canai Kosong + Kuah Dal', '1 keping (105g)', 315, 7.5, 44, 12, 2, 2.5, 490, 5),
    alternatives: [
      makeItem('Capati + Kuah Dal', '1 keping (95g)', 195, 6.5, 33, 3.5, 4, 1.5, 310, 0.8),
      makeItem('Tosai + Kuah Kelapa', '1 keping (120g)', 180, 5, 32, 3, 2, 1, 290, 1),
    ],
  },
  {
    keywords: ['capati', 'chapati'],
    item: makeItem('Capati + Kuah Dal', '1 keping (95g)', 195, 6.5, 33, 3.5, 4, 1.5, 310, 0.8),
  },
  {
    keywords: ['tosai', 'thosai', 'dosa'],
    item: makeItem('Tosai Biasa + Chutney', '1 keping (120g)', 180, 5, 32, 3, 2, 1, 290, 1),
  },
  {
    keywords: ['mee goreng', 'mi goreng', 'maggi goreng', 'mee goreng mamak'],
    item: makeItem('Mee Goreng Mamak', '1 pinggan (330g)', 590, 17, 72, 26, 3.5, 6, 1180, 6.5),
  },
  {
    keywords: ['char kuey teow', 'kuey teow goreng', 'kuetiau goreng'],
    item: makeItem('Char Kuey Teow', '1 pinggan (320g)', 640, 20, 64, 34, 2.5, 4, 1120, 8),
  },
  {
    keywords: ['laksa penang', 'asam laksa', 'laksa'],
    item: makeItem('Asam Laksa Pulau Pinang', '1 mangkuk (380g)', 365, 19, 54, 7.5, 3.5, 5, 980, 1.8),
  },
  {
    keywords: ['laksa lemak', 'curry laksa', 'mee kari', 'mi kari'],
    item: makeItem('Mee Kari / Laksa Lemak', '1 mangkuk (420g)', 560, 21, 56, 28, 3, 4, 1250, 13),
  },
  {
    keywords: ['bihun sup', 'mi sup', 'sup ayam mi', 'mee sup'],
    item: makeItem('Bihun Sup Ayam', '1 mangkuk (380g)', 310, 18, 44, 6.5, 2, 2, 820, 1.5),
  },
  {
    keywords: ['sate ayam', 'satay ayam', 'sate', 'satay'],
    item: makeItem('Sate Ayam (5 Cucuk + Kuah Kacang)', '5 cucuk (160g)', 365, 24, 18, 22, 2.5, 7, 520, 4.5),
  },
  {
    keywords: ['ayam goreng', 'fried chicken', 'kfc', 'kepci'],
    item: makeItem('Ayam Goreng Berempah / Rangup', '1 ketul sederhana (140g)', 340, 24, 12, 22, 0.5, 0.5, 540, 6),
    alternatives: [
      makeItem('Ayam Bakar / Panggang (Tanpa Kulit)', '1 ketul (140g)', 210, 30, 2, 8.5, 0, 1, 360, 2.2),
    ],
  },
  {
    keywords: ['dada ayam', 'chicken breast', 'ayam bakar', 'ayam grill'],
    item: makeItem('Dada Ayam Panggang', '1 ketul (150g)', 235, 42, 0, 6.5, 0, 0, 240, 1.8),
  },
  {
    keywords: ['ikan bakar', 'siakap bakar', 'kembung bakar'],
    item: makeItem('Ikan Bakar (Dengan Sambal)', '1 ekor sederhana (180g)', 245, 31, 5, 11, 0.5, 2, 460, 2.4),
  },
  {
    keywords: ['ikan goreng', 'ikan kembung goreng'],
    item: makeItem('Ikan Kembung Goreng', '1 ekor (110g)', 215, 22, 2, 13, 0, 0, 260, 3),
  },
  {
    keywords: ['rendang daging', 'rendang ayam', 'rendang'],
    item: makeItem('Rendang Daging / Ayam', '1 mangkuk kecil (120g)', 295, 22, 6, 20, 1, 2.5, 490, 9),
  },
  {
    keywords: ['sup ayam', 'chicken soup'],
    item: makeItem('Sup Ayam Kampung', '1 mangkuk (300g)', 195, 19, 10, 8.5, 1.5, 1.5, 680, 2.2),
  },
  {
    keywords: ['tom yam', 'tomyam', 'tom yum'],
    item: makeItem('Tom Yam Campur / Ayam', '1 mangkuk (350g)', 230, 20, 14, 10, 2, 4, 1100, 2.5),
  },
  {
    keywords: ['telur rebus', 'boiled egg', 'telur'],
    item: makeItem('Telur Rebus', '2 biji (100g)', 155, 13, 1.1, 10.6, 0, 0.6, 124, 3.3),
  },
  {
    keywords: ['telur mata', 'telur goreng', 'fried egg'],
    item: makeItem('Telur Goreng Mata Kerbau', '1 biji (55g)', 105, 6.5, 0.6, 8.5, 0, 0.4, 95, 2.4),
  },
  {
    keywords: ['telur separuh masak', 'half boiled egg'],
    item: makeItem('Telur Separuh Masak', '2 biji (100g)', 145, 12.6, 1.0, 10, 0, 0.5, 130, 3.1),
  },
  {
    keywords: ['pisang', 'banana', 'pisang emas', 'pisang berangan'],
    item: makeItem('Pisang Berangan', '1 biji sederhana (115g)', 105, 1.3, 27, 0.4, 3.1, 14, 1, 0.1),
  },
  {
    keywords: ['epal', 'apple'],
    item: makeItem('Epal Merah / Hijau', '1 biji sederhana (180g)', 95, 0.5, 25, 0.3, 4.4, 19, 2, 0.1),
  },
  {
    keywords: ['betik', 'papaya'],
    item: makeItem('Betik Segar', '1 potong besar (160g)', 68, 0.8, 17, 0.4, 2.7, 12, 12, 0.1),
  },
  {
    keywords: ['tembikai', 'watermelon'],
    item: makeItem('Tembikai Merah', '1 potong (200g)', 60, 1.2, 15, 0.3, 0.8, 12, 2, 0),
  },
  {
    keywords: ['avokado', 'avocado'],
    item: makeItem('Avokado Segar', '1/2 biji (75g)', 120, 1.5, 6.4, 11, 5, 0.5, 5, 1.6),
  },
  {
    keywords: ['oatmeal', 'oat', 'rolled oats', 'quaker'],
    item: makeItem('Oatmeal Kosong (Air/Susu Rendah Lemak)', '1 mangkuk (240g)', 195, 7, 33, 3.5, 4.5, 3, 45, 0.8),
  },
  {
    keywords: ['salad ayam', 'chicken salad', 'caesar salad'],
    item: makeItem('Salad Dada Ayam Bakar', '1 mangkuk besar (280g)', 295, 30, 14, 13, 4.5, 4, 480, 2.5),
  },
  {
    keywords: ['sandwich telur', 'egg sandwich', 'roti telur mayo'],
    item: makeItem('Sandwich Telur (Roti Wholemeal)', '2 keping (150g)', 285, 14, 29, 12, 3.8, 4, 490, 2.5),
  },
  {
    keywords: ['roti bakar', 'kaya toast', 'roti bakar kaya'],
    item: makeItem('Roti Bakar Kaya & Mentega', '2 keping (110g)', 320, 6.5, 46, 12, 2, 16, 390, 6),
  },
  {
    keywords: ['teh tarik', 'teh susu'],
    item: makeItem('Teh Tarik Manis', '1 gelas (250ml)', 150, 2.5, 24, 4.8, 0, 21, 55, 2.8),
    alternatives: [
      makeItem('Teh O Kosong (Tanpa Gula)', '1 gelas (250ml)', 2, 0, 0.5, 0, 0, 0, 5, 0),
      makeItem('Teh O Kurang Manis', '1 gelas (250ml)', 45, 0, 11, 0, 0, 11, 5, 0),
    ],
  },
  {
    keywords: ['milo ais', 'milo panas', 'milo'],
    item: makeItem('Milo Ais Susu Pekat', '1 gelas (280ml)', 215, 5, 34, 6.5, 1, 26, 95, 3.5),
    alternatives: [
      makeItem('Milo Kosong O (Tanpa Susu Pekat)', '1 gelas (250ml)', 95, 3, 15, 2.5, 1, 9, 45, 1.2),
    ],
  },
  {
    keywords: ['kopi o', 'americano', 'black coffee', 'kopi kosong'],
    item: makeItem('Kopi O Kosong / Americano', '1 cawan (240ml)', 5, 0.3, 0.5, 0, 0, 0, 5, 0),
  },
  {
    keywords: ['kopi tarik', 'kopi susu', 'nescafe tarik', 'latte'],
    item: makeItem('Kopi Susu / Latte', '1 cawan (250ml)', 140, 4.5, 18, 5.2, 0, 16, 70, 3),
  },
  {
    keywords: ['air kelapa', 'coconut water'],
    item: makeItem('Air Kelapa Muda Segar', '1 gelas (300ml)', 58, 1.5, 13, 0.4, 1, 9, 85, 0.2),
  },
  {
    keywords: ['air kosong', 'air suam', 'water', 'air mineral'],
    item: makeItem('Air Kosong / Mineral', '1 gelas (250ml)', 0, 0, 0, 0, 0, 0, 0, 0),
  },
  {
    keywords: ['karipap', 'curry puff'],
    item: makeItem('Karipap Kentang / Ayam', '2 biji (110g)', 290, 6, 33, 15, 2, 2.5, 360, 5),
  },
  {
    keywords: ['pisang goreng', 'goreng pisang'],
    item: makeItem('Pisang Goreng', '3 keping (135g)', 315, 3, 46, 13.5, 2.5, 16, 140, 4),
  },
  {
    keywords: ['kuih lapis', 'seri muka', 'kuih melayu', 'kuih'],
    item: makeItem('Kuih Tradisional Melayu (Seri Muka / Lapis)', '2 potong (110g)', 240, 3.5, 41, 7, 1, 18, 160, 4.5),
  },
  {
    keywords: ['burger daging', 'burger ayam', 'burger', 'ramly burger'],
    item: makeItem('Burger Jalanan (Ayam/Daging Special)', '1 biji (210g)', 520, 22, 42, 29, 2, 6, 950, 10),
  },
  {
    keywords: ['salmon', 'ikan salmon', 'grilled salmon'],
    item: makeItem('Ikan Salmon Bakar / Pan-Seared', '1 keping (150g)', 305, 31, 0, 19.5, 0, 0, 95, 4),
  },
  {
    keywords: ['tauhu goreng', 'tempe goreng', 'tauhu'],
    item: makeItem('Tauhu & Tempe Goreng', '2 keping (120g)', 210, 15, 9, 13, 2, 1, 190, 2.2),
  },
  {
    keywords: ['sayur campur', 'kangkung belacan', 'kailan ikan masin', 'sayur'],
    item: makeItem('Sayur Campur Tumis', '1 pinggan kecil (150g)', 110, 3.5, 10, 6.5, 3.5, 3, 420, 1.2),
  },
  {
    keywords: ['protein shake', 'whey protein'],
    item: makeItem('Whey Protein Shake (Air)', '1 skop (30g + 300ml)', 120, 24, 3, 1.5, 0.5, 1.5, 110, 0.8),
  },
  {
    keywords: ['yogurt', 'greek yogurt'],
    item: makeItem('Greek Yogurt Asli (Tanpa Gula)', '1 cawan kecil (150g)', 105, 14, 6, 2.5, 0, 5, 65, 1.5),
  },
  {
    keywords: ['kacang badam', 'almond', 'kacang'],
    item: makeItem('Badam Panggang (Tanpa Garam)', '1 genggam (28g)', 165, 6, 6, 14, 3.5, 1.2, 1, 1.1),
  },
];

export const QUICK_FOOD_PILLS: string[] = [
  'Nasi Lemak Ayam',
  'Roti Canai',
  'Teh Tarik',
  'Nasi Ayam',
  'Mee Goreng',
  'Telur Rebus',
  'Dada Ayam Bakar',
  'Pisang',
];

export function checkClarification(query: string): ClarificationPrompt | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  if (q === 'mi' || q === 'mee' || q === 'noodle' || q === 'noodles') {
    return {
      question: 'Jenis hidangan mi manakah yang anda makan?',
      options: [
        { label: 'Mee Goreng Mamak', queryValue: 'Mee Goreng Mamak' },
        { label: 'Mee Kari / Laksa Lemak', queryValue: 'Mee Kari' },
        { label: 'Bihun Sup Ayam (Lebih Ringan)', queryValue: 'Bihun Sup Ayam' },
        { label: 'Char Kuey Teow', queryValue: 'Char Kuey Teow' },
      ],
    };
  }
  if (q === 'roti' || q === 'bread') {
    return {
      question: 'Jenis roti apakah yang anda pilih?',
      options: [
        { label: 'Roti Canai Kosong', queryValue: 'Roti Canai' },
        { label: 'Roti Canai Telur', queryValue: 'Roti Canai Telur' },
        { label: 'Capati + Kuah Dal', queryValue: 'Capati' },
        { label: 'Roti Bakar Kaya & Mentega', queryValue: 'Roti Bakar Kaya' },
      ],
    };
  }
  if (q === 'kopi' || q === 'coffee' || q === 'teh') {
    return {
      question: 'Bagaimanakah penyediaan minuman ini?',
      options: [
        { label: 'Kosong (Tanpa Gula)', queryValue: q.includes('kopi') ? 'Kopi O Kosong' : 'Teh O Kosong' },
        { label: 'Susu Pekat / Tarik', queryValue: q.includes('kopi') ? 'Kopi Susu' : 'Teh Tarik' },
      ],
    };
  }
  if (q === 'ayam' || q === 'chicken') {
    return {
      question: 'Cara masakan ayam apakah yang anda makan?',
      options: [
        { label: 'Ayam Goreng Berempah', queryValue: 'Ayam Goreng' },
        { label: 'Dada Ayam Panggang / Bakar', queryValue: 'Dada Ayam Panggang' },
        { label: 'Sup Ayam', queryValue: 'Sup Ayam' },
      ],
    };
  }
  if (q === 'nasi' || q === 'rice') {
    return {
      question: 'Hidangan nasi yang manakah anda maksudkan?',
      options: [
        { label: 'Nasi Putih Kukus', queryValue: 'Nasi Putih' },
        { label: 'Nasi Lemak Ayam', queryValue: 'Nasi Lemak Ayam' },
        { label: 'Nasi Ayam Hainan', queryValue: 'Nasi Ayam' },
        { label: 'Nasi Goreng Kampung', queryValue: 'Nasi Goreng Kampung' },
      ],
    };
  }
  return null;
}

export function matchLocalPreset(query: string): FoodPreset | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  // Exact keyword match first
  for (const preset of ALL_PRESETS) {
    if (preset.keywords.some((kw) => q === kw)) {
      return preset;
    }
  }
  // Substring match prioritizing longest keyword
  let best: { preset: FoodPreset; score: number } | null = null;
  for (const preset of ALL_PRESETS) {
    for (const kw of preset.keywords) {
      if (q.includes(kw) || kw.includes(q)) {
        const score = kw.length * (q.includes(kw) ? 2 : 1);
        if (!best || score > best.score) {
          best = { preset, score };
        }
      }
    }
  }
  return best?.preset ?? null;
}

export function searchCandidates(query: string, limit = 8): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return ALL_PRESETS.slice(0, limit).map((p) => p.item);
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: { item: FoodItem; score: number }[] = [];

  for (const preset of ALL_PRESETS) {
    const haystack = `${preset.item.name} ${preset.keywords.join(' ')}`.toLowerCase();
    let score = 0;
    if (preset.item.name.toLowerCase().startsWith(q)) score += 20;
    if (preset.keywords.some((k) => k === q)) score += 25;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 5;
    }
    if (score > 0) {
      scored.push({ item: preset.item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export function matchLocalMeals(query: string): FoodItem[] {
  const segments = query
    .split(/[,+]|\bdan\b|\band\b|\bdgn\b|\bwith\b/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length <= 1) {
    const single = matchLocalPreset(query);
    return single ? [single.item] : [];
  }

  const matched: FoodItem[] = [];
  for (const seg of segments) {
    const found = matchLocalPreset(seg);
    if (found) {
      matched.push(found.item);
    }
  }
  return matched;
}
