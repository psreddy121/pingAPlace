import React, { useState } from 'react';
import { Bell, MapPin, Navigation, CheckCircle2, X, Sparkles, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { Place, UserLocation } from '../types';
import { calculateDistanceKm, formatDistance } from '../utils/distance';
import { PRESET_HYDERABAD_LOCATIONS } from '../data/mockPlaces';

interface SimulatedPingBannerProps {
  pingNowPlaces: Place[];
  userLocation: UserLocation;
  setUserLocation: (loc: UserLocation) => void;
  onSelectPlace: (place: Place) => void;
  onToggleVisited: (placeId: string, e: React.MouseEvent) => void;
}

export const SimulatedPingBanner: React.FC<SimulatedPingBannerProps> = ({
  pingNowPlaces,
  userLocation,
  setUserLocation,
  onSelectPlace,
  onToggleVisited,
}) => {
  const [dismissedPingIds, setDismissedPingIds] = useState<string[]>([]);
  const [showLocationSimulator, setShowLocationSimulator] = useState<boolean>(false);

  // Active unvisited ping now places (distance <= reminderDistanceMeters)
  const activeNearby = pingNowPlaces.filter(
    (p) => !p.isVisited && !dismissedPingIds.includes(p.id)
  );

  const activePing = activeNearby[0];

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissedPingIds((prev) => [...prev, id]);
  };

  const handleSelectPresetLocation = (preset: { name: string; lat: number; lng: number; area: string }) => {
    setUserLocation({
      latitude: preset.lat,
      longitude: preset.lng,
      addressName: `${preset.name}, ${preset.area}`,
      city: 'Hyderabad',
      isSimulated: true,
    });
    setShowLocationSimulator(false);
  };

  return (
    <div className="w-full space-y-2 mb-4">
      {/* Current Simulated Location Bar with Switcher */}
      <div className="bg-white/5 backdrop-blur-2xl text-white rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs shadow-lg border border-white/10">
        <div className="flex items-center space-x-2 truncate">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
          </span>
          <span className="text-white/40 text-[11px]">Your Location:</span>
          <span className="font-semibold text-emerald-300 truncate">{userLocation.addressName}</span>
        </div>

        <button
          onClick={() => setShowLocationSimulator(!showLocationSimulator)}
          className="flex items-center space-x-1 bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-xl text-[11px] font-medium transition-colors shrink-0 ml-2 border border-white/10"
        >
          <SlidersHorizontal className="w-3 h-3 text-emerald-400" />
          <span>Simulate Move</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showLocationSimulator ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Location Simulator Quick Selector Drawer */}
      {showLocationSimulator && (
        <div className="bg-[#121c31]/90 backdrop-blur-2xl rounded-2xl p-3 shadow-2xl border border-white/15 text-white animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white flex items-center">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 mr-1" />
              Simulate Moving Around Hyderabad
            </span>
            <span className="text-[10px] text-white/50">Tap to jump & test PINGS!</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {PRESET_HYDERABAD_LOCATIONS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handleSelectPresetLocation(preset)}
                className={`text-left p-2 rounded-xl border transition-all text-xs ${
                  userLocation.addressName.includes(preset.area)
                    ? 'bg-emerald-500/20 border-emerald-500/40 font-bold text-emerald-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                }`}
              >
                <div className="font-semibold">{preset.area}</div>
                <div className="text-[10px] text-white/50 truncate">{preset.name}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PROXIMITY PING BANNER */}
      {activePing && (
        <div
          onClick={() => onSelectPlace(activePing)}
          className="relative bg-gradient-to-r from-emerald-500/30 via-teal-600/30 to-indigo-900/50 backdrop-blur-2xl text-white rounded-3xl p-4 shadow-2xl border border-emerald-400/40 cursor-pointer animate-in zoom-in-95 duration-200 overflow-hidden"
        >
          {/* Ambient Glow */}
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-400/20 rounded-full blur-xl pointer-events-none" />

          <div className="flex items-start justify-between gap-2 mb-2 relative z-10">
            <div className="flex items-center space-x-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-400 text-slate-950 font-extrabold shadow animate-bounce">
                <Bell className="w-4 h-4 fill-slate-950" />
              </span>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-black tracking-wider uppercase text-amber-300 flex items-center">
                    <Sparkles className="w-3 h-3 mr-1" />
                    PING NOW! INSIDE REMINDER RADIUS
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white leading-tight">
                  {activePing.name}
                </h4>
              </div>
            </div>

            <button
              onClick={(e) => handleDismiss(activePing.id, e)}
              className="p-1 text-white/60 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              title="Dismiss ping notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-white/80 bg-white/5 p-2.5 rounded-xl border border-white/10 mb-3 italic">
            &ldquo;{activePing.reason}&rdquo;
          </p>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-white/10">
            <div className="flex items-center font-medium text-emerald-300">
              <MapPin className="w-3.5 h-3.5 mr-1" />
              {formatDistance(
                calculateDistanceKm(
                  userLocation.latitude,
                  userLocation.longitude,
                  activePing.latitude,
                  activePing.longitude
                )
              )}{' '}
              away
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleVisited(activePing.id, e);
                }}
                className="flex items-center text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg border border-white/20 transition-all"
              >
                <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-300" />
                Visited
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${activePing.latitude},${activePing.longitude}`;
                  window.open(url, '_blank');
                }}
                className="flex items-center text-[11px] font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-3 py-1 rounded-lg shadow-sm transition-all"
              >
                <Navigation className="w-3 h-3 mr-1 fill-slate-950" />
                Go Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
