import React from 'react';
import { Home, MapPin, Bookmark, Settings, Bell, Plus } from 'lucide-react';
import { TabType } from '../types';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenAddPlace: () => void;
  pingNowCount: number;
  nearbyCount: number;
  totalCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddPlace,
  pingNowCount,
  nearbyCount,
  totalCount,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0c111d]/90 backdrop-blur-2xl border-t border-white/10 shadow-2xl px-1.5 py-1.5 max-w-md mx-auto">
      <div className="flex items-center justify-around relative">
        {/* Home */}
        <button
          id="nav-tab-home"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 ${
            activeTab === 'home'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-white/40 hover:text-white/80'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Home</span>
        </button>

        {/* Ping Now */}
        <button
          id="nav-tab-ping-now"
          onClick={() => setActiveTab('ping-now')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 relative ${
            activeTab === 'ping-now'
              ? 'text-amber-300 font-bold scale-105'
              : 'text-white/40 hover:text-white/80'
          }`}
        >
          <div className="relative">
            <Bell className={`w-5 h-5 mb-0.5 ${pingNowCount > 0 ? 'text-amber-300' : ''}`} />
            {pingNowCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-amber-400 text-slate-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-sm">
                {pingNowCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">Ping Now</span>
        </button>

        {/* Nearby */}
        <button
          id="nav-tab-nearby"
          onClick={() => setActiveTab('nearby')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 relative ${
            activeTab === 'nearby'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-white/40 hover:text-white/80'
          }`}
        >
          <div className="relative">
            <MapPin className="w-5 h-5 mb-0.5" />
            {nearbyCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-emerald-500/80 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {nearbyCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">Nearby</span>
        </button>

        {/* My Places */}
        <button
          id="nav-tab-my-places"
          onClick={() => setActiveTab('my-places')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 relative ${
            activeTab === 'my-places'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-white/40 hover:text-white/80'
          }`}
        >
          <div className="relative">
            <Bookmark className="w-5 h-5 mb-0.5" />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-white/10 text-white/80 border border-white/10 text-[9px] font-semibold px-1 rounded-full">
                {totalCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">My Places</span>
        </button>

        {/* Settings */}
        <button
          id="nav-tab-settings"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 ${
            activeTab === 'settings'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-white/40 hover:text-white/80'
          }`}
        >
          <Settings className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Settings</span>
        </button>
      </div>
    </div>
  );
};
