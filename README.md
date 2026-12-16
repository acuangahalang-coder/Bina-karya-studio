# NutriSync

Smart Nutrition, Intermittent Fasting & Food Logging web application (rewritten from Android Kotlin/Jetpack Compose to React + TypeScript + Express + Tailwind CSS).

## Features
- **Diari Kalori & Makro**: Daily calorie donut (`Baki = Sasaran - Makanan + Senaman`), macro breakdown (Protein, Karbohidrat/Karbo Bersih, Lemak), hydration tracker, workout logger, weight-calibrated step counter, and categorized food diary with *Salin Semalam*.
- **Analisis Makanan & Pengimbas Label (3-Lapis)**: Instant Malaysian & international food search, portion scaling (`0.5x–4.0x`), drink sweetness switcher, healthy 1-tap alternatives, OpenFoodFacts barcode lookup (`/api/barcode/:code`), ad-hoc recipe parser (`Resipi: ...`), deterministic nutrition label parser, Gemini Vision photo label extraction (`/api/analyze-label`), and persistent learned product memory.
- **Puasa Berselang & Keto**: Live 1-second fasting timer across 9 preset protocols + custom (`6–36j`), progressive unlock & medical safety gate, metabolic phase tracker, hydration/electrolyte checklist, 7-day stats chart, Keto net-carb macro target calculator, and Weekly 5:2 planner.
- **Kemajuan & Analitik**: SVG body-weight trend chart, clickable 7-day calorie bars, and 7/30-day macro distribution breakdown.
- **Resipi & Artikel**: Dynamic bottom-up recipe nutrition calculator with portion scaling and ingredient variant overrides (chicken cut, coconut milk, frying oil).
- **Profil & Kalkulator BMR/TDEE**: Mifflin-St Jeor & Harris-Benedict formulas, 5 macro presets, live Atwater verification, and daily water target calculation.

## Development
```bash
npm install
npm run dev
```
Runs Express + Vite on `http://localhost:3000`. Configure `GEMINI_API_KEY` in environment variables for server-side Gemini AI meal/label/coach analysis.
