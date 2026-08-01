import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Navigation,
  CheckCircle2,
  Edit2,
  Trash2,
  Clock,
  MapPin,
  Bell,
  UserCheck,
  Calendar,
  FileText,
  Share2,
} from 'lucide-react';
import L from 'leaflet';
import { Place, UserLocation } from '../types';
import {
  calculateDistanceKm,
  formatDistance,
  formatReminderRadius,
  getCategoryMeta,
} from '../utils/distance';

interface PlaceDetailsScreenProps {
  place: Place;
  userLocation: UserLocation;
  onBack: () => void;
  onToggleVisited: (placeId: string) => void;
  onEdit: (place: Place) => void;
  onDelete: (placeId: string) => void;
  onSimulatePing: (place: Place) => void;
}

export const PlaceDetailsScreen: React.FC<PlaceDetailsScreenProps> = ({
  place,
  userLocation,
  onBack,
  onToggleVisited,
  onEdit,
  onDelete,
  onSimulatePing,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  const distanceKm = calculateDistanceKm(
    userLocation.latitude,
    userLocation.longitude,
    place.latitude,
    place.longitude
  );

  const categoryMeta = getCategoryMeta(place.category);

  // Initialize static/interactive Leaflet Map preview
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [place.latitude, place.longitude],
        zoom: 15,
        zoomControl: false,
        dragging: true,
        touchZoom: true,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      // Custom Place Pin Icon
      const pinIcon = L.divIcon({
        className: 'custom-details-pin',
        html: `<div style="background-color: #0d9488; width: 36px; height: 36px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.35);">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      L.marker([place.latitude, place.longitude], { icon: pinIcon }).addTo(map);

      // Draw Reminder Radius Circle
      L.circle([place.latitude, place.longitude], {
        radius: place.reminderDistanceMeters,
        color: '#0d9488',
        fillColor: '#0d9488',
        fillOpacity: 0.15,
        weight: 2,
        dashArray: '5, 5',
      }).addTo(map);

      mapRef.current = map;
    }

    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 200);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [place]);

  const handleNavigate = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}&destination_place_id=${encodeURIComponent(
      place.name
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `pingAplace: ${place.name}`,
        text: `Check out ${place.name}: "${place.reason}"`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(`${place.name} - ${place.reason} (${place.locationName})`);
      alert('Place memory details copied to clipboard!');
    }
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="p-2 text-white hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl shadow-sm transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <span className="text-xs font-extrabold uppercase text-white/50 tracking-wider">
          Place Memory Details
        </span>

        <button
          onClick={handleShare}
          className="p-2 text-white hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl shadow-sm transition-all"
          title="Share Place Memory"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Main Place Card */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4 text-white">
        {/* Title & Category Row */}
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span
              className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full border ${categoryMeta.bg}`}
            >
              {place.category}
            </span>

            <span
              className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-full border ${
                place.isVisited
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}
            >
              {place.isVisited ? 'Visited ✓' : 'Saved to Visit'}
            </span>
          </div>

          <h1 className="text-xl font-black text-white leading-tight">
            {place.name}
          </h1>

          <div className="flex items-center text-xs text-white/70 space-x-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{place.locationName}</span>
          </div>
        </div>

        {/* Leaflet Map Preview Placeholder/Container */}
        <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-white/10 bg-[#121c31]">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          <div className="absolute top-2 right-2 z-10 bg-[#0c111d]/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-[11px] font-bold text-white shadow border border-white/15">
            {formatDistance(distanceKm)} away
          </div>
        </div>

        {/* Reason / Memory Highlight Box */}
        <div className="bg-emerald-500/15 p-4 rounded-2xl border border-emerald-500/30 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Why you saved this place:
          </div>
          <p className="text-sm font-semibold text-white italic">
            &ldquo;{place.reason}&rdquo;
          </p>
        </div>

        {/* Person to meet if present */}
        {place.personToMeet && (
          <div className="flex items-center space-x-2 text-xs bg-indigo-500/20 p-3 rounded-2xl border border-indigo-500/30 text-indigo-300">
            <UserCheck className="w-4 h-4 text-indigo-400 shrink-0" />
            <div>
              <span className="text-white/50 font-medium">Person to meet: </span>
              <span className="font-bold text-indigo-200">{place.personToMeet}</span>
            </div>
          </div>
        )}

        {/* Additional Notes */}
        {place.notes && (
          <div className="text-xs space-y-1 bg-white/5 p-3 rounded-2xl border border-white/10 text-white/80">
            <div className="font-bold text-white flex items-center">
              <FileText className="w-3.5 h-3.5 text-white/50 mr-1" /> Notes:
            </div>
            <p className="text-white/70 leading-relaxed">{place.notes}</p>
          </div>
        )}

        {/* Details Meta Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs border-t border-white/10 pt-3 text-white/70">
          <div className="flex items-center space-x-1.5">
            <Bell className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div>
              <span className="text-[11px] text-white/40 block">Reminder Radius</span>
              <span className="font-semibold text-white">
                {formatReminderRadius(place.reminderDistanceMeters)}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-white/40 shrink-0" />
            <div>
              <span className="text-[11px] text-white/40 block">Saved Date</span>
              <span className="font-semibold text-white">
                {new Date(place.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Main Action Buttons */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <button
            id="btn-details-navigate"
            onClick={handleNavigate}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2"
          >
            <Navigation className="w-4 h-4 fill-slate-950" />
            <span>Start Navigation in Google Maps</span>
          </button>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              id="btn-details-toggle-visited"
              onClick={() => onToggleVisited(place.id)}
              className={`py-2.5 font-bold rounded-xl border transition-all flex items-center justify-center space-x-1 ${
                place.isVisited
                  ? 'bg-white/10 text-white/80 border-white/10 hover:bg-white/20'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{place.isVisited ? 'Mark Unvisited' : 'Mark Visited'}</span>
            </button>

            <button
              id="btn-details-remind-later"
              onClick={() => onSimulatePing(place)}
              className="py-2.5 font-bold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 rounded-xl transition-all flex items-center justify-center space-x-1"
            >
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Test Ping</span>
            </button>
          </div>
        </div>

        {/* Edit & Delete Bar */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
          <button
            onClick={() => {
              if (confirm('Delete this saved place memory?')) {
                onDelete(place.id);
                onBack();
              }
            }}
            className="flex items-center text-rose-400 hover:text-rose-300 font-semibold px-2 py-1"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Delete Place
          </button>

          <button
            onClick={() => onEdit(place)}
            className="flex items-center text-white/80 hover:text-white font-semibold px-3 py-1 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
          >
            <Edit2 className="w-3.5 h-3.5 mr-1" />
            Edit Memory
          </button>
        </div>
      </div>
    </div>
  );
};
