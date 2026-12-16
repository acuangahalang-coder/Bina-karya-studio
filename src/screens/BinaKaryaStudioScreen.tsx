import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Cpu,
  Globe,
  Layers,
  Menu,
  MessageSquare,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { StudioPhoneDemo } from '../components/StudioPhoneDemo';
import {
  ESTIMATOR_ADDONS,
  MANIFESTO_PRINCIPLES,
  PRICING_TIERS,
  STUDIO_PORTFOLIO,
  STUDIO_SERVICES,
  StudioProject,
} from '../data/studioData';

interface BinaKaryaStudioScreenProps {
  onLaunchNutriSync: () => void;
}

const NAV_ITEMS = [
  { id: 'utama', label: 'Utama', accent: 'lime' },
  { id: 'perkhidmatan', label: 'Perkhidmatan', accent: 'blue' },
  { id: 'karya', label: 'Karya', accent: 'amber' },
  { id: 'manifesto', label: 'Manifesto', accent: 'teal' },
  { id: 'harga', label: 'Harga', accent: 'lime' },
  { id: 'hubungi', label: 'Hubungi', accent: 'magenta' },
] as const;

export const BinaKaryaStudioScreen: React.FC<BinaKaryaStudioScreenProps> = ({
  onLaunchNutriSync,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('utama');
  const [accent, setAccent] = useState<'lime' | 'blue' | 'amber' | 'teal' | 'magenta'>('lime');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Portfolio Modal
  const [selectedProject, setSelectedProject] = useState<StudioProject | null>(null);

  // Pricing Estimator State
  const [selectedTierId, setSelectedTierId] = useState<string>('system-app');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['ai']);

  // Contact Brief Form
  const [briefName, setBriefName] = useState('');
  const [briefContact, setBriefContact] = useState('');
  const [briefService, setBriefService] = useState('Sistem Operasi Tersuai & Integrasi AI');
  const [briefBudget, setBriefBudget] = useState('RM 4,800 – RM 8,000');
  const [briefDetails, setBriefDetails] = useState('');
  const [briefSubmitted, setBriefSubmitted] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, y / max)));
      setIsScrolled(y > 24);

      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 240) {
            setActiveSection(NAV_ITEMS[i].id);
            setAccent(NAV_ITEMS[i].accent);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectedTier = useMemo(
    () => PRICING_TIERS.find((t) => t.id === selectedTierId) ?? PRICING_TIERS[1],
    [selectedTierId]
  );

  const estimatedTotal = useMemo(() => {
    const addonsCost = ESTIMATOR_ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
      (s, a) => s + a.priceRm,
      0
    );
    return selectedTier.priceRm + addonsCost;
  }, [selectedTier, selectedAddons]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRequestServiceQuote = (serviceTitle: string, priceLabel: string) => {
    setBriefService(serviceTitle);
    setBriefBudget(`Bermula ${priceLabel}`);
    setBriefSubmitted(false);
    scrollToSection('hubungi');
  };

  const handleUseEstimate = () => {
    const addonNames = ESTIMATOR_ADDONS.filter((a) => selectedAddons.includes(a.id))
      .map((a) => a.label)
      .join(', ');
    setBriefService(selectedTier.name);
    setBriefBudget(`RM ${estimatedTotal.toLocaleString()} (Anggaran Sekali Bayar)`);
    setBriefDetails(
      addonNames
        ? `Pakej dipilih: ${selectedTier.name} dengan modul tambahan (${addonNames}).`
        : `Pakej dipilih: ${selectedTier.name}.`
    );
    setBriefSubmitted(false);
    scrollToSection('hubungi');
  };

  const getServiceIcon = (id: string) => {
    switch (id) {
      case 'mobile-app':
        return <Smartphone className="h-5 w-5" />;
      case 'web-business':
        return <Globe className="h-5 w-5" />;
      case 'custom-system':
        return <Cpu className="h-5 w-5" />;
      default:
        return <TrendingUp className="h-5 w-5" />;
    }
  };

  return (
    <div className="bk-shell" data-accent={accent}>
      <a href="#kandungan-utama" className="bk-skip">
        Langkau ke kandungan utama
      </a>
      {/* Background Aurora, Grid & Film Grain */}
      <div className="bk-bg-stage">
        <div className="bk-orb bk-o1" />
        <div className="bk-orb bk-o2" />
        <div className="bk-orb bk-o3" />
      </div>
      <div className="bk-bg-grid" />
      <div className="bk-grain" />

      {/* Scroll Progress */}
      <div className="bk-progress" style={{ transform: `scaleX(${scrollProgress})` }} />

      {/* Top Sticky Nav */}
      <nav className={`bk-nav ${isScrolled ? 'scrolled' : ''}`}>
        <div className="bk-nav-in">
          <a
            href="#utama"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('utama');
            }}
            className="bk-logo"
          >
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
              <rect x="4" y="18" width="10" height="10" rx="2" fill="#A3E635" />
              <rect x="16" y="10" width="10" height="18" rx="2" fill="#FFB224" />
              <rect x="10" y="4" width="10" height="10" rx="2" fill="#4DA6FF" />
            </svg>
            <div>
              <span>BinaKarya</span>
              <small style={{ display: 'block', lineHeight: 1 }}>STUDIO · MY</small>
            </div>
          </a>

          <div className="bk-nav-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`bk-nav-link ${activeSection === item.id ? 'active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={onLaunchNutriSync}
            className="bk-btn bk-btn-lime bk-btn-sm bk-nav-cta"
          >
            Demo NutriSync
            <ArrowUpRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="bk-menu-btn hidden"
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: '1.5px solid var(--line)',
              borderRadius: 12,
              width: 44,
              height: 44,
              color: 'var(--txt)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            background: 'rgba(7,11,18,.97)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            flexDirection: 'column',
            padding: '90px 28px 36px',
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            style={{
              position: 'absolute',
              top: 18,
              right: 22,
              background: 'none',
              border: '1.5px solid var(--line)',
              borderRadius: 12,
              width: 44,
              height: 44,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X className="h-5 w-5" />
          </button>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.id);
              }}
              style={{
                fontFamily: 'var(--disp)',
                fontSize: '1.35rem',
                fontWeight: 700,
                padding: '14px 6px',
                borderBottom: '1px solid var(--line-soft)',
                color: 'var(--txt)',
              }}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onLaunchNutriSync();
            }}
            className="bk-btn bk-btn-lime"
            style={{ marginTop: 18 }}
          >
            Buka Aplikasi NutriSync
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <main id="kandungan-utama" className="bk-content">
        {/* ==================== HERO ==================== */}
        <section id="utama">
          <div className="bk-wrap">
            <div className="bk-hero-grid">
              <div>
                <div className="bk-hero-tag">
                  <span className="bk-dot" />
                  <span>STUDIO DIGITAL MALAYSIA · MILIK PENUH</span>
                </div>

                <h1 className="bk-h1">
                  Bina sekali. <span className="bk-grad">Milik selamanya.</span>
                </h1>

                <p className="bk-hero-sub">
                  Kami membina <b>aplikasi mudah alih, laman web perniagaan & sistem tersuai</b>{' '}
                  untuk usahawan Malaysia. Bayaran sekali, kod sumber penuh diserahkan kepada anda,
                  tanpa langganan perangkap bulanan.
                </p>

                <div className="bk-hero-ctas">
                  <button
                    type="button"
                    onClick={() => scrollToSection('hubungi')}
                    className="bk-btn bk-btn-lime"
                  >
                    Mulakan Projek Anda
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('karya')}
                    className="bk-btn bk-btn-ghost"
                  >
                    Lihat Karya Kami
                  </button>
                </div>

                <div className="bk-hero-badges">
                  <span>
                    <Code2 className="h-4 w-4" />
                    100% Kod Sumber Milik Anda
                  </span>
                  <span>
                    <ShieldCheck className="h-4 w-4" />
                    Tiada Langganan Wajib
                  </span>
                  <span>
                    <Rocket className="h-4 w-4" />
                    Siap Seawal 10 Hari
                  </span>
                </div>
              </div>

              <StudioPhoneDemo onLaunchFullApp={onLaunchNutriSync} />
            </div>

            {/* 4 Key Stats */}
            <div className="bk-stats">
              <div className="bk-stat">
                <b className="tabular-nums">
                  100<em>%</em>
                </b>
                <span>Pemilikan Kod & Data</span>
              </div>
              <div className="bk-stat">
                <b className="tabular-nums">
                  RM <em>0</em>
                </b>
                <span>Yuran Lesen Bulanan</span>
              </div>
              <div className="bk-stat">
                <b className="tabular-nums">
                  10<em>+</em>
                </b>
                <span>Hari Ke Prototaip Awal</span>
              </div>
              <div className="bk-stat">
                <b className="tabular-nums">
                  95<em>+</em>
                </b>
                <span>Skor Prestasi Mudah Alih</span>
              </div>
            </div>
          </div>

          {/* Marquee Strip */}
          <div className="bk-marquee">
            <div className="bk-mq-track">
              <span>APLIKASI MUDAH ALIH</span>
              <i>✦</i>
              <span>LAMAN WEB PERNIAGAAN</span>
              <i>✦</i>
              <span>SISTEM POS & KLINIK TERSUAI</span>
              <i>✦</i>
              <span>INTEGRASI GEMINI AI VISION</span>
              <i>✦</i>
              <span>PEMBAYARAN FPX MALAYSIA</span>
              <i>✦</i>
              <span>KOD SUMBER DISERAHKAN</span>
              <i>✦</i>
              <span>APLIKASI MUDAH ALIH</span>
              <i>✦</i>
              <span>LAMAN WEB PERNIAGAAN</span>
              <i>✦</i>
              <span>SISTEM POS & KLINIK TERSUAI</span>
              <i>✦</i>
              <span>INTEGRASI GEMINI AI VISION</span>
              <i>✦</i>
              <span>PEMBAYARAN FPX MALAYSIA</span>
              <i>✦</i>
              <span>KOD SUMBER DISERAHKAN</span>
              <i>✦</i>
            </div>
          </div>
        </section>

        {/* ==================== PERKHIDMATAN ==================== */}
        <section id="perkhidmatan">
          <div className="bk-wrap">
            <div className="bk-svc-grid">
              <div className="bk-svc-sticky">
                <div className="bk-kicker">PERKHIDMATAN TERAS</div>
                <h2 className="bk-h2">Semua aset digital perniagaan di bawah satu bumbung.</h2>
                <p className="bk-lead">
                  Daripada laman jualan pantas hingga sistem operasi lengkap dengan AI — setiap
                  baris kod direka kemas supaya perniagaan anda boleh berkembang tanpa sekatan vendor.
                </p>

                <div className="bk-svc-index">
                  {STUDIO_SERVICES.map((svc) => (
                    <span key={svc.id}>
                      <i>{svc.num}</i>
                      <span>{svc.title}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="bk-svc-cards">
                {STUDIO_SERVICES.map((svc) => (
                  <div
                    key={svc.id}
                    className="bk-svc"
                    style={{ '--sc': svc.color } as React.CSSProperties}
                  >
                    <div className="bk-svc-top">
                      <div className="bk-svc-ico">{getServiceIcon(svc.id)}</div>
                      <div>
                        <h3>{svc.title}</h3>
                        <small>
                          {svc.subtitle} · BERMULA {svc.startingPrice}
                        </small>
                      </div>
                    </div>
                    <p>{svc.summary}</p>
                    <div className="bk-chips">
                      {svc.chips.map((ch) => (
                        <span key={ch} className="bk-chip">
                          {ch}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRequestServiceQuote(svc.title, svc.startingPrice)}
                      className="bk-svc-link"
                    >
                      <span>Minta sebut harga pakej ini</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <div className="bk-svc-note">{svc.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== KARYA / PORTFOLIO ==================== */}
        <section id="karya">
          <div className="bk-wrap">
            <div className="bk-kicker">KARYA PILIHAN STUDIO</div>
            <h2 className="bk-h2">Sistem & aplikasi yang sedang digunakan setiap hari.</h2>
            <p className="bk-lead">
              Ketuk mana-mana projek untuk melihat seni bina teknikal, hasil perniagaan, atau cuba
              sendiri aplikasi NutriSync secara langsung.
            </p>

            <div className="bk-proj-grid">
              {STUDIO_PORTFOLIO.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => setSelectedProject(proj)}
                  className="bk-proj"
                  style={{ '--pc': proj.accentColor } as React.CSSProperties}
                >
                  <div className="bk-proj-art">
                    {proj.imageUrl && (
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          opacity: 0.72,
                        }}
                      />
                    )}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(180deg, rgba(7,11,18,0.18) 0%, rgba(12,18,32,0.92) 100%)',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        left: 20,
                        right: 20,
                        bottom: 16,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        gap: 12,
                      }}
                    >
                      <div>
                        <span
                          className="bk-mono"
                          style={{
                            fontSize: '0.68rem',
                            letterSpacing: '0.14em',
                            color: proj.accentColor,
                            textTransform: 'uppercase',
                          }}
                        >
                          {proj.category} · {proj.year}
                        </span>
                        <h3 className="bk-h3" style={{ fontSize: '1.12rem', marginTop: 4 }}>
                          {proj.title}
                        </h3>
                      </div>
                      {proj.hasInteractiveApp && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onLaunchNutriSync();
                          }}
                          className="bk-btn bk-btn-lime bk-btn-sm"
                          style={{ flexShrink: 0 }}
                        >
                          Lancarkan
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ padding: '20px 22px 24px' }}>
                    <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>{proj.tagline}</p>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginTop: 14,
                        fontFamily: 'var(--mono)',
                        fontSize: '0.68rem',
                        color: 'var(--txt)',
                      }}
                    >
                      {proj.metrics.map((m, idx) => (
                        <span key={m}>
                          {m}
                          {idx < proj.metrics.length - 1 ? ' ·' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== MANIFESTO (CREAM PAPER SECTION) ==================== */}
        <section id="manifesto" className="bk-cream-band">
          <div className="bk-wrap">
            <div
              className="bk-mono"
              style={{
                fontSize: '0.78rem',
                letterSpacing: '0.2em',
                color: '#3F6212',
                fontWeight: 600,
              }}
            >
              MANIFESTO PEMILIKAN PENUH
            </div>
            <h2
              style={{
                fontSize: 'clamp(1.65rem, 3.6vw, 2.65rem)',
                fontWeight: 800,
                marginTop: 10,
                maxWidth: '24ch',
              }}
            >
              Perisian perniagaan patut menjadi aset anda — bukan bil sewa kekal.
            </h2>
            <p style={{ marginTop: 14, maxWidth: '58ch', color: '#334155', fontSize: '1.02rem' }}>
              Terlalu banyak agensi mengenakan deposit besar dan masih mengunci laman web atau
              aplikasi dengan caj bulanan wajib. Di BinaKarya Studio, prinsip kami ringkas: anda
              bayar kerja kejuruteraan sekali, dan anda pegang kuncinya selama-lamanya.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 20,
                marginTop: 40,
              }}
            >
              {MANIFESTO_PRINCIPLES.map((item) => (
                <div
                  key={item.num}
                  style={{
                    borderTop: '2px solid rgba(19,26,36,0.18)',
                    paddingTop: 18,
                  }}
                >
                  <div
                    className="bk-mono"
                    style={{ fontSize: '0.78rem', fontWeight: 600, color: '#3F6212' }}
                  >
                    {item.num}
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: 6 }}>
                    {item.title}
                  </h3>
                  <p style={{ marginTop: 8, fontSize: '0.9rem', color: '#334155' }}>{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== HARGA & PENGANGGAR ==================== */}
        <section id="harga" style={{ padding: '100px 0 30px' }}>
          <div className="bk-wrap">
            <div className="bk-kicker">HARGA TELUS SEKALI BAYAR</div>
            <h2 className="bk-h2">Pilih pakej asas & kira anggaran mengikut keperluan.</h2>
            <p className="bk-lead">
              Semua harga adalah bayaran sekali (50% mula projek, 50% selepas ujian & penyerahan
              kod sumber).
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 20,
                marginTop: 32,
              }}
            >
              {PRICING_TIERS.map((tier) => {
                const isSelected = selectedTierId === tier.id;
                return (
                  <div
                    key={tier.id}
                    onClick={() => setSelectedTierId(tier.id)}
                    style={{
                      borderRadius: 22,
                      padding: 26,
                      cursor: 'pointer',
                      border: `1.5px solid ${isSelected ? tier.accentColor : 'var(--line-soft)'}`,
                      background: isSelected
                        ? 'linear-gradient(165deg, rgba(21,34,56,0.85), rgba(12,18,32,0.8))'
                        : 'var(--ink2)',
                      transition: 'transform 0.25s, border-color 0.25s',
                    }}
                  >
                    <div
                      className="bk-mono"
                      style={{
                        fontSize: '0.68rem',
                        letterSpacing: '0.16em',
                        color: tier.accentColor,
                      }}
                    >
                      {tier.badge} · {tier.timeline}
                    </div>
                    <h3 className="bk-h3" style={{ fontSize: '1.15rem', marginTop: 8 }}>
                      {tier.name}
                    </h3>
                    <div
                      className="tabular-nums"
                      style={{
                        fontFamily: 'var(--disp)',
                        fontSize: '1.9rem',
                        fontWeight: 800,
                        color: '#fff',
                        marginTop: 12,
                      }}
                    >
                      RM {tier.priceRm.toLocaleString()}
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginTop: 8 }}>
                      {tier.description}
                    </p>
                    <ul
                      style={{
                        listStyle: 'none',
                        marginTop: 18,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 9,
                        fontSize: '0.84rem',
                      }}
                    >
                      {tier.features.map((f) => (
                        <li key={f} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A3E635]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Interactive Module Add-On Estimator */}
            <div
              style={{
                marginTop: 26,
                borderRadius: 24,
                border: '1px solid var(--line)',
                background: 'linear-gradient(160deg, rgba(16,26,43,0.9), rgba(12,18,32,0.9))',
                padding: 26,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 24,
                alignItems: 'center',
              }}
            >
              <div>
                <div className="bk-mono" style={{ fontSize: '0.7rem', color: 'var(--teal)' }}>
                  PENGANGGAR MODUL TAMBAHAN
                </div>
                <h3 className="bk-h3" style={{ fontSize: '1.15rem', marginTop: 6 }}>
                  Tambah keupayaan khas pada pakej {selectedTier.name}
                </h3>
                <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {ESTIMATOR_ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          padding: '10px 14px',
                          borderRadius: 12,
                          border: `1px solid ${checked ? 'var(--lime)' : 'var(--line-soft)'}`,
                          background: checked ? 'rgba(163,230,53,0.08)' : 'rgba(255,255,255,0.02)',
                          cursor: 'pointer',
                          fontSize: '0.84rem',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setSelectedAddons((prev) =>
                                e.target.checked
                                  ? [...prev, addon.id]
                                  : prev.filter((id) => id !== addon.id)
                              );
                            }}
                            style={{ accentColor: 'var(--lime)', width: 16, height: 16 }}
                          />
                          <span>{addon.label}</span>
                        </span>
                        <span
                          className="bk-mono tabular-nums"
                          style={{ fontSize: '0.78rem', color: 'var(--amber)', whiteSpace: 'nowrap' }}
                        >
                          +RM {addon.priceRm}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  borderRadius: 18,
                  background: 'rgba(7,11,18,0.65)',
                  border: '1px solid var(--line-soft)',
                  padding: 24,
                }}
              >
                <div className="bk-mono" style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>
                  ANGGARAN PELABURAN SEKALI BAYAR
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    fontFamily: 'var(--disp)',
                    fontSize: '2.35rem',
                    fontWeight: 800,
                    color: 'var(--lime)',
                    marginTop: 6,
                  }}
                >
                  RM {estimatedTotal.toLocaleString()}
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginTop: 8 }}>
                  Termasuk: <b>{selectedTier.name}</b> ({selectedTier.timeline}) serta{' '}
                  {selectedAddons.length} modul tambahan. Kod sumber penuh diserahkan.
                </p>
                <button
                  type="button"
                  onClick={handleUseEstimate}
                  className="bk-btn bk-btn-lime"
                  style={{ width: '100%', marginTop: 18 }}
                >
                  Guna Anggaran Ini Dalam Brief
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== HUBUNGI / BRIEF PROJEK ==================== */}
        <section id="hubungi" style={{ padding: '100px 0 90px' }}>
          <div className="bk-wrap">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 36,
                alignItems: 'start',
              }}
            >
              <div>
                <div className="bk-kicker">MULAKAN PERBINCANGAN</div>
                <h2 className="bk-h2">Ceritakan idea atau masalah operasi anda.</h2>
                <p className="bk-lead">
                  Isi ringkasan pantas di sebelah — kami akan balas dalam masa 24 jam dengan pelan
                  teknikal, garis masa tepat dan cadangan skop tanpa sebarang tekanan jualan.
                </p>

                <div
                  style={{
                    marginTop: 28,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    fontSize: '0.88rem',
                    color: 'var(--muted)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Layers className="h-4 w-4 text-[#A3E635]" />
                    <span>Prototaip interaktif ditunjukkan sebelum bayaran penuh</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Sparkles className="h-4 w-4 text-[#FFB224]" />
                    <span>Sokongan teknikal langsung dengan jurutera yang membina sistem anda</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <MessageSquare className="h-4 w-4 text-[#4DA6FF]" />
                    <span>hello@binakarya.my · Kuala Lumpur & Seluruh Malaysia</span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBriefSubmitted(true);
                }}
                style={{
                  borderRadius: 24,
                  border: '1px solid var(--line)',
                  background: 'var(--ink2)',
                  padding: 28,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {briefSubmitted ? (
                  <div style={{ padding: '12px 0' }}>
                    <div
                      className="bk-mono"
                      style={{ fontSize: '0.72rem', color: 'var(--lime)', letterSpacing: '0.16em' }}
                    >
                      RINGKASAN PROJEK SEDIA
                    </div>
                    <h3 className="bk-h3" style={{ fontSize: '1.25rem', marginTop: 8 }}>
                      Terima kasih, {briefName || 'Rakan Niaga'}!
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 8 }}>
                      Brief untuk <b>{briefService}</b> ({briefBudget}) telah disusun. Pasukan
                      BinaKarya Studio akan menghubungi anda melalui{' '}
                      <b>{briefContact || 'saluran pilihan anda'}</b>.
                    </p>
                    <button
                      type="button"
                      onClick={() => setBriefSubmitted(false)}
                      className="bk-btn bk-btn-ghost bk-btn-sm"
                      style={{ marginTop: 18 }}
                    >
                      Sunting Semula Brief
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 6 }}>
                        Nama & Syarikat
                      </label>
                      <input
                        type="text"
                        required
                        value={briefName}
                        onChange={(e) => setBriefName(e.target.value)}
                        placeholder="cth: Amirul · KopiKita Sdn Bhd"
                        style={{
                          width: '100%',
                          borderRadius: 12,
                          border: '1px solid var(--line)',
                          background: 'var(--surface)',
                          padding: '11px 14px',
                          color: '#fff',
                          fontSize: '0.9rem',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 6 }}>
                        Emel atau Nombor WhatsApp
                      </label>
                      <input
                        type="text"
                        required
                        value={briefContact}
                        onChange={(e) => setBriefContact(e.target.value)}
                        placeholder="cth: 012-345 6789 / amirul@syarikat.my"
                        style={{
                          width: '100%',
                          borderRadius: 12,
                          border: '1px solid var(--line)',
                          background: 'var(--surface)',
                          padding: '11px 14px',
                          color: '#fff',
                          fontSize: '0.9rem',
                        }}
                      />
                    </div>

                    <div className="bk-form-row">
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 6 }}>
                          Jenis Penyelesaian
                        </label>
                        <select
                          value={briefService}
                          onChange={(e) => setBriefService(e.target.value)}
                          style={{
                            width: '100%',
                            borderRadius: 12,
                            border: '1px solid var(--line)',
                            background: 'var(--surface)',
                            padding: '11px 12px',
                            color: '#fff',
                            fontSize: '0.84rem',
                          }}
                        >
                          {STUDIO_SERVICES.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                          {PRICING_TIERS.map((t) => (
                            <option key={t.id} value={t.name}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 6 }}>
                          Anggaran Bajet
                        </label>
                        <input
                          type="text"
                          value={briefBudget}
                          onChange={(e) => setBriefBudget(e.target.value)}
                          style={{
                            width: '100%',
                            borderRadius: 12,
                            border: '1px solid var(--line)',
                            background: 'var(--surface)',
                            padding: '11px 12px',
                            color: '#fff',
                            fontSize: '0.84rem',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 6 }}>
                        Nota Ringkas Projek
                      </label>
                      <textarea
                        rows={3}
                        value={briefDetails}
                        onChange={(e) => setBriefDetails(e.target.value)}
                        placeholder="Terangkan fungsi utama yang anda perlukan..."
                        style={{
                          width: '100%',
                          borderRadius: 12,
                          border: '1px solid var(--line)',
                          background: 'var(--surface)',
                          padding: '11px 14px',
                          color: '#fff',
                          fontSize: '0.88rem',
                        }}
                      />
                    </div>

                    <button type="submit" className="bk-btn bk-btn-lime" style={{ width: '100%' }}>
                      Hantar Brief Projek
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Studio Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          borderTop: '1px solid var(--line-soft)',
          padding: '28px 22px',
        }}
      >
        <div
          className="bk-wrap"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            fontSize: '0.8rem',
            color: 'var(--muted)',
          }}
        >
          <span>© 2026 BinaKarya Studio Malaysia · Bina sekali. Milik selamanya.</span>
          <div style={{ display: 'flex', gap: 18 }}>
            <button
              type="button"
              onClick={() => scrollToSection('perkhidmatan')}
              style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
            >
              Perkhidmatan
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('harga')}
              style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
            >
              Harga
            </button>
            <button
              type="button"
              onClick={onLaunchNutriSync}
              style={{ background: 'none', border: 'none', color: 'var(--lime)', fontWeight: 700, cursor: 'pointer' }}
            >
              Demo NutriSync
            </button>
          </div>
        </div>
      </footer>

      {/* Case Study Modal */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 140,
            background: 'rgba(7,11,18,0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 580,
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: 24,
              border: '1px solid var(--line)',
              background: 'var(--ink2)',
              padding: 28,
              color: 'var(--txt)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
              <div>
                <div
                  className="bk-mono"
                  style={{ fontSize: '0.7rem', color: selectedProject.accentColor, letterSpacing: '0.16em' }}
                >
                  {selectedProject.category} · {selectedProject.year}
                </div>
                <h3 className="bk-h3" style={{ fontSize: '1.35rem', marginTop: 6 }}>
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: 99,
                  width: 36,
                  height: 36,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p style={{ marginTop: 14, fontSize: '0.94rem', color: 'var(--muted)' }}>
              {selectedProject.summary}
            </p>

            <div style={{ marginTop: 18 }}>
              <div className="bk-mono" style={{ fontSize: '0.7rem', color: 'var(--faint)' }}>
                HASIL UTAMA DISERAHKAN
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  marginTop: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  fontSize: '0.88rem',
                }}
              >
                {selectedProject.deliverables.map((d) => (
                  <li key={d} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Check className="h-4 w-4 shrink-0 text-[#A3E635]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bk-chips" style={{ marginTop: 18 }}>
              {selectedProject.stack.map((st) => (
                <span key={st} className="bk-chip">
                  {st}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
              {selectedProject.hasInteractiveApp && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProject(null);
                    onLaunchNutriSync();
                  }}
                  className="bk-btn bk-btn-lime"
                >
                  Lancarkan Aplikasi Penuh NutriSync
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const p = selectedProject;
                  setSelectedProject(null);
                  handleRequestServiceQuote(`Sistem Serupa: ${p.title}`, 'RM 4,800');
                }}
                className="bk-btn bk-btn-ghost"
              >
                Bina Sistem Serupa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
