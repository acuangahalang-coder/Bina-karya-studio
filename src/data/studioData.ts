export interface StudioService {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  color: string;
  accentKey: 'lime' | 'blue' | 'teal' | 'magenta';
  summary: string;
  chips: string[];
  note: string;
  startingPrice: string;
}

export interface StudioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  accentColor: string;
  tagline: string;
  summary: string;
  metrics: string[];
  stack: string[];
  deliverables: string[];
  imageUrl?: string;
  hasInteractiveApp?: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  badge: string;
  priceRm: number;
  timeline: string;
  accentColor: string;
  description: string;
  features: string[];
}

export interface DemoScanFood {
  name: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export const DEMO_SCAN_FOODS: DemoScanFood[] = [
  { name: 'Nasi Lemak Ayam Goreng', kcal: 640, proteinG: 26, carbsG: 62, fatG: 32 },
  { name: 'Salmon Pan-Seared & Brokoli', kcal: 390, proteinG: 34, carbsG: 9, fatG: 24 },
  { name: 'Dada Ayam Panggang Madu', kcal: 320, proteinG: 38, carbsG: 14, fatG: 11 },
  { name: 'Overnight Oats Pisang & Chia', kcal: 310, proteinG: 13, carbsG: 46, fatG: 8 },
  { name: 'Tauhu Kukus Sayuran & Telur', kcal: 245, proteinG: 19, carbsG: 12, fatG: 13 },
];

export const STUDIO_SERVICES: StudioService[] = [
  {
    id: 'mobile-app',
    num: '01',
    title: 'Aplikasi Mudah Alih (Android & Web App)',
    subtitle: 'PRODUK DIGITAL · PENGGUNA MUDAH ALIH',
    color: 'var(--lime)',
    accentKey: 'lime',
    summary:
      'Aplikasi native & PWA pantas dengan antaramuka moden, mod luar talian, pengimbas kamera/label AI dan pengurusan data tempatan atau awan.',
    chips: ['React / PWA', 'Kotlin Compose', 'Gemini Vision AI', 'Storan Tempatan'],
    note: 'Kod sumber penuh diserahkan melalui repositori Git peribadi bersama panduan build & penerbitan.',
    startingPrice: 'RM 6,500',
  },
  {
    id: 'web-business',
    num: '02',
    title: 'Laman Web Perniagaan & Penukaran Tinggi',
    subtitle: 'IDENTITI JENAMA · SEO TEMPATAN',
    color: 'var(--blue)',
    accentKey: 'blue',
    summary:
      'Laman web korporat, halaman kempen atau katalog produk yang laju di telefon, dioptimumkan untuk carian Google Malaysia dan integrasi WhatsApp.',
    chips: ['Kelajuan 95+ Lighthouse', 'SEO Bahasa Melayu & BI', 'Borang Interaktif', 'Domain Sendiri'],
    note: 'Tiada yuran penyelenggaraan wajib — hosting boleh diletakkan di Cloudflare, Vercel atau pelayan anda sendiri.',
    startingPrice: 'RM 2,400',
  },
  {
    id: 'custom-system',
    num: '03',
    title: 'Sistem Operasi Tersuai & Integrasi AI',
    subtitle: 'AUTOMASI PERNIAGAAN · DASHBOARD',
    color: 'var(--teal)',
    accentKey: 'teal',
    summary:
      'Portal tempahan klinik, sistem POS F&B tanpa komisen, papan pemuka inventori dan alat bacaan dokumen/resit automatik menggunakan AI.',
    chips: ['Express / Node.js', 'SQL / Firestore', 'Papan Pemuka Masa Nyata', 'Integrasi Pembayaran FPX'],
    note: 'Dibina mengikut aliran kerja pasukan anda supaya anda tidak perlu membayar lesen per-kerusi setiap bulan.',
    startingPrice: 'RM 4,800',
  },
  {
    id: 'growth-marketing',
    num: '04',
    title: 'Pemasaran Digital & Pelancaran Produk',
    subtitle: 'STRATEGI PERTUMBUHAN · KANDUNGAN',
    color: 'var(--magenta)',
    accentKey: 'magenta',
    summary:
      'Kit pelancaran produk, analitik corong jualan, kreatif iklan berfokus hasil dan automasi susulan pelanggan dari klik pertama hingga bayaran.',
    chips: ['Analitik Penukaran', 'Papan Iklan Meta/TikTok', 'Salinan Jualan BM', 'Corong WhatsApp'],
    note: 'Semua akaun iklan, piksel penjejakan dan data pelanggan kekal atas nama syarikat anda.',
    startingPrice: 'RM 1,800',
  },
];

export const STUDIO_PORTFOLIO: StudioProject[] = [
  {
    id: 'nutrisync',
    title: 'NutriSync — Pemakanan Pintar & Puasa AI',
    category: 'Aplikasi Kesihatan · AI Vision',
    year: '2026',
    accentColor: 'var(--lime)',
    tagline: 'Penjejak kalori Malaysia, pemasa puasa berselang 9 protokol & pengimbas label 3-lapis.',
    summary:
      'Dibina daripada asas untuk pengguna Malaysia dengan pangkalan data makanan tempatan (Nasi Lemak, Roti Canai, Teh Tarik), pengimbas label pemakanan berkuasa Gemini Vision & semakan Atwater, serta pelan Puasa Berselang + Keto.',
    metrics: ['120+ Makanan Malaysia', 'Pengimbas Label 3-Lapis', '9 Protokol Puasa'],
    stack: ['React + TypeScript', 'Tailwind CSS', 'Express + Gemini AI', 'OpenFoodFacts API'],
    deliverables: [
      'Diari Kalori & Kalkulator Makro Dinamik',
      'Pengimbas Label Gambar & Teks dengan Semakan Atwater',
      'Pemasa Puasa Berselang & Mod Keto 5:2',
      'Kalkulator Resipi & BMR/TDEE Saintifik',
    ],
    imageUrl: '/images/hero_nutrition.jpg',
    hasInteractiveApp: true,
  },
  {
    id: 'kopikita-pos',
    title: 'KopiKita — Sistem Pesanan Meja & Dapur',
    category: 'Sistem F&B · Tanpa Komisen',
    year: '2026',
    accentColor: 'var(--amber)',
    tagline: 'Imbas QR meja, paparan skrin dapur (KDS) dan laporan jualan harian tanpa caj per pesanan.',
    summary:
      'Direka untuk rangkaian kafe tempatan yang mahu menghentikan yuran platform penghantaran dan langganan POS mahal. Menyokong varian minuman (kurang manis, susu oat) dan resit terma pantas.',
    metrics: ['0% Komisen Pesanan', 'Masa Pesan < 18 saat', 'Sokong 12 Cawangan'],
    stack: ['React SPA', 'Node.js API', 'WebSockets Masa Nyata', 'Cetak Terma ESC/POS'],
    deliverables: [
      'Menu QR Meja Responsif Mudah Alih',
      'Paparan Dapur & Barista Masa Nyata',
      'Penutupan Tunai & Rekod Syif Harian',
    ],
    imageUrl: '/images/img_healthy_platter.jpg',
  },
  {
    id: 'klinikcare',
    title: 'KlinikCare My — Portal Temujanji & Giliran',
    category: 'Sistem Kesihatan · Web App',
    year: '2025',
    accentColor: 'var(--blue)',
    tagline: 'Tempahan slot doktor masa nyata, peringatan WhatsApp dan ringkasan pendaftaran pantas.',
    summary:
      'Mengurangkan masa menunggu pesakit di klinik keluarga dengan pengesahan giliran automatik dan paparan nombor giliran TV klinik yang diselaraskan terus dengan kaunter hadapan.',
    metrics: ['-42% Masa Menunggu', '99.9% Uptime Klinik', 'Pendaftaran 30 Saat'],
    stack: ['React', 'PostgreSQL', 'Express', 'WhatsApp Cloud API'],
    deliverables: [
      'Borang Temujanji Tanpa Perlu Muat Turun App',
      'Papan Giliran TV & Kaunter Jururawat',
      'Sejarah Lawatan & Eksport CSV',
    ],
    imageUrl: '/images/img_workout_session.jpg',
  },
  {
    id: 'kilangflow',
    title: 'KilangFlow — Inventori Bahan & Batch PKS',
    category: 'Automasi Kilang · ERP Ringan',
    year: '2025',
    accentColor: 'var(--teal)',
    tagline: 'Jejak bahan mentah, kos per batch pengeluaran dan amaran stok rendah secara automatik.',
    summary:
      'Menggantikan hamparan Excel yang mudah rosak dengan sistem penjejakan stok berasaskan kod QR dan pengiraan margin keuntungan sebenar bagi setiap kumpulan pengeluaran.',
    metrics: ['100% Ketepatan Stok', 'Laporan Kos Batch Automatik', 'Sedia Audit'],
    stack: ['TypeScript', 'Express', 'SQLite / Postgres', 'Pengimbas QR Web'],
    deliverables: [
      'Pendaftaran Bahan Masuk & Keluar QR',
      'Kalkulator Kos Resipi & Pembaziran',
      'Dashboard Margin Bulanan Pengasas',
    ],
    imageUrl: '/images/img_featured_recipe_1791537943312.jpg',
  },
];

export const MANIFESTO_PRINCIPLES = [
  {
    num: '01',
    title: 'Bayar Sekali, Milik Penuh',
    body: 'Selepas projek siap dan diluluskan, seluruh repositori kod sumber, aset grafik dan pangkalan data berpindah ke bawah pemilikan syarikat anda.',
  },
  {
    num: '02',
    title: 'Tiada Perangkap Langganan Wajib',
    body: 'Anda tidak terikat dengan yuran bulanan untuk memastikan laman web atau sistem terus hidup. Kami ajar pasukan anda mengurus hosting kos rendah atau percuma.',
  },
  {
    num: '03',
    title: 'Prototaip Berfungsi Sejak Minggu Pertama',
    body: 'Kami tidak menyembunyikan kemajuan di sebalik slaid PowerPoint. Setiap minggu anda mendapat pautan ujian sebenar untuk disentuh di telefon anda sendiri.',
  },
  {
    num: '04',
    title: 'Dibina Untuk Realiti Perniagaan Malaysia',
    body: 'Daripada bahasa tempatan, integrasi pembayaran FPX & WhatsApp, sehinggalah prestasi pantas di rangkaian mudah alih 4G luar bandar.',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter-web',
    name: 'Laman Perniagaan Pantas',
    badge: 'PAKEJ ASAS',
    priceRm: 2400,
    timeline: '7 – 10 hari bekerja',
    accentColor: 'var(--blue)',
    description: 'Sesuai untuk syarikat servis, klinik, restoran dan jenama yang mahu tampil berwibawa & menerima tempahan WhatsApp.',
    features: [
      'Reka bentuk tersuai responsif (Telefon & Desktop)',
      'Sehingga 6 bahagian interaktif + Kalkulator / Borang',
      'SEO Bahasa Melayu & Inggeris + Meta Perkongsian',
      'Penyerahan kod sumber penuh & panduan hosting percuma',
    ],
  },
  {
    id: 'system-app',
    name: 'Sistem Web / SaaS Tersuai',
    badge: 'PALING POPULAR',
    priceRm: 4800,
    timeline: '2 – 4 minggu',
    accentColor: 'var(--lime)',
    description: 'Sistem lengkap dengan log masuk pengguna, pangkalan data, papan pemuka admin dan automasi operasi perniagaan anda.',
    features: [
      'Frontend React + Backend Express/API lengkap',
      'Pangkalan data tersuai & peranan pengguna/admin',
      'Integrasi pembayaran FPX / Stripe atau AI (Gemini)',
      '30 hari sokongan teknikal selepas pelancaran',
    ],
  },
  {
    id: 'mobile-flagship',
    name: 'Aplikasi Mudah Alih & AI Penuh',
    badge: 'SKALA PENUH',
    priceRm: 6800,
    timeline: '4 – 6 minggu',
    accentColor: 'var(--amber)',
    description: 'Produk aplikasi penuh seperti NutriSync dengan pengimbas kamera AI, sokongan luar talian dan penyediaan terbitan.',
    features: [
      'PWA / Web App + Binaan Android sedia terbit',
      'Integrasi AI Vision, OCR atau Peta Interaktif',
      'Dokumentasi seni bina & serahan GitHub penuh',
      'Latihan pasukan & 45 hari sokongan pelancaran',
    ],
  },
];

export const ESTIMATOR_ADDONS = [
  { id: 'ai', label: 'Integrasi AI Gemini (Bacaan Gambar / Pembantu Pintar)', priceRm: 1200 },
  { id: 'payment', label: 'Gerbang Pembayaran Malaysia (FPX / Kad)', priceRm: 900 },
  { id: 'multilang', label: 'Sokongan Dwi-Bahasa Penuh (BM + Inggeris)', priceRm: 650 },
  { id: 'analytics', label: 'Papan Pemuka Analitik & Eksport Laporan CSV/PDF', priceRm: 850 },
];
