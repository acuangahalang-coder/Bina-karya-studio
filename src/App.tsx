import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AppLayout } from './components/AppLayout';
import { BinaKaryaStudioScreen } from './screens/BinaKaryaStudioScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { FastingScreen } from './screens/FastingScreen';
import { FoodAnalysisScreen } from './screens/FoodAnalysisScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { NutriSyncProvider, useNutriSync } from './store/useNutriSyncStore';

const ScreenRouter: React.FC = () => {
  const { activeTab } = useNutriSync();

  switch (activeTab) {
    case 'dashboard':
      return <DashboardScreen />;
    case 'fasting':
      return <FastingScreen />;
    case 'add':
      return <FoodAnalysisScreen />;
    case 'history':
      return <HistoryScreen />;
    case 'discover':
      return <DiscoverScreen />;
    case 'profile':
      return <ProfileScreen />;
    default:
      return <DashboardScreen />;
  }
};

export function App() {
  const [viewMode, setViewMode] = useState<'studio' | 'nutrisync'>('studio');

  if (viewMode === 'studio') {
    return <BinaKaryaStudioScreen onLaunchNutriSync={() => setViewMode('nutrisync')} />;
  }

  return (
    <NutriSyncProvider>
      <div className="bg-[#070B12] px-4 py-2 text-xs text-slate-200 border-b border-[#1A2740]">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <button
            type="button"
            onClick={() => setViewMode('studio')}
            className="inline-flex items-center gap-1.5 font-bold text-[#A3E635] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke BinaKarya Studio
          </button>
          <span className="font-mono text-[11px] text-slate-400">
            Demo Langsung Aplikasi NutriSync
          </span>
        </div>
      </div>
      <AppLayout>
        <ScreenRouter />
      </AppLayout>
    </NutriSyncProvider>
  );
}

export default App;
