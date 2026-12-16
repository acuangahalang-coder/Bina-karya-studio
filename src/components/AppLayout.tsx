import React from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  Plus,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useNutriSync } from '../store/useNutriSyncStore';
import { ScreenTab } from '../types';

const NAV_ITEMS: { id: ScreenTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Diari', icon: BookOpen },
  { id: 'fasting', label: 'Puasa', icon: Flame },
  { id: 'add', label: 'Tambah', icon: Plus },
  { id: 'history', label: 'Kemajuan', icon: TrendingUp },
  { id: 'discover', label: 'Resipi', icon: Compass },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeTab, setActiveTab, profile, toasts, dismissToast } = useNutriSync();
  const isDarkDashboard = activeTab === 'dashboard';

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDarkDashboard ? 'bg-[#121317] text-white' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Desktop Top Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDarkDashboard
            ? 'border-[#2D313B] bg-[#121317]/90 text-white'
            : 'border-slate-200 bg-white/90 text-slate-900'
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/ic_launcher_fg.jpg"
              alt="NutriSync"
              className="h-9 w-9 rounded-xl object-cover shadow-sm"
            />
            <div>
              <span className="text-base font-extrabold tracking-tight">NutriSync</span>
              <span
                className={`ml-2 hidden text-xs font-medium sm:inline ${
                  isDarkDashboard ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Pemakanan Pintar & Puasa
              </span>
            </div>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              if (item.id === 'add') {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab('add')}
                    className="mx-1 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#FF5E3A] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#e85130]"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Makanan
                  </button>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? isDarkDashboard
                        ? 'bg-[#262932] text-[#FF5E3A]'
                        : 'bg-[#ECFDF5] text-[#059669]'
                      : isDarkDashboard
                      ? 'text-slate-300 hover:bg-[#1E2026]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Profile Avatar Button */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-bold transition ${
              activeTab === 'profile'
                ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                : isDarkDashboard
                ? 'border-[#2D313B] bg-[#1E2026] text-white hover:border-[#FF5E3A]'
                : 'border-slate-200 bg-white text-slate-800 hover:border-[#10B981]'
            }`}
            aria-label="Profil"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5E3A] to-[#FFB800] text-[11px] font-extrabold text-white">
              {profile.name.slice(0, 1).toUpperCase() || 'A'}
            </span>
            <span className="hidden max-w-[96px] truncate sm:inline">{profile.name}</span>
            <User className="h-3.5 w-3.5 opacity-70 sm:hidden" />
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-5xl px-3 pb-28 pt-4 sm:px-6 md:pb-12">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav
        className={`fixed inset-x-0 bottom-0 z-40 border-t md:hidden ${
          isDarkDashboard
            ? 'border-[#262932] bg-[#191B21]/95 text-slate-400 backdrop-blur-md'
            : 'border-slate-200 bg-white/95 text-slate-500 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2 pb-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            if (item.id === 'add') {
              return (
                <div key={item.id} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setActiveTab('add')}
                    aria-label="Tambah Makanan"
                    className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5E3A] to-[#FF7B54] text-white shadow-lg shadow-[#FF5E3A]/35 ring-4 ring-white/10 transition active:scale-95"
                  >
                    <Plus className="h-7 w-7 stroke-[2.6]" />
                  </button>
                  <span
                    className={`mt-1 text-[10px] font-bold ${
                      isActive
                        ? 'text-[#FF5E3A]'
                        : isDarkDashboard
                        ? 'text-slate-300'
                        : 'text-slate-600'
                    }`}
                  >
                    Tambah
                  </span>
                </div>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${
                  isActive
                    ? isDarkDashboard
                      ? 'text-[#FF5E3A]'
                      : 'text-[#10B981]'
                    : isDarkDashboard
                    ? 'text-slate-400'
                    : 'text-slate-500'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Host */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl ring-1 ring-white/10"
          >
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
