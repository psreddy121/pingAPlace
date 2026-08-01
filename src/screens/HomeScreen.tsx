import React, { useState } from 'react';
import {
  MapPin,
  Search,
  Plus,
  Sparkles,
  Compass,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  Flame,
  Bell,
  Zap,
  Cloud,
  LogOut,
} from 'lucide-react';
import { Place, UserLocation, TabType } from '../types';
import { PlaceCard } from '../components/PlaceCard';
import { SimulatedPingBanner } from '../components/SimulatedPingBanner';
import { calculateDistanceKm, formatDistance } from '../utils/distance';
import type { User } from 'firebase/auth';

interface HomeScreenProps {
  places: Place[];
  userLocation: UserLocation;
  setUserLocation: (loc: UserLocation) => void;
  onSelectPlace: (place: Place) => void;
  onOpenAddPlace: () => void;
  onOpenQuickAi: () => void;
  onToggleVisited: (placeId: string, e: React.MouseEvent) => void;
  onEditPlace: (place: Place, e: React.MouseEvent) => void;
  onSimulatePing: (place: Place, e: React.MouseEvent) => void;
  setActiveTab: (tab: TabType) => void;
  authUser?: User | null;
  onLogin?: () => void;
  onLogout?: () => void;
  isLoggingIn?: boolean;
  authError?: string | null;
  onClearAuthError?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  places,
  userLocation,
  setUserLocation,
  onSelectPlace,
  onOpenAddPlace,
  onOpenQuickAi,
  onToggleVisited,
  onEditPlace,
  onSimulatePing,
  setActiveTab,
  authUser,
  onLogin,
  onLogout,
  isLoggingIn = false,
  authError,
  onClearAuthError,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 1. PING NOW Places: Currently inside place's reminder radius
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

  // 2. NEARBY Places: Geographically close within 5 km browsing radius
  const nearbyPlaces = places.filter((p) => {
    if (p.isVisited) return false;
    const distKm = calculateDistanceKm(
      userLocation.latitude,
      userLocation.longitude,
      p.latitude,
      p.longitude
    );
    return distKm <= 5.0;
  });

