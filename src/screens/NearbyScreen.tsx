import React, { useState } from 'react';
import { MapPin, Compass, Flame, Filter, Sparkles, CheckCircle2 } from 'lucide-react';
import { Place, UserLocation } from '../types';
import { PlaceCard } from '../components/PlaceCard';
import { calculateDistanceKm, formatDistance } from '../utils/distance';

interface NearbyScreenProps {
  places: Place[];
  userLocation: UserLocation;
  onSelectPlace: (place: Place) => void;
  onToggleVisited: (placeId: string, e: React.MouseEvent) => void;
  onEditPlace: (place: Place, e: React.MouseEvent) => void;
  onSimulatePing: (place: Place, e: React.MouseEvent) => void;
  onOpenAddPlace: () => void;
}

export const NearbyScreen: React.FC<NearbyScreenProps> = ({
  places,
  userLocation,
  onSelectPlace,
  onToggleVisited,
  onEditPlace,
  onSimulatePing,
  onOpenAddPlace,
}) => {
  const [filterRadiusKm, setFilterRadiusKm] = useState<number>(5); // Default 5 km
  const [showVisited, setShowVisited] = useState<boolean>(true);

  // Calculate distance for all places and sort by closest
  const placesWithDistance = places
    .map((p) => {
      const distKm = calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        p.latitude,
        p.longitude
      );
      return { ...p, distanceKm: distKm };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  // Filter nearby places within selected radius
  const nearbyPlaces = placesWithDistance.filter((p) => {
    if (p.distanceKm > filterRadiusKm) return false;
    if (!showVisited && p.isVisited) return false;
    return true;
  });

  const unvisitedNearby = nearbyPlaces.filter((p) => !p.isVisited);
  const visitedNearby = nearbyPlaces.filter((p) => p.isVisited);

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 flex items-center justify-center shadow-lg shadow-rose-500/10">
            <Flame className="w-5 h-5 fill-rose-400 text-rose-400" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">NEAR YOU</h1>
            <p className="text-[11px] text-white/50 font-medium">
              Geographically close to {userLocation.addressName}
            </p>
          </div>
        </div>

        <span className="text-xs font-extrabold bg-rose-500/20 text-rose-300 px-3 py-1 rounded-full border border-rose-500/30">
          {unvisitedNearby.length} Nearby
        </span>
      </div>

      {/* Distance Radius Filter Buttons */}
      <div className="bg-white/5 backdrop-blur-2xl p-3.5 rounded-2xl border border-white/10 shadow-lg space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-white flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1 text-emerald-400" />
            Max Distance Range
          </span>
          <label className="flex items-center space-x-1.5 cursor-pointer text-[11px] text-white/70">
            <input
              type="checkbox"
              checked={showVisited}
              onChange={(e) => setShowVisited(e.target.checked)}
              className="rounded text-emerald-400 focus:ring-emerald-400 bg-white/10 border-white/20"
            />
            <span>Include Visited</span>
          </label>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 5, 10].map((radius) => (
            <button
              key={radius}
              onClick={() => setFilterRadiusKm(radius)}
              className={`py-1.5 rounded-xl font-extrabold border transition-all text-xs ${
                filterRadiusKm === radius
                  ? 'bg-emerald-400 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                  : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
              }`}
            >
              {radius} km
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: UNVISITED SAVED PLACES NEARBY */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white/50 flex items-center">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 mr-1" />
            To Visit ({unvisitedNearby.length})
          </h2>
        </div>

        {unvisitedNearby.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-2xl border border-dashed border-white/15 rounded-2xl p-6 text-center text-xs space-y-2">
            <Compass className="w-8 h-8 text-white/30 mx-auto" />
            <p className="font-bold text-white/80">No unvisited places within {filterRadiusKm} km</p>
            <p className="text-[11px] text-white/50 max-w-xs mx-auto">
              Increase the distance range above or simulate moving to another location spot in Hyderabad!
            </p>
            <button
              onClick={onOpenAddPlace}
              className="px-4 py-2 bg-emerald-400 text-slate-950 font-extrabold rounded-xl shadow text-xs mt-2"
            >
              + Add Place Memory
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {unvisitedNearby.map((place) => (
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

      {/* SECTION 2: VISITED PLACES NEARBY (Clearly Distinguished) */}
      {showVisited && visitedNearby.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-white/10">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-white/50">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Visited Places Nearby ({visitedNearby.length})</span>
          </div>

          <div className="space-y-3 opacity-75">
            {visitedNearby.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                userLocation={userLocation}
                onSelect={onSelectPlace}
                onToggleVisited={onToggleVisited}
                onEdit={onEditPlace}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
