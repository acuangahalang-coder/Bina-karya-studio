import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Droplets, Footprints, RotateCcw, ScanLine } from 'lucide-react';
import { DEMO_SCAN_FOODS } from '../data/studioData';

interface StudioPhoneDemoProps {
  onLaunchFullApp: () => void;
}

const TARGET_CALORIES = 2100;

export const StudioPhoneDemo: React.FC<StudioPhoneDemoProps> = ({ onLaunchFullApp }) => {
  const phoneRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [waterCups, setWaterCups] = useState(5);
  const [steps, setSteps] = useState(6420);
  const [isScanning, setIsScanning] = useState(false);
  const [scanIndex, setScanIndex] = useState(0);

  const [meals, setMeals] = useState<{ name: string; kcal: number; p: number; c: number; f: number }[]>([
    { name: 'Oatmeal & Telur Rebus', kcal: 350, p: 20, c: 34, f: 14 },
    { name: 'Nasi Kerabu Ayam Bakar', kcal: 490, p: 29, c: 58, f: 15 },
  ]);

  const totals = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      p: acc.p + m.p,
      c: acc.c + m.c,
      f: acc.f + m.f,
    }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  const remaining = Math.max(0, TARGET_CALORIES - totals.kcal);
  const ratio = Math.min(1, totals.kcal / TARGET_CALORIES);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = phoneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-py * 12).toFixed(2)), ry: Number((px * 14).toFixed(2)) });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleScanDemo = () => {
    if (isScanning) return;
    setIsScanning(true);
    setTimeout(() => {
      const food = DEMO_SCAN_FOODS[scanIndex % DEMO_SCAN_FOODS.length];
      setMeals((prev) => [
        {
          name: food.name,
          kcal: food.kcal,
          p: food.proteinG,
          c: food.carbsG,
          f: food.fatG,
        },
        ...prev,
      ]);
      setScanIndex((i) => i + 1);
      setSteps((s) => s + 340);
      setIsScanning(false);
    }, 1250);
  };

  const handleReset = () => {
    setMeals([
      { name: 'Oatmeal & Telur Rebus', kcal: 350, p: 20, c: 34, f: 14 },
      { name: 'Nasi Kerabu Ayam Bakar', kcal: 490, p: 29, c: 58, f: 15 },
    ]);
    setWaterCups(5);
    setSteps(6420);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setSteps((s) => (s < 9800 ? s + 4 : 6420));
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bk-phone-zone">
      <div className="bk-demo-hint">CUBA DEMO INTERAKTIF · NUTRISYNC</div>

      <div
        ref={phoneRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="bk-phone"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="bk-screen">
          <div className="bk-notch" />

          <div className="bk-app">
            <div className="bk-app-head">
              <div>
                <b>NutriSync Diari</b>
                <small style={{ display: 'block' }}>Kuala Lumpur · Hari Ini</small>
              </div>
              <span className="bk-live-chip">LIVE DEMO</span>
            </div>

            {/* Calorie Ring + Macros */}
            <div className="bk-ring-card">
              <div className="bk-ring-box">
                <svg width="104" height="104" viewBox="0 0 104 104">
                  <defs>
                    <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#A3E635" />
                      <stop offset="55%" stopColor="#2DD4BF" />
                      <stop offset="100%" stopColor="#FFB224" />
                    </linearGradient>
                  </defs>
                  <circle className="bk-ring-bg" cx="52" cy="52" r={radius} />
                  <circle
                    id="ringFg"
                    className="bk-ring-fg"
                    cx="52"
                    cy="52"
                    r={radius}
                    stroke="url(#ringGrad)"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <div className="bk-ring-txt">
                  <b className="tabular-nums">{remaining}</b>
                  <small>BAKI KCAL</small>
                </div>
              </div>

              <div className="bk-macros">
                <div className="bk-macro bk-mP">
                  <i>PRO</i>
                  <b className="tabular-nums">{totals.p}g</b>
                </div>
                <div className="bk-macro bk-mK">
                  <i>KARBO</i>
                  <b className="tabular-nums">{totals.c}g</b>
                </div>
                <div className="bk-macro bk-mL">
                  <i>LEMAK</i>
                  <b className="tabular-nums">{totals.f}g</b>
                </div>
              </div>
            </div>

            {/* Steps & Hydration */}
            <div className="bk-tile-row">
              <div className="bk-tile">
                <small>
                  <Footprints className="h-3 w-3 text-[#4DA6FF]" />
                  LANGKAH
                </small>
                <b className="tabular-nums">{steps.toLocaleString()}</b>
                <div style={{ fontSize: '0.62rem', color: 'var(--muted)', marginTop: 4 }}>
                  +{Math.round(steps * 0.042)} kcal dibakar
                </div>
              </div>

              <div className="bk-tile water">
                <small>
                  <Droplets className="h-3 w-3 text-[#2DD4BF]" />
                  AIR ({waterCups}/8)
                </small>
                <div className="bk-cups">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} className={`bk-cup ${i < waterCups ? 'full' : ''}`} />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setWaterCups((c) => (c >= 8 ? 1 : c + 1))}
                  className="bk-water-btn"
                >
                  + 250ml Air
                </button>
              </div>
            </div>

            {/* Laser Scan Button */}
            <button
              type="button"
              id="scanBtn"
              onClick={handleScanDemo}
              disabled={isScanning}
              className="bk-scan-btn"
            >
              <ScanLine className="h-4 w-4" />
              {isScanning ? 'Mengimbas Label...' : 'Imbas Makanan & Label AI'}
            </button>

            {/* Food Log */}
            <div className="bk-log">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <small>CATATAN TERKINI ({meals.length})</small>
                <button
                  type="button"
                  id="demoReset"
                  onClick={handleReset}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--faint)',
                    fontFamily: 'var(--mono)',
                    fontSize: '0.58rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw className="h-3 w-3" />
                  RESET
                </button>
              </div>
              {meals.slice(0, 3).map((m, idx) => (
                <div key={`${m.name}-${idx}`} className="bk-log-item">
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 165 }}>
                    {m.name}
                  </span>
                  <b className="tabular-nums">{m.kcal} kcal</b>
                </div>
              ))}
            </div>

            {/* Launch Full App CTA */}
            <button
              type="button"
              onClick={onLaunchFullApp}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--line)',
                borderRadius: 12,
                color: '#F2F6FC',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '8px 10px',
                cursor: 'pointer',
              }}
            >
              <span>Buka Aplikasi Penuh NutriSync</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#A3E635]" />
            </button>
          </div>

          {/* Laser Scan Overlay */}
          {isScanning && (
            <div className="bk-scan-overlay">
              <div className="bk-scan-frame">
                <div className="bk-fake-line" style={{ top: 34, width: '65%' }} />
                <div className="bk-fake-line" style={{ top: 62, width: '80%' }} />
                <div className="bk-fake-line" style={{ top: 92, width: '72%' }} />
                <div className="bk-fake-line" style={{ top: 128, width: '58%' }} />
                <div className="bk-fake-line" style={{ top: 158, width: '76%' }} />
              </div>
              <p style={{ fontFamily: 'var(--mono)', fontSize: '0.68rem', color: 'var(--lime)', letterSpacing: '0.16em' }}>
                MENGESAN FAKTA PEMAKANAN...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
