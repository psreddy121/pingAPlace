import React, { useState } from 'react';
import {
  Search,
  Plus,
  Filter,
  ArrowUpDown,
  Bookmark,
  CheckCircle2,
  ListFilter,
  MapPin,
} from 'lucide-react';
import { Category, Place, UserLocation } from '../types';
import { PlaceCard } from '../components/PlaceCard';
import { calculateDistanceKm } from '../utils/distance';

interface MyPlacesScreenProps {
  places: Place[];
  userLocation: UserLocation;
  onSelectPlace: (place: Place) => void;
  onToggleVisited: (placeId: string, e: React.MouseEvent) => void;
  onEditPlace: (place: Place, e: React.MouseEvent) => void;
  onSimulatePing: (place: Place, e: React.MouseEvent) => void;
  onOpenAddPlace: () => void;
}

const CATEGORIES: ('All' | Category)[] = [
  'All',
  'Restaurant',
  'Temple',
  'Friend/Family',
  'Shopping',
  'Café',
  'Doctor/Hospital',
  'Office/Business',
  'Entertainment',
  'Tourist Place',
  'Other',
];

type SortOption = 'distance' | 'recent' | 'priority';
type StatusFilter = 'all' | 'unvisited' | 'visited';

export const MyPlacesScreen: React.FC<MyPlacesScreenProps> = ({
  places,
  userLocation,
  onSelectPlace,
  onToggleVisited,
  onEditPlace,
  onSimulatePing,
  onOpenAddPlace,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Filter & Sort places
  const filteredPlaces = places.filter((p) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.reason.toLowerCase().includes(q) ||
        p.locationName.toLowerCase().includes(q) ||
        (p.personToMeet && p.personToMeet.toLowerCase().includes(q));
      if (!matchesSearch) return false;
    }

    // Category filter
    if (selectedCategory !== 'All' && p.category !== selectedCategory) {
      return false;
    }

    // Status filter
    if (statusFilter === 'unvisited' && p.isVisited) return false;
    if (statusFilter === 'visited' && !p.isVisited) return false;

    return true;
  });

  // Sort logic
  const sortedPlaces = [...filteredPlaces].sort((a, b) => {
    if (sortBy === 'distance') {
      const distA = calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        a.latitude,
        a.longitude
      );
      const distB = calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        b.latitude,
        b.longitude
      );
      return distA - distB;
    }

    if (sortBy === 'priority') {
      const priorityVal = { high: 3, medium: 2, low: 1 };
      const valA = priorityVal[a.priority || 'medium'];
      const valB = priorityVal[b.priority || 'medium'];
      return valB - valA;
    }

    // Default: Recent (createdAt desc)
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Bookmark className="w-5 h-5 fill-slate-950" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">My Places</h1>
            <p className="text-[11px] text-white/50 font-medium">
              {places.length} Total Saved Memories
            </p>
          </div>
        </div>

        <button
          onClick={onOpenAddPlace}
          className="flex items-center space-x-1 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-2xl shadow-lg shadow-emerald-500/20 transition-transform active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Place</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-white/40" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, reason, friend, area..."
          className="w-full pl-10 pr-4 py-2.5 text-xs bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-inner focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40"
        />
      </div>

      {/* Category Scrollable Chip Filter */}
      <div className="overflow-x-auto scrollbar-none flex space-x-1.5 pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full shrink-0 border transition-all ${
              selectedCategory === cat
                ? 'bg-emerald-400 text-slate-950 border-emerald-400 font-extrabold shadow-md shadow-emerald-500/20'
                : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Sort & Status Bar */}
      <div className="flex items-center justify-between bg-white/5 backdrop-blur-2xl p-2.5 rounded-2xl border border-white/10 text-xs text-white">
        {/* Sort selector */}
        <div className="flex items-center space-x-1">
          <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium text-[11px] text-white/50">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-[#121c31] font-bold text-white border border-white/10 rounded-lg px-1.5 py-0.5 focus:outline-none cursor-pointer"
          >
            <option value="recent">Recently Added</option>
            <option value="distance">Distance</option>
            <option value="priority">Priority</option>
          </select>
        </div>

        {/* Status filter toggle */}
        <div className="flex items-center bg-white/10 p-0.5 rounded-xl text-[11px]">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
              statusFilter === 'all' ? 'bg-emerald-400 text-slate-950 font-bold' : 'text-white/60'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter('unvisited')}
            className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
              statusFilter === 'unvisited' ? 'bg-emerald-400 text-slate-950 font-bold' : 'text-white/60'
            }`}
          >
            To Visit
          </button>
          <button
            onClick={() => setStatusFilter('visited')}
            className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
              statusFilter === 'visited' ? 'bg-emerald-400 text-slate-950 font-bold' : 'text-white/60'
            }`}
          >
            Visited
          </button>
        </div>
      </div>

      {/* Places List */}
      <div className="space-y-3">
        {sortedPlaces.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 text-center border border-white/10 space-y-3">
            <MapPin className="w-10 h-10 text-white/30 mx-auto" />
            <p className="text-xs font-bold text-white">No places match your filters</p>
            <p className="text-[11px] text-white/50 max-w-xs mx-auto">
              Try changing the search terms or clearing category filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setStatusFilter('all');
              }}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          sortedPlaces.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              userLocation={userLocation}
              onSelect={onSelectPlace}
              onToggleVisited={onToggleVisited}
              onEdit={onEditPlace}
              onSimulatePing={onSimulatePing}
            />
          ))
        )}
      </div>
    </div>
  );
};
