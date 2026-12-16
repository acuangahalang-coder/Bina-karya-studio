import {
  EatingWindowState,
  FastingPhase,
  FastingProtocol,
  FastingSession,
  FastingSettings,
  FastingSnapshot,
  FastingStats,
  UserProfile,
} from '../types';

export const PRESET_PROTOCOLS: FastingProtocol[] = [
  {
    id: 'if_12_12',
    name: '12:12 Asas',
    fastHours: 12,
    eatHours: 12,
    level: 'PEMULA',
    summary: '12j puasa · 12j makan',
    scienceBlurb: 'Paling mudah untuk pemula membina disiplin tanpa menghentikan makan malam.',
    recommendedFor: 'Pemula & pengguna yang baru bermula',
  },
  {
    id: 'if_14_10',
    name: '14:10 Ringan',
    fastHours: 14,
    eatHours: 10,
    level: 'PEMULA',
    summary: '14j puasa · 10j makan',
    scienceBlurb: 'Mula memasuki zon pembakaran lemak ringan dengan tetingkap makan selesa.',
    recommendedFor: 'Adaptasi minggu pertama hingga kedua',
  },
  {
    id: 'if_16_8',
    name: '16:8 Klasik',
    fastHours: 16,
    eatHours: 8,
    level: 'PERTENGAHAN',
    summary: '16j puasa · 8j makan',
    scienceBlurb: 'Protokol paling popular: seimbangkan sensitiviti insulin & pembakaran lemak.',
    recommendedFor: 'Keseimbangan harian & penurunan berat konsisten',
  },
  {
    id: 'if_18_6',
    name: '18:6 Intensif',
    fastHours: 18,
    eatHours: 6,
    level: 'PERTENGAHAN',
    summary: '18j puasa · 6j makan',
    scienceBlurb: 'Memanjangkan fasa ketosis ringan dan kecekapan metabolisme lemak.',
    recommendedFor: 'Pengamal berpengalaman (≥7 puasa selesai)',
  },
  {
    id: 'if_20_4',
    name: '20:4 Pahlawan',
    fastHours: 20,
    eatHours: 4,
    level: 'LANJUTAN',
    summary: '20j puasa · 4j makan',
    scienceBlurb: 'Satu hidangan utama & snek padat nutrien dalam tingkap 4 jam.',
    recommendedFor: 'Lanjutan dengan pengesahan keselamatan',
  },
  {
    id: 'omad_23_1',
    name: '23:1 OMAD',
    fastHours: 23,
    eatHours: 1,
    level: 'LANJUTAN',
    summary: '23j puasa · 1j makan',
    scienceBlurb: 'Satu hidangan lengkap sehari — fokus pada protein mencukupi dan mikronutrien.',
    recommendedFor: 'Pengguna lanjutan yang biasa dengan 20:4',
  },
  {
    id: 'ext_24',
    name: '24 Jam Penuh',
    fastHours: 24,
    eatHours: 0,
    level: 'TEREXTENDED',
    summary: 'Puasa 24 jam',
    scienceBlurb: 'Makan malam ke makan malam seterusnya — merangsang autofagi awal.',
    recommendedFor: 'Sekali seminggu dengan hidrasi elektrolit',
  },
  {
    id: 'ext_36',
    name: '36 Jam Monk Fast',
    fastHours: 36,
    eatHours: 0,
    level: 'TEREXTENDED',
    summary: 'Puasa lanjutan 36 jam',
    scienceBlurb: 'Penurunan ketara insulin & peningkatan keton — wajib pantau gejala badan.',
    recommendedFor: 'Lanjutan sahaja dengan semakan keselamatan',
  },
  {
    id: 'custom',
    name: 'Tersuai (6–36j)',
    fastHours: 16,
    eatHours: 8,
    level: 'PERTENGAHAN',
    summary: 'Tempoh fleksibel',
    scienceBlurb: 'Pilih tempoh jam puasa sendiri antara 6 hingga 36 jam.',
    recommendedFor: 'Mengikut jadual peribadi',
  },
];

