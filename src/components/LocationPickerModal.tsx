import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Crosshair, MapPin, Check, RefreshCw, Loader2, Info } from 'lucide-react';
import L from 'leaflet';
import { PRESET_HYDERABAD_LOCATIONS } from '../data/mockPlaces';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLat: number;
  initialLng: number;
  initialLocationName: string;
  onSelectLocation: (lat: number, lng: number, locationName: string) => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
  initialLat,
  initialLng,
  initialLocationName,
  onSelectLocation,
}) => {
  const [lat, setLat] = useState<number>(initialLat || 17.4399);
  const [lng, setLng] = useState<number>(initialLng || 78.4983);
  const [locationName, setLocationName] = useState<string>(initialLocationName || '');
  const [isSelected, setIsSelected] = useState<boolean>(
    Boolean(initialLat && initialLng && (initialLat !== 0 || initialLng !== 0))
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [searchStatus, setSearchStatus] = useState<string>('');
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Sync state when modal opens or initial props change
  useEffect(() => {
    if (isOpen) {
      const validLat = initialLat || 17.4399;
      const validLng = initialLng || 78.4983;
      setLat(validLat);
      setLng(validLng);
      setLocationName(initialLocationName || '');
      setIsSelected(Boolean(initialLat && initialLng));
      setSearchStatus('');
    }
  }, [isOpen, initialLat, initialLng, initialLocationName]);

  // Helper for reverse geocoding via OpenStreetMap Nominatim
  const performReverseGeocode = async (latitude: number, longitude: number) => {
    setIsGeocoding(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.display_name) {
          const parts = data.display_name.split(',');
          // Combine first 2-3 parts for a concise landmark name
          const conciseName = parts.slice(0, 3).map((p: string) => p.trim()).join(', ');
          setLocationName(conciseName);
          setSearchStatus(`Location set: ${conciseName}`);
        }
      }
    } catch (_err) {
      console.warn('Reverse geocoding error:', _err);
    } finally {
      setIsGeocoding(false);
      setTimeout(() => setSearchStatus(''), 3000);
    }
  };

  // Helper to create or update Leaflet marker
  const updateMarkerPosition = (latitude: number, longitude: number, fetchAddress = false) => {
    setLat(latitude);
    setLng(longitude);
    setIsSelected(true);

    if (mapRef.current) {
      const customIcon = L.divIcon({
        className: 'custom-leaflet-picker-pin',
        html: `<div style="position: relative;">
          <div style="background: linear-gradient(135deg, #10b981, #06b6d4); width: 36px; height: 36px; border-radius: 50%; border: 3px solid #ffffff; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 18px rgba(0,0,0,0.5); transform: translate(-50%, -100%); transition: transform 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#020617" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
        </div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      if (!markerRef.current) {
        const newMarker = L.marker([latitude, longitude], {
          icon: customIcon,
          draggable: true,
        }).addTo(mapRef.current);

        newMarker.on('dragend', () => {
          const pos = newMarker.getLatLng();
          const draggedLat = Number(pos.lat.toFixed(5));
          const draggedLng = Number(pos.lng.toFixed(5));
          setLat(draggedLat);
          setLng(draggedLng);
          setIsSelected(true);
          performReverseGeocode(draggedLat, draggedLng);
        });

        markerRef.current = newMarker;
      } else {
        markerRef.current.setLatLng([latitude, longitude]);
      }

      mapRef.current.panTo([latitude, longitude]);
    }

    if (fetchAddress) {
      performReverseGeocode(latitude, longitude);
    }
  };

  // Leaflet Map Initialization and Lifecycle
  useEffect(() => {
    if (!isOpen) {
      // Clean up map when modal closes to allow clean re-init on reopen
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
      return;
    }

    if (!mapContainerRef.current) return;

    // Small delay to ensure DOM element is measured correctly
    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!mapRef.current) {
        const initialMapCenter: [number, number] = [lat || 17.4399, lng || 78.4983];

        const map = L.map(mapContainerRef.current, {
          center: initialMapCenter,
          zoom: 14,
          zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        // Click on map to place pin
        map.on('click', (e: L.LeafletMouseEvent) => {
          const clickedLat = Number(e.latlng.lat.toFixed(5));
          const clickedLng = Number(e.latlng.lng.toFixed(5));
          updateMarkerPosition(clickedLat, clickedLng, true);
        });

        mapRef.current = map;

        // If location is selected initially, place the marker
        if (isSelected || (lat && lng)) {
          updateMarkerPosition(lat, lng, false);
        }
      } else {
        mapRef.current.invalidateSize();
      }
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [isOpen]);

  // Handle current location GPS
  const handleGetCurrentLocation = () => {
    setIsLocating(true);
    setSearchStatus('Acquiring GPS location...');

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = Number(position.coords.latitude.toFixed(5));
          const userLng = Number(position.coords.longitude.toFixed(5));
          setIsLocating(false);
          updateMarkerPosition(userLat, userLng, true);
          setSearchStatus('GPS location acquired!');
        },
        (_error) => {
          // Fallback to Begumpet, Hyderabad center
          const fallbackLat = 17.4399;
          const fallbackLng = 78.4983;
          setIsLocating(false);
          updateMarkerPosition(fallbackLat, fallbackLng, false);
          setLocationName('Begumpet, Hyderabad');
          setSearchStatus('Using Hyderabad center (GPS unavailable)');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      setIsLocating(false);
      setSearchStatus('Geolocation not supported by browser.');
    }
  };

  // Search location using OpenStreetMap Nominatim API
  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearchStatus('Searching location...');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery + ' India'
        )}`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const result = data[0];
        const newLat = Number(parseFloat(result.lat).toFixed(5));
        const newLng = Number(parseFloat(result.lon).toFixed(5));
        const displayName = result.display_name.split(',')[0] + ', Hyderabad';

        setLocationName(displayName);
        updateMarkerPosition(newLat, newLng, false);
        setSearchStatus(`Found: ${result.display_name.split(',')[0]}`);
      } else {
        setSearchStatus('Location not found. Try tapping directly on the map.');
      }
    } catch (_err) {
      setSearchStatus('Search failed. Tap directly on the map to pin.');
    }
  };

  // Preset Hotspots
  const handleSelectPreset = (preset: { name: string; lat: number; lng: number; area: string }) => {
    const presetName = `${preset.name}, ${preset.area}`;
    setLocationName(presetName);
    updateMarkerPosition(preset.lat, preset.lng, false);
    setSearchStatus(`Selected preset: ${preset.name}`);
  };

  // Clear pin
  const handleClearPin = () => {
    if (markerRef.current && mapRef.current) {
      mapRef.current.removeLayer(markerRef.current);
      markerRef.current = null;
    }
    setIsSelected(false);
    setLocationName('');
    setSearchStatus('Selection cleared. Tap map to choose a location.');
  };

  // Confirm Location
  const handleConfirm = () => {
    if (!isSelected) return;
    const finalName = locationName.trim() || `Location (${lat}, ${lng})`;
    onSelectLocation(lat, lng, finalName);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#0c111d] w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden h-[calc(100dvh-64px)] sm:max-h-[85vh] flex flex-col border border-white/10 text-white my-0 sm:my-auto">
        {/* Fixed Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Select Location</h2>
              <p className="text-xs text-white/50">Tap map or search to drop pin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain pb-32 sm:pb-6">
          {/* Search Bar & GPS Button */}
          <div className="p-3 bg-[#0c111d] border-b border-white/10 space-y-2">
            <form onSubmit={handleSearchLocation} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-white/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search area (e.g. Jubilee Hills, Secunderabad)..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black px-3.5 py-2 rounded-xl transition-all"
              >
                Search
              </button>
            </form>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                disabled={isLocating}
                className="flex items-center text-xs text-emerald-300 font-bold bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 px-3 py-1.5 rounded-xl transition-all"
              >
                <Crosshair className={`w-3.5 h-3.5 mr-1.5 ${isLocating ? 'animate-spin' : ''}`} />
                {isLocating ? 'Acquiring GPS...' : 'Use Current Location'}
              </button>

              {searchStatus && (
                <span className="text-[11px] text-emerald-300 font-medium truncate max-w-[200px]">
                  {searchStatus}
                </span>
              )}
            </div>
          </div>

          {/* Quick Presets (Hyderabad context) */}
          <div className="px-3 py-2 bg-white/5 border-b border-white/10 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5 text-xs">
            <span className="text-[11px] text-white/40 self-center font-medium mr-1">Hotspots:</span>
            {PRESET_HYDERABAD_LOCATIONS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-emerald-400 hover:text-emerald-300 text-white/80 rounded-full font-medium shrink-0 transition-colors"
              >
                {preset.area}
              </button>
            ))}
          </div>

          {/* Leaflet Map Area */}
          <div className="relative h-44 sm:h-64 w-full bg-[#121c31]">
            {/* Top Status Badge */}
            <div className="absolute top-3 left-3 z-10 flex items-center space-x-2">
              {isSelected ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-emerald-500/90 text-slate-950 font-black text-xs shadow-lg backdrop-blur-md border border-emerald-400">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Location selected</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-500/90 text-slate-950 font-black text-xs shadow-lg backdrop-blur-md border border-amber-400">
                  <MapPin className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Tap the map to choose a location</span>
                </span>
              )}
            </div>

            {isSelected && (
              <button
                type="button"
                onClick={handleClearPin}
                className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-slate-950/80 hover:bg-slate-900 text-white/80 hover:text-white font-bold text-xs shadow-md border border-white/20 backdrop-blur-md transition-all"
              >
                Clear Pin
              </button>
            )}

            <div ref={mapContainerRef} className="w-full h-full z-0 cursor-crosshair" />

            {/* Bottom Map Info Overlay */}
            <div className="absolute bottom-2 left-2 right-2 z-10 bg-[#0c111d]/90 backdrop-blur-md p-2 rounded-xl shadow border border-white/15 text-xs flex items-center justify-between text-white">
              <div className="truncate mr-2 flex items-center space-x-1.5">
                <span className="font-semibold text-white">
                  {isSelected ? 'Pin at:' : 'Status:'}
                </span>
                <span className="text-white/70 truncate">
                  {isSelected
                    ? locationName || `${lat}, ${lng}`
                    : 'Tap anywhere on map or drag pin'}
                </span>
                {isGeocoding && <Loader2 className="w-3 h-3 animate-spin text-emerald-400 shrink-0" />}
              </div>
              {isSelected && (
                <div className="text-[11px] text-emerald-400 font-mono shrink-0 font-bold">
                  {lat}, {lng}
                </div>
              )}
            </div>
          </div>

          {/* Location Name & Coordinates Inputs */}
          <div className="p-4 bg-[#0c111d] space-y-3">
            <div>
              <label className="block text-xs font-semibold text-white mb-1 flex items-center justify-between">
                <span>Location Name / Landmark</span>
                {isGeocoding && <span className="text-[10px] text-emerald-400 font-normal">Fetching address...</span>}
              </label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => {
                  setLocationName(e.target.value);
                  if (!isSelected && (lat || lng)) {
                    setIsSelected(true);
                  }
                }}
                placeholder="e.g. Jubilee Hills Road 36, Hyderabad"
                className="w-full px-3 py-2 text-xs bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-white/50 mb-0.5">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => {
                    const newLat = parseFloat(e.target.value) || 0;
                    setLat(newLat);
                    if (markerRef.current && mapRef.current) {
                      markerRef.current.setLatLng([newLat, lng]);
                      mapRef.current.panTo([newLat, lng]);
                    }
                    setIsSelected(true);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-white/10 rounded-lg bg-white/5 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-white/50 mb-0.5">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={lng}
                  onChange={(e) => {
                    const newLng = parseFloat(e.target.value) || 0;
                    setLng(newLng);
                    if (markerRef.current && mapRef.current) {
                      markerRef.current.setLatLng([lat, newLng]);
                      mapRef.current.panTo([lat, newLng]);
                    }
                    setIsSelected(true);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-white/10 rounded-lg bg-white/5 text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer for Confirm Button */}
        <div className="p-4 bg-[#0c111d] border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!isSelected}
            className={`w-full py-3.5 rounded-2xl font-black text-xs shadow-lg transition-all flex items-center justify-center space-x-2 ${
              isSelected
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 shadow-emerald-500/25 cursor-pointer'
                : 'bg-white/10 text-white/40 cursor-not-allowed border border-white/5'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{isSelected ? 'Confirm Location' : 'Tap Map to Select Location'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