  // Recently saved places (unvisited first, sorted by createdAt desc)
  const filteredPlaces = places.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.reason.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.locationName.toLowerCase().includes(q) ||
      (p.personToMeet && p.personToMeet.toLowerCase().includes(q))
    );
  });

  const recentlySaved = [...filteredPlaces].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const totalSavedCount = places.length;
  const unvisitedCount = places.filter((p) => !p.isVisited).length;
  const visitedCount = places.filter((p) => p.isVisited).length;

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto space-y-5">
      {/* Top Bar Logo & App Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <MapPin className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight flex items-center">
              ping<span className="text-emerald-400">A</span>place
            </h1>
            <p className="text-[11px] text-white/50 font-medium">
              Remember places. Get pinged nearby.
            </p>
          </div>
        </div>

        {/* Quick AI Trigger */}
        <button
          id="btn-home-quick-ai"
          onClick={onOpenQuickAi}
          className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 text-xs font-black px-3.5 py-2 rounded-2xl shadow-lg shadow-emerald-500/20 transition-transform active:scale-95"
          title="Natural Language Quick Memory AI"
        >
          <Sparkles className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
          <span>Quick AI</span>
        </button>
      </div>

      {/* Auth Error Banner if login fails */}
      {authError && (
        <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs flex items-center justify-between gap-2 shadow-lg">
          <div className="flex-1">
            <span className="font-bold text-rose-300 block">Authentication Notice</span>
            <span className="text-[11px] opacity-90">{authError}</span>
          </div>
          {onClearAuthError && (
            <button
              type="button"
              onClick={onClearAuthError}
              className="text-rose-300 hover:text-white font-bold text-xs px-2 py-1 rounded-lg bg-rose-500/20"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Auth / Cloud Sync Status Card */}
      {!authUser ? (
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-2xl shadow-lg flex items-center justify-between gap-3 text-white">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-1.5 text-amber-300 font-bold text-xs">
              <Cloud className="w-3.5 h-3.5 shrink-0" />
              <span>Cloud Sync Off</span>
            </div>
            <p className="text-[11px] text-white/70 mt-0.5 font-medium leading-tight">
              Please sign in to sync your places across devices.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              console.log('[UI] "Continue with Google" button clicked in HomeScreen');
              if (onLogin) {
                onLogin();
              } else {
                console.error('[UI] onLogin handler is undefined in HomeScreen!');
              }
            }}
            disabled={isLoggingIn}
            className="bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-md flex items-center space-x-1.5 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>{isLoggingIn ? 'Signing in...' : 'Continue with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-2xl shadow-lg flex items-center justify-between gap-3 text-white">
          <div className="flex items-center space-x-2.5 min-w-0 flex-1">
            {authUser.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || 'Google Profile'}
                className="w-8 h-8 rounded-full object-cover border border-emerald-400/50 shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 shadow-md">
                {(authUser.displayName || authUser.email || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="truncate">
              <div className="text-xs font-bold text-white truncate leading-tight">
                {authUser.displayName || 'Google User'}
              </div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Firestore Synced
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-[11px] px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer flex items-center space-x-1"
          >
            <LogOut className="w-3 h-3" />
            <span>Logout</span>
          </button>
        </div>
      )}

      {/* Simulated Location Bar & Proximity Ping Notification Banner */}
      <SimulatedPingBanner
        pingNowPlaces={pingNowPlaces}
        userLocation={userLocation}
        setUserLocation={setUserLocation}
        onSelectPlace={onSelectPlace}
        onToggleVisited={onToggleVisited}
      />

      {/* COMPACT PING NOW SUMMARY CARD (Requirement 3) */}
      <div
        onClick={() => setActiveTab('ping-now')}
        className={`p-3.5 rounded-2xl border backdrop-blur-2xl transition-all cursor-pointer flex items-center justify-between shadow-lg ${
          pingNowPlaces.length > 0
            ? 'bg-gradient-to-r from-amber-500/20 via-rose-500/15 to-amber-500/10 border-amber-400/50 hover:border-amber-400'
            : 'bg-white/5 border-white/10 hover:bg-white/10'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              pingNowPlaces.length > 0
                ? 'bg-amber-400 text-slate-950 font-black animate-pulse shadow-md shadow-amber-500/30'
                : 'bg-white/10 text-white/50'
            }`}
          >
            <Bell className="w-5 h-5 fill-current" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span
                className={`text-xs font-black tracking-wide ${
                  pingNowPlaces.length > 0 ? 'text-amber-300' : 'text-white/70'
                }`}
              >
                {pingNowPlaces.length === 0
                  ? 'No active pings'
                  : pingNowPlaces.length === 1
                  ? '1 place is waiting for you!'
                  : `${pingNowPlaces.length} places are waiting for you!`}
              </span>
            </div>

            <p className="text-[11px] text-white/50 leading-tight">
              {pingNowPlaces.length === 0
                ? "You're not inside any place's reminder radius right now."
                : `Near ${pingNowPlaces[0].name} (${formatDistance(
                    calculateDistanceKm(
                      userLocation.latitude,
                      userLocation.longitude,
                      pingNowPlaces[0].latitude,
                      pingNowPlaces[0].longitude
                    )
                  )})`}
            </p>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setActiveTab('ping-now');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 border transition-all ${
            pingNowPlaces.length > 0
              ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-md hover:bg-amber-300'
              : 'bg-white/10 text-white/70 border-white/10 hover:bg-white/20'
          }`}
        >
          {pingNowPlaces.length > 0 ? 'View Pings ⚡' : 'Ping Status'}
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search saved places, reasons, friends..."
          className="w-full pl-10 pr-4 py-2.5 text-xs bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-inner focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-2.5 text-xs text-white/40 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Stats Summary Chips */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-white/5 backdrop-blur-2xl p-3 rounded-2xl border border-white/10 shadow-lg">
          <div className="text-lg font-black text-white">{totalSavedCount}</div>
          <div className="text-[10px] text-white/50 font-medium">Saved Places</div>
        </div>
        <div
          onClick={() => setActiveTab('nearby')}
          className="bg-emerald-500/15 hover:bg-emerald-500/25 p-3 rounded-2xl border border-emerald-500/30 shadow-lg cursor-pointer transition-colors"
        >
          <div className="text-lg font-black text-emerald-300 flex items-center justify-center">
            {nearbyPlaces.length}
            {nearbyPlaces.length > 0 && <Flame className="w-4 h-4 text-rose-400 ml-1" />}
          </div>
          <div className="text-[10px] text-emerald-200 font-medium">Near You</div>
        </div>
        <div className="bg-white/5 backdrop-blur-2xl p-3 rounded-2xl border border-white/10 shadow-lg">
          <div className="text-lg font-black text-white/80">{unvisitedCount}</div>
          <div className="text-[10px] text-white/50 font-medium">To Visit</div>
        </div>
      </div>

      {/* SECTION 1: PLACES CURRENTLY NEAR THE USER */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <h2 className="text-sm font-bold text-white">Near You Right Now</h2>
            <span className="text-xs bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold px-2 py-0.5 rounded-full">
              {nearbyPlaces.length}
            </span>
          </div>

          {nearbyPlaces.length > 0 && (
            <button
              onClick={() => setActiveTab('nearby')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center"
            >
              See All <ArrowRight className="w-3 h-3 ml-0.5" />
            </button>
          )}
        </div>

        {nearbyPlaces.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-2xl border border-dashed border-white/15 rounded-2xl p-4 text-center text-xs space-y-1">
            <Compass className="w-6 h-6 text-white/30 mx-auto" />
            <p className="font-semibold text-white/80">No places nearby right now</p>
            <p className="text-[11px] text-white/50">
              Try simulating your location in the top bar (e.g. jump to Secunderabad or Jubilee Hills) to see nearby reminders!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {nearbyPlaces.slice(0, 3).map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                userLocation={userLocation}
                onSelect={onSelectPlace}
                onToggleVisited={onToggleVisited}
                onEdit={onEditPlace}
                onSimulatePing={onSimulatePing}
              />
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: RECENTLY SAVED PLACES */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center">
            <Bookmark className="w-4 h-4 text-emerald-400 mr-1.5" />
            Recently Saved Places
          </h2>
          <button
            onClick={() => setActiveTab('my-places')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center"
          >
            View All ({totalSavedCount}) <ArrowRight className="w-3 h-3 ml-0.5" />
          </button>
        </div>

        {recentlySaved.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-2xl rounded-2xl p-6 text-center border border-white/10 space-y-3">
            <MapPin className="w-8 h-8 text-white/30 mx-auto" />
            <p className="text-xs font-semibold text-white/80">No saved places found</p>
            <button
              onClick={onOpenAddPlace}
              className="px-4 py-2 bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow"
            >
              + Add Your First Place
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentlySaved.slice(0, 5).map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                userLocation={userLocation}
                onSelect={onSelectPlace}
                onToggleVisited={onToggleVisited}
                onEdit={onEditPlace}
                onSimulatePing={onSimulatePing}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Place Floating Bar */}
      <div className="pt-2">
        <button
          onClick={onOpenAddPlace}
          className="w-full py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2 transition-transform active:scale-98"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Place Memory</span>
        </button>
      </div>
    </div>
  );
};