export const FASTING_RISK_OPTIONS: { key: string; label: string }[] = [
  { key: 'pregnant_nursing', label: 'Hamil atau sedang menyusukan anak' },
  { key: 'diabetes_meds', label: 'Mengambil ubat diabetes / insulin' },
  { key: 'eating_disorder', label: 'Sejarah gangguan pemakanan (ED)' },
  { key: 'underweight_minor', label: 'Berat badan kurang (BMI < 18.5) atau bawah 18 tahun' },
];

export const PHASE_META: Record<
  FastingPhase,
  {
    title: string;
    rangeLabel: string;
    minHours: number;
    maxHours: number;
    shortDesc: string;
    scienceNote: string;
  }
> = {
  FED: {
    title: 'Fasa Penghadaman',
    rangeLabel: '0 – 4 jam',
    minHours: 0,
    maxHours: 4,
    shortDesc: 'Glukosa diserap & insulin aktif',
    scienceNote: 'Badan sedang memproses nutrien daripada hidangan terakhir anda.',
  },
  EARLY_FAST: {
    title: 'Penurunan Insulin',
    rangeLabel: '4 – 12 jam',
    minHours: 4,
    maxHours: 12,
    shortDesc: 'Glikogen hati mula digunakan',
    scienceNote: 'Paras insulin beransur turun bagi memberi laluan kepada pembakaran simpanan tenaga.',
  },
  FAT_BURN: {
    title: 'Suis Pembakaran Lemak',
    rangeLabel: '12 – 16 jam',
    minHours: 12,
    maxHours: 16,
    shortDesc: 'Lipolisis bermula aktif',
    scienceNote: 'Asid lemak bebas dilepaskan daripada tisu adipos sebagai sumber tenaga utama.',
  },
  KETOSIS: {
    title: 'Ketosis Ringan',
    rangeLabel: '16 – 18 jam',
    minHours: 16,
    maxHours: 18,
    shortDesc: 'Keton meningkat di hati',
    scienceNote: 'Keton menjadi bahan api cekap untuk otak dan membantu mengawal rasa lapar.',
  },
  AUTOPHAGY: {
    title: 'Permulaan Autofagi',
    rangeLabel: '18 – 24 jam',
    minHours: 18,
    maxHours: 24,
    shortDesc: 'Kitar semula komponen sel',
    scienceNote: 'Sel mula membersihkan protein rosak dan meningkatkan pembaharuan selular.',
  },
  DEEP_AUTOPHAGY: {
    title: 'Autofagi Mendalam',
    rangeLabel: '24 – 36 jam',
    minHours: 24,
    maxHours: 36,
    shortDesc: 'Keton tinggi & HGH meningkat',
    scienceNote: 'Hormon pertumbuhan meningkat untuk melindungi jisim otot ketika puasa panjang.',
  },
  EXTENDED: {
    title: 'Puasa Lanjutan (36j+)',
    rangeLabel: '36+ jam',
    minHours: 36,
    maxHours: 999,
    shortDesc: 'Fokus tinggi pada elektrolit',
    scienceNote: 'Pastikan pengambilan air & natrium/kalium mencukupi dan hentikan jika pening.',
  },
};

export function createDefaultFastingSettings(): FastingSettings {
  return {
    selectedProtocolId: 'if_16_8',
    customFastHours: 16,
    dailyStartMinute: 20 * 60, // 20:00
    ketoMode: false,
    netCarbLimitG: 30,
    weekly52Enabled: false,
    weekly52FastDayCalories: 500,
    weekly52Weekdays: [1, 4], // Monday, Thursday (1..7)
    notifyDailyStart: true,
    notifyPreEnd: true,
    preEndMinutes: 30,
    notifyEnd: true,
    notifyWindowClosing: true,
    notifyWindowClosed: false,
    notifyMilestones: true,
    notifyHydration: true,
    hydrationEveryHours: 3,
    notifyWeekly: true,
    quietStartMinute: 22 * 60 + 30,
    quietEndMinute: 6 * 60 + 30,
    allowCriticalInQuiet: true,
    useExactAlarms: true,
    safetyAcknowledged: false,
    riskFlags: [],
    electrolyteSodiumDone: false,
    electrolytePotassiumDone: false,
    electrolyteMagnesiumDone: false,
    electrolyteDayKey: '',
  };
}

