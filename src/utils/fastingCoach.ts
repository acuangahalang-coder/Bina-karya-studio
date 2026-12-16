import { FastingPhase, FastingSnapshot } from '../types';

export interface CoachAdvice {
  headline: string;
  body: string;
  actionTip: string;
  symptomNote: string;
}

export function getFastingCoachAdvice(snapshot: FastingSnapshot): CoachAdvice {
  if (!snapshot.isFasting) {
    return {
      headline: 'Tingkap Makan Aktif — Fokus Nutrien Lengkap',
      body: snapshot.settings.ketoMode
        ? `Utamakan protein (${snapshot.effectiveCalorieTarget} kcal) dan kekalkan karbo bersih di bawah ${Math.round(snapshot.settings.netCarbLimitG)}g.`
        : 'Mulakan hidangan dengan protein tanpa lemak, sayur berserat tinggi, dan lemak sihat supaya kenyang bertahan ke sesi puasa seterusnya.',
      actionTip: 'Minum 1 gelas air sebelum makan & elak gula tambahan sebelum jam mula puasa.',
      symptomNote: 'Bila-bila masa rasa bersedia, tekan "Mula Puasa Sekarang".',
    };
  }

  const phaseTips: Record<FastingPhase, CoachAdvice> = {
    FED: {
      headline: 'Fasa Penghadaman Awal',
      body: 'Badan sedang memproses makanan terakhir. Ini masa sesuai untuk berjalan kaki ringan 10–15 minit bagi menstabilkan gula darah.',
      actionTip: 'Minum air suam atau teh herba tanpa gula.',
      symptomNote: 'Rasa mengantuk selepas makan adalah normal.',
    },
    EARLY_FAST: {
      headline: 'Paras Insulin Mula Menurun',
      body: 'Gelombang lapar sementara pada jam ke-8 hingga ke-11 sering berpunca daripada hormon ghrelin berkala dan akan surut dalam 20 minit.',
      actionTip: 'Bancuh kopi O kosong atau segelas air mineral sejuk.',
      symptomNote: 'Jika perut berkeroncong, alihkan fokus selama 15 minit — ia akan reda.',
    },
    FAT_BURN: {
      headline: 'Suis Pembakaran Lemak Aktif!',
      body: 'Simpanan glikogen berkurang dan badan kini memecahkan lemak badan kepada tenaga. Kejelasan minda biasanya mula terasa.',
      actionTip: 'Tambah secubit garam bukit dalam air sekiranya terasa sedikit letih.',
      symptomNote: 'Pening ringan? Semak senarai semak elektrolit di bawah.',
    },
    KETOSIS: {
      headline: 'Zon Ketosis & Tenaga Stabil',
      body: 'Keton menyokong fokus otak tanpa turun naik gula darah. Ramai pengguna merasakan rasa lapar berkurang pada fasa ini.',
      actionTip: 'Teruskan hidrasi 250–300ml setiap 2–3 jam.',
      symptomNote: 'Hentikan puasa jika mengalami loya atau degupan jantung laju.',
    },
    AUTOPHAGY: {
      headline: 'Pembaikan Selular (Autofagi)',
      body: 'Anda sudah melepasi 18 jam. Pastikan beban senaman kekal ringan hingga sederhana dan utamakan pengambilan mineral.',
      actionTip: 'Rancang hidangan buka puasa yang lembut (sup panas + protein).',
      symptomNote: 'Jangan teruskan jika mengalami pitam atau menggigil.',
    },
    DEEP_AUTOPHAGY: {
      headline: 'Fasa Autofagi Mendalam (24j+)',
      body: 'Pencapaian disiplin tinggi! Bila tiba masa berbuka, mulakan dengan sup ringan atau telur rebus terlebih dahulu selama 30 minit.',
      actionTip: 'Wajib pantau natrium, kalium & magnesium.',
      symptomNote: 'Keselamatan utama: tekan "Henti Kecemasan" jika tidak sihat.',
    },
    EXTENDED: {
      headline: 'Puasa Lanjutan 36 Jam+',
      body: 'Pastikan anda mendapat rehat secukupnya, elakkan aktiviti fizikal berat dan pantau gejala badan dengan rapi.',
      actionTip: 'Buka puasa secara berperingkat dengan kaldu tulang/sup ayam ringan.',
      symptomNote: 'Sebarang gejala luar biasa perlu menghentikan puasa serta-merta.',
    },
  };

  return phaseTips[snapshot.currentPhase];
}
