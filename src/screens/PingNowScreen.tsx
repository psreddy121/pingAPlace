import React from 'react';
import {
  Bell,
  MapPin,
  Navigation,
  CheckCircle2,
  Clock,
  Sparkles,
  Compass,
  SlidersHorizontal,
  Info,
  UserCheck,
  Zap,
} from 'lucide-react';
import { Place, UserLocation } from '../types';
import { calculateDistanceKm, formatDistance, formatReminderRadius } from '../utils/distance';

interface PingNowScreenProps {
  places: Place[];
  userLocation: UserLocation;
  setUserLocation: (loc: UserLocation) => void;
  onSelectPlace: (place: Place) => void;
  onToggleVisited: (placeId: string, e?: React.MouseEvent) => void;
  onSimulatePing: (place: Place, e?: React.MouseEvent) => void;
  onOpenAddPlace: () => void;
}

export const PingNowScreen: React.FC<PingNowScreenProps> = ({
  places,
  userLocation,
  setUserLocation,
  onSelectPlace,
  onToggleVisited,
  onSimulatePing,
  onOpenAddPlace,
}) => {
  // Find KS Bakers or first unvisited place for reference testing
  const ksBakers =
    places.find((p) => p.name.toLowerCase().includes('ks bakers')) ||
    places.find((p) => !p.isVisited) ||
    places[0];

  // Calculate Ping Now places (distance <= reminderDistanceMeters)
  const pingNowPlaces = places.filter((p) => {
    if (p.isVisited) return false;
    const distKm = calculateDistanceKm(
      userLocation.latitude,
      userLocation.longitude,
      p.latitude,
      p.longitude
    );
    return distKm * 1000 <= p.reminderDistanceMeters;
  });

  // Calculate debug info for reference place (KS Bakers or first place)
  const refDistanceKm = ksBakers
    ? calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        ksBakers.latitude,
        ksBakers.longitude
      )
    : 0;
  const refDistanceMeters = Math.round(refDistanceKm * 1000);
  const refRadiusMeters = ksBakers ? ksBakers.reminderDistanceMeters : 500;
  const isRefPingNow = refDistanceMeters <= refRadiusMeters;

  // Preset Test Scenario buttons using exact coordinates relative to reference place
  const handleRunTestScenario = (targetMeters: number) => {
    if (!ksBakers) return;

    // Approx 1 degree latitude = 111,000 meters
    const latOffset = targetMeters / 111000;
    const newLat = Number((ksBakers.latitude - latOffset).toFixed(5));
    const newLng = Number(ksBakers.longitude.toFixed(5));

    setUserLocation({
      latitude: newLat,
      longitude: newLng,
      addressName: `Test Spot (${formatDistance(targetMeters / 1000)} from ${ksBakers.name})`,
      city: 'Hyderabad',
      isSimulated: true,
    });
  };

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 flex items-center justify-center shadow-lg shadow-rose-500/20 animate-pulse">
            <Bell className="w-5 h-5 fill-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight flex items-center">
              PING NOW
              <span className="ml-2 text-xs bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full font-black">
                ACTIVE
              </span>
            </h1>
            <p className="text-[11px] text-amber-300/80 font-medium">
              Places where you are inside the reminder radius
            </p>
          </div>
        </div>

        <span className="text-xs font-black bg-amber-400/20 text-amber-300 border border-amber-400/40 px-3 py-1 rounded-full">
          {pingNowPlaces.length} Waiting
        </span>
      </div>

      {/* Concept Explainer Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-indigo-500/10 border border-amber-500/20 rounded-2xl p-3 text-xs text-amber-200 flex items-start space-x-2.5">
        <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong className="text-amber-300">PING NOW</strong> triggers only when your distance from a place is equal to or less than its configured <strong className="text-white">Reminder Radius</strong>.
        </p>
      </div>

      {/* ACTIVE PING NOW CARDS LIST */}
      <div className="space-y-3">
        {pingNowPlaces.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-2xl border border-dashed border-amber-400/30 rounded-3xl p-6 text-center text-xs space-y-3">
            <Compass className="w-8 h-8 text-amber-400/50 mx-auto" />
            <div>
              <p className="font-bold text-white text-sm">No active pings right now</p>
              <p className="text-[11px] text-white/50 mt-1 max-w-xs mx-auto">
                You are not inside the reminder radius of any saved place. Use the simulator below to move closer and test PING NOW!
              </p>
            </div>
            <button
              onClick={onOpenAddPlace}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow transition-transform active:scale-95"
            >
              + Add Place Memory
            </button>
          </div>
        ) : (
          pingNowPlaces.map((place) => {
            const distKm = calculateDistanceKm(
              userLocation.latitude,
              userLocation.longitude,
              place.latitude,
              place.longitude
            );
            return (
              <div
                key={place.id}
                onClick={() => onSelectPlace(place)}
                className="group relative bg-gradient-to-br from-amber-500/20 via-rose-500/15 to-[#0c111d] backdrop-blur-2xl rounded-3xl p-4.5 border-2 border-amber-400/60 shadow-2xl space-y-3 cursor-pointer transition-all hover:scale-[1.01]"
              >
                {/* Header Banner */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-1.5 text-amber-300 font-black tracking-wide uppercase">
                    <Bell className="w-4 h-4 fill-amber-300 animate-bounce" />
                    <span>You're near a place you wanted to visit</span>
                  </div>

                  <span className="text-[10px] font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow">
                    PING NOW
                  </span>
                </div>

                {/* Place Title & Distance */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                      {place.name}
                    </h2>
                    <p className="text-xs text-white/60 font-medium">
                      {place.locationName}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 rounded-full block">
                      {formatDistance(distKm)} away
                    </span>
                    <span className="text-[10px] text-white/40 block mt-0.5">
                      Radius: {formatReminderRadius(place.reminderDistanceMeters)}
                    </span>
                  </div>
                </div>

                {/* Person To Meet */}
                {place.personToMeet && (
                  <div className="flex items-center text-xs font-medium text-indigo-300 bg-indigo-500/20 px-2.5 py-1 rounded-xl w-fit border border-indigo-500/30">
                    <UserCheck className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                    Meet: <span className="font-bold ml-1 text-indigo-200">{place.personToMeet}</span>
                  </div>
                )}

                {/* Reason / Memory Highlight Quote */}
                <p className="text-xs text-white/90 bg-slate-950/60 p-3 rounded-2xl border border-white/10 italic leading-relaxed">
                  &ldquo;{place.reason}&rdquo;
                </p>

                {/* Action Buttons: Navigate, Remind Later, Mark Visited */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }}
                    className="flex items-center justify-center text-xs font-black bg-emerald-400 hover:bg-emerald-300 text-slate-950 py-2.5 px-2 rounded-xl shadow-md transition-transform active:scale-95"
                  >
                    <Navigation className="w-3.5 h-3.5 mr-1 fill-slate-950" />
                    Navigate
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSimulatePing(place, e);
                    }}
                    className="flex items-center justify-center text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 py-2.5 px-2 rounded-xl transition-all"
                  >
                    <Clock className="w-3.5 h-3.5 mr-1 text-amber-400" />
                    Remind Later
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisited(place.id, e);
                    }}
                    className="flex items-center justify-center text-xs font-extrabold bg-white/10 hover:bg-white/20 text-white border border-white/20 py-2.5 px-2 rounded-xl transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                    Mark Visited
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DEBUG & PROXIMITY TEST MATRIX PANEL */}
      <div className="bg-[#121c31]/90 backdrop-blur-2xl rounded-3xl p-4 border border-white/15 space-y-3 text-xs text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="font-extrabold text-white flex items-center">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400 mr-1.5" />
            Interactive Proximity Test Simulator
          </span>
          <span className="text-[10px] text-white/50 font-mono">Test Scenarios</span>
        </div>

        {ksBakers && (
          <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between font-bold">
              <span className="text-white/80">Target Reference:</span>
              <span className="text-amber-300">{ksBakers.name}</span>
            </div>
            <div className="grid grid-cols-3 gap-1 text-[11px] font-mono text-white/60">
              <div>
                Simulated Dist:{' '}
                <strong className="text-white">{formatDistance(refDistanceKm)}</strong>
              </div>
              <div>
                Reminder Radius:{' '}
                <strong className="text-white">{refRadiusMeters} m</strong>
              </div>
              <div>
                Status:{' '}
                <strong
                  className={
                    isRefPingNow
                      ? 'text-amber-300 font-black'
                      : refDistanceKm <= 5
                      ? 'text-emerald-300'
                      : 'text-white/40'
                  }
                >
                  {isRefPingNow ? 'PING NOW ⚡' : refDistanceKm <= 5 ? 'Nearby' : 'Not nearby'}
                </strong>
              </div>
            </div>
          </div>
        )}

        {/* 4 Required Test Buttons */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-white/70 block">
            Tap to test exact distance scenarios:
          </span>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleRunTestScenario(3200)}
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-left transition-colors"
            >
              <div className="font-bold text-white">3.2 km away</div>
              <div className="text-[10px] text-white/50">Radius 500m → <span className="text-emerald-400">Nearby only</span></div>
            </button>

            <button
              type="button"
              onClick={() => handleRunTestScenario(700)}
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-left transition-colors"
            >
              <div className="font-bold text-white">700 m away</div>
              <div className="text-[10px] text-white/50">Radius 500m → <span className="text-emerald-400">Nearby only</span></div>
            </button>

            <button
              type="button"
              onClick={() => handleRunTestScenario(450)}
              className="p-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 rounded-xl text-left transition-colors"
            >
              <div className="font-black text-amber-300">450 m away ⚡</div>
              <div className="text-[10px] text-amber-200/70">Radius 500m → <span className="text-amber-300 font-bold">PING NOW!</span></div>
            </button>

            <button
              type="button"
              onClick={() => handleRunTestScenario(100)}
              className="p-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 rounded-xl text-left transition-colors"
            >
              <div className="font-black text-amber-300">100 m away ⚡</div>
              <div className="text-[10px] text-amber-200/70">Radius 500m → <span className="text-amber-300 font-bold">PING NOW!</span></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