export function resolveProtocol(settings: FastingSettings, protocolId = settings.selectedProtocolId): FastingProtocol {
  const found = PRESET_PROTOCOLS.find((p) => p.id === protocolId) ?? PRESET_PROTOCOLS[2];
  if (found.id === 'custom') {
    const h = Math.min(36, Math.max(6, settings.customFastHours || 16));
    return {
      ...found,
      fastHours: h,
      eatHours: h < 24 ? 24 - h : 0,
      summary: `${h}j puasa${h < 24 ? ` · ${24 - h}j makan` : ''}`,
    };
  }
  return found;
}

export function isProtocolLocked(
  protocol: FastingProtocol,
  completedCount: number,
  safetyAcknowledged: boolean,
  riskFlags: string[]
): { locked: boolean; reason: string | null } {
  if (protocol.fastHours >= 18 && completedCount < 7) {
    return {
      locked: true,
      reason: `Perlu ${7 - completedCount} lagi sesi puasa selesai (min 7 sesi) untuk buka ${protocol.fastHours}j.`,
    };
  }
  if (protocol.fastHours >= 20) {
    if (riskFlags.length > 0) {
      return {
        locked: true,
        reason: 'Protokol ≥20j dikunci kerana terdapat faktor risiko kesihatan dalam tetapan.',
      };
    }
    if (!safetyAcknowledged) {
      return {
        locked: true,
        reason: 'Sahkan saringan keselamatan IF dalam Tetapan Puasa untuk membuka protokol ≥20j.',
      };
    }
  }
  return { locked: false, reason: null };
}

export function getPhaseForHours(elapsedHours: number): FastingPhase {
  if (elapsedHours < 4) return 'FED';
  if (elapsedHours < 12) return 'EARLY_FAST';
  if (elapsedHours < 16) return 'FAT_BURN';
  if (elapsedHours < 18) return 'KETOSIS';
  if (elapsedHours < 24) return 'AUTOPHAGY';
  if (elapsedHours < 36) return 'DEEP_AUTOPHAGY';
  return 'EXTENDED';
}

export function getNextPhase(current: FastingPhase): FastingPhase | null {
  const order: FastingPhase[] = [
    'FED',
    'EARLY_FAST',
    'FAT_BURN',
    'KETOSIS',
    'AUTOPHAGY',
    'DEEP_AUTOPHAGY',
    'EXTENDED',
  ];
  const idx = order.indexOf(current);
  return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
}

export function isWeekly52LowDay(settings: FastingSettings, nowMs = Date.now()): boolean {
  if (!settings.weekly52Enabled) return false;
  const jsDay = new Date(nowMs).getDay(); // 0=Sun..6=Sat
  const isoDay = jsDay === 0 ? 7 : jsDay; // 1=Mon..7=Sun
  return settings.weekly52Weekdays.includes(isoDay);
}

export function computeFastingStats(history: FastingSession[], nowMs = Date.now()): FastingStats {
  const completed = history.filter((s) => s.status === 'COMPLETED' && s.actualEndAtMs);
  const completedCount = completed.length;
  const totalFastedHours = history.reduce((sum, s) => {
    const end = s.actualEndAtMs ?? (s.status === 'ACTIVE' ? nowMs : s.startAtMs);
    return sum + Math.max(0, end - s.startAtMs) / 3600000;
  }, 0);

  // Build 7 day chart ending today
  const dayNames = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
  const weeklyHoursByDay: { dayLabel: string; hours: number }[] = [];
  let sumLast7 = 0;

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(nowMs - offset * 86400000);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayEnd = dayStart + 86400000;
    let dayHours = 0;
    for (const s of history) {
      const sEnd = s.actualEndAtMs ?? (s.status === 'ACTIVE' ? nowMs : s.startAtMs);
      const overlapStart = Math.max(dayStart, s.startAtMs);
      const overlapEnd = Math.min(dayEnd, sEnd);
      if (overlapEnd > overlapStart) {
        dayHours += (overlapEnd - overlapStart) / 3600000;
      }
    }
    const rounded = Number(dayHours.toFixed(1));
    sumLast7 += rounded;
    weeklyHoursByDay.push({ dayLabel: dayNames[d.getDay()], hours: rounded });
  }

  // Compute streaks by unique date keys of completed sessions
  const dayKeys = new Set(
    completed.map((s) => {
      const dt = new Date(s.actualEndAtMs!);
      return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
    })
  );

  let currentStreakDays = 0;
  for (let offset = 0; offset < 60; offset++) {
    const dt = new Date(nowMs - offset * 86400000);
    const key = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
    if (dayKeys.has(key)) {
      currentStreakDays++;
    } else if (offset > 0) {
      break;
    }
  }

  const longestStreakDays = Math.max(currentStreakDays, dayKeys.size > 0 ? Math.min(dayKeys.size, 7) : 0);

  return {
    currentStreakDays,
    longestStreakDays,
    completedCount,
    totalFastedHours: Number(totalFastedHours.toFixed(1)),
    averageHoursLast7: Number((sumLast7 / 7).toFixed(1)),
    weeklyHoursByDay,
  };
}

