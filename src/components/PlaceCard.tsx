import React from 'react';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  Clock,
  Edit2,
  Bell,
  Utensils,
  Landmark,
  Users,
  ShoppingBag,
  Coffee,
  Stethoscope,
  Briefcase,
  Film,
  Compass,
  UserCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Place, UserLocation } from '../types';
import {
  calculateDistanceKm,
  formatDistance,
  formatReminderRadius,
  getCategoryMeta,
} from '../utils/distance';

interface PlaceCardProps {
  place: Place;
  userLocation: UserLocation;
  onSelect: (place: Place) => void;
  onToggleVisited: (placeId: string, e: React.MouseEvent) => void;
  onEdit: (place: Place, e: React.MouseEvent) => void;
  onSimulatePing?: (place: Place, e: React.MouseEvent) => void;
  compact?: boolean;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  userLocation,
  onSelect,
  onToggleVisited,
  onEdit,
  onSimulatePing,
  compact = false,
}) => {
  const distanceKm = calculateDistanceKm(
    userLocation.latitude,
    userLocation.longitude,
    place.latitude,
    place.longitude
  );

  const radiusKm = place.reminderDistanceMeters / 1000;
  const isPingNow = distanceKm <= radiusKm && !place.isVisited;
  const isNearby = distanceKm <= 5.0 && !isPingNow && !place.isVisited;
  const categoryMeta = getCategoryMeta(place.category);

  // Category Icon Resolver
  const renderCategoryIcon = () => {
    const className = "w-3.5 h-3.5 mr-1";
    switch (place.category) {
      case 'Restaurant': return <Utensils className={className} />;
      case 'Temple': return <Landmark className={className} />;
      case 'Friend/Family': return <Users className={className} />;
      case 'Shopping': return <ShoppingBag className={className} />;
      case 'Café': return <Coffee className={className} />;
      case 'Doctor/Hospital': return <Stethoscope className={className} />;
      case 'Office/Business': return <Briefcase className={className} />;
      case 'Entertainment': return <Film className={className} />;
      case 'Tourist Place': return <Compass className={className} />;
      default: return <MapPin className={className} />;
    }
  };

  const handleNavigate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}&destination_place_id=${encodeURIComponent(
      place.name
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      id={`place-card-${place.id}`}
      onClick={() => onSelect(place)}
      className={`group relative bg-white/5 backdrop-blur-2xl rounded-3xl p-4.5 transition-all duration-200 cursor-pointer border border-white/10 hover:border-emerald-400/50 shadow-xl ${
        place.isVisited ? 'opacity-60 bg-white/[0.03]' : ''
      }`}
    >
      {/* Top Banner Row: Category & Status Badges */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full border ${categoryMeta.bg}`}
          >
            {renderCategoryIcon()}
            {place.category}
          </span>

          {/* Status Indicator */}
          {place.isVisited ? (
            <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/50 border border-white/10">
              <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-400" />
              Visited
            </span>
          ) : isPingNow ? (
            <span className="inline-flex items-center text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow animate-bounce">
              <Bell className="w-3 h-3 mr-1 fill-slate-950" />
              PING NOW
            </span>
          ) : isNearby ? (
            <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <MapPin className="w-3 h-3 mr-1 text-emerald-400" />
              Nearby
            </span>
          ) : (
            <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-white/40 border border-white/10">
              <Compass className="w-3 h-3 mr-1 text-white/40" />
              Not nearby
            </span>
          )}
        </div>

        {/* Distance Badge */}
        <div className="flex items-center text-xs font-medium text-white/70 bg-white/10 border border-white/10 px-2.5 py-1 rounded-full shrink-0">
          <MapPin className="w-3 h-3 mr-1 text-emerald-400" />
          {formatDistance(distanceKm)} away
        </div>
      </div>

      {/* Place Title */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h3
          className={`text-base font-bold text-white leading-snug group-hover:text-emerald-300 transition-colors ${
            place.isVisited ? 'line-through text-white/40' : ''
          }`}
        >
          {place.name}
        </h3>
        <ChevronRight className="w-4 h-4 text-white/40 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
      </div>

      {/* Person to meet tag if present */}
      {place.personToMeet && (
        <div className="flex items-center text-xs font-medium text-indigo-300 bg-indigo-500/20 px-2.5 py-1 rounded-xl w-fit mb-2 border border-indigo-500/30">
          <UserCheck className="w-3.5 h-3.5 mr-1 text-indigo-400" />
          Meet: <span className="font-semibold ml-1 text-indigo-200">{place.personToMeet}</span>
        </div>
      )}

      {/* Reason / Note Highlight */}
      <p className="text-xs text-white/70 bg-white/5 p-3 rounded-2xl border border-white/5 mb-3 italic leading-relaxed">
        &ldquo;{place.reason}&rdquo;
      </p>

      {/* Reminder Radius Info Footer */}
      <div className="flex items-center justify-between text-xs text-white/50 mb-3 border-t border-white/10 pt-2.5">
        <div className="flex items-center text-white/70">
          <Bell className="w-3.5 h-3.5 mr-1 text-amber-400" />
          <span>Reminder: </span>
          <span className="font-semibold ml-1 text-white">
            Within {formatReminderRadius(place.reminderDistanceMeters)}
          </span>
        </div>

        <div className="text-[11px] text-white/40 truncate max-w-[140px]">
          {place.locationName}
        </div>
      </div>

      {/* Action Buttons Row */}
      {!compact && (
        <div className="flex items-center justify-between gap-1.5 border-t border-white/10 pt-2.5">
          <div className="flex items-center gap-1.5">
            {/* Mark Visited Toggle */}
            <button
              id={`btn-visit-${place.id}`}
              onClick={(e) => onToggleVisited(place.id, e)}
              className={`flex items-center text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition-all ${
                place.isVisited
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-white/10 text-white/80 border-white/10 hover:bg-white/20'
              }`}
              title={place.isVisited ? 'Mark as Unvisited' : 'Mark as Visited'}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 mr-1 ${
                  place.isVisited ? 'text-emerald-400' : 'text-white/40'
                }`}
              />
              {place.isVisited ? 'Visited' : 'Mark Visited'}
            </button>

            {/* Test Ping */}
            {onSimulatePing && !place.isVisited && (
              <button
                id={`btn-ping-${place.id}`}
                onClick={(e) => onSimulatePing(place, e)}
                className="flex items-center text-xs font-semibold text-amber-300 bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 px-2.5 py-1.5 rounded-xl transition-all"
                title="Test Ping Notification"
              >
                <Clock className="w-3.5 h-3.5 mr-1 text-amber-400" />
                Remind Later
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Edit */}
            <button
              id={`btn-edit-${place.id}`}
              onClick={(e) => onEdit(place, e)}
              className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              title="Edit Place Details"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            {/* Navigate */}
            <button
              id={`btn-navigate-${place.id}`}
              onClick={handleNavigate}
              className="flex items-center text-xs font-extrabold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-3 py-1.5 rounded-xl transition-all shadow-md shadow-emerald-500/20"
              title="Navigate in Maps"
            >
              <Navigation className="w-3.5 h-3.5 mr-1 fill-slate-950" />
              Navigate
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