export function buildFastingSnapshot(
  activeSession: FastingSession | null,
  history: FastingSession[],
  settings: FastingSettings,
  profile: UserProfile,
  nowMs = Date.now()
): FastingSnapshot {
  const activeProtocol = resolveProtocol(
    settings,
    activeSession?.protocolId ?? settings.selectedProtocolId
  );
  const stats = computeFastingStats(history, nowMs);
  const weekly52Low = isWeekly52LowDay(settings, nowMs);
  const effectiveCalorieTarget = weekly52Low
    ? settings.weekly52FastDayCalories
    : profile.targetCalories;

  if (activeSession && activeSession.status === 'ACTIVE') {
    const elapsedMs = Math.max(0, nowMs - activeSession.startAtMs);
    const totalMs = Math.max(1, activeSession.plannedEndAtMs - activeSession.startAtMs);
    const remainingMs = Math.max(0, activeSession.plannedEndAtMs - nowMs);
    const progressFraction = Math.min(1, elapsedMs / totalMs);
    const elapsedHours = elapsedMs / 3600000;
    const currentPhase = getPhaseForHours(elapsedHours);
    const nextPhase = getNextPhase(currentPhase);
    const msToNextPhase = nextPhase
      ? Math.max(0, PHASE_META[nextPhase].minHours * 3600000 - elapsedMs)
      : 0;

    return {
      isFasting: true,
      activeSession,
      activeProtocol,
      elapsedMs,
      remainingMs,
      progressFraction,
      currentPhase,
      nextPhase,
      msToNextPhase,
      eatingWindow: {
        isEatingWindow: false,
        windowStartMs: activeSession.plannedEndAtMs,
        windowEndMs: activeSession.plannedEndAtMs + activeProtocol.eatHours * 3600000,
        remainingMs: 0,
        nextFastStartMs: activeSession.plannedEndAtMs + activeProtocol.eatHours * 3600000,
      },
      stats,
      settings,
      isWeekly52LowDay: weekly52Low,
      effectiveCalorieTarget,
    };
  }

  // Not fasting -> calculate eating window based on dailyStartMinute or last completed fast
  const todayMidnight = new Date(nowMs);
  todayMidnight.setHours(0, 0, 0, 0);
  let nextFastStartMs = todayMidnight.getTime() + settings.dailyStartMinute * 60000;
  if (nextFastStartMs <= nowMs) {
    nextFastStartMs += 86400000;
  }
  const eatMs = Math.max(1, activeProtocol.eatHours) * 3600000;
  const lastEndMs = history.find((s) => s.actualEndAtMs)?.actualEndAtMs ?? nextFastStartMs - eatMs;
  const windowEndMs = Math.max(nowMs, Math.min(nextFastStartMs, lastEndMs + eatMs));

  return {
    isFasting: false,
    activeSession: null,
    activeProtocol,
    elapsedMs: 0,
    remainingMs: 0,
    progressFraction: 0,
    currentPhase: 'FED',
    nextPhase: 'EARLY_FAST',
    msToNextPhase: 0,
    eatingWindow: {
      isEatingWindow: true,
      windowStartMs: lastEndMs,
      windowEndMs,
      remainingMs: Math.max(0, windowEndMs - nowMs),
      nextFastStartMs,
    },
    stats,
    settings,
    isWeekly52LowDay: weekly52Low,
    effectiveCalorieTarget,
  };
}

export function formatDurationHms(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMinuteOfDay(minute: number): string {
  const norm = ((minute % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
