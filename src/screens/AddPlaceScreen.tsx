import React, { useState } from 'react';
import {
  MapPin,
  Sparkles,
  ArrowLeft,
  Check,
  UserCheck,
  FileText,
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
} from 'lucide-react';
import { Category, Place, UserLocation } from '../types';
import { LocationPickerModal } from '../components/LocationPickerModal';
import { QuickAiAddModal } from '../components/QuickAiAddModal';

interface AddPlaceScreenProps {
  userLocation: UserLocation;
  onSavePlace: (placeData: Omit<Place, 'id' | 'createdAt' | 'isVisited'>) => void;
  onCancel: () => void;
  initialPresetData?: Partial<Omit<Place, 'id' | 'createdAt' | 'isVisited'>>;
}

const CATEGORIES: Category[] = [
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

const REMINDER_DISTANCES = [
  { label: '500 meters', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
  { label: '5 km', value: 5000 },
];

export const AddPlaceScreen: React.FC<AddPlaceScreenProps> = ({
  userLocation,
  onSavePlace,
  onCancel,
  initialPresetData,
}) => {
  const [name, setName] = useState<string>(initialPresetData?.name || '');
  const [category, setCategory] = useState<Category>(
    initialPresetData?.category || 'Restaurant'
  );
  const [locationName, setLocationName] = useState<string>(
    initialPresetData?.locationName || 'Begumpet, Hyderabad'
  );
  const [latitude, setLatitude] = useState<number>(
    initialPresetData?.latitude || userLocation.latitude
  );
  const [longitude, setLongitude] = useState<number>(
    initialPresetData?.longitude || userLocation.longitude
  );
  const [reason, setReason] = useState<string>(initialPresetData?.reason || '');
  const [personToMeet, setPersonToMeet] = useState<string>(
    initialPresetData?.personToMeet || ''
  );
  const [notes, setNotes] = useState<string>(initialPresetData?.notes || '');
  const [reminderDistanceMeters, setReminderDistanceMeters] = useState<number>(
    initialPresetData?.reminderDistanceMeters || 1000
  );

  const [showLocationPicker, setShowLocationPicker] = useState<boolean>(false);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !reason.trim()) return;

    onSavePlace({
      name: name.trim(),
      category,
      locationName: locationName.trim() || `${latitude}, ${longitude}`,
      latitude,
      longitude,
      reason: reason.trim(),
      personToMeet: personToMeet.trim() || undefined,
      notes: notes.trim() || undefined,
      reminderDistanceMeters,
      priority: 'medium',
    });
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onCancel}
          className="p-2 text-white hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl shadow-sm transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <h1 className="text-base font-extrabold text-white">Add Place Memory</h1>

        <button
          onClick={() => setShowAiModal(true)}
          className="flex items-center space-x-1 text-xs font-black text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 px-3 py-1.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
          <span>Quick AI</span>
        </button>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur-2xl rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4 text-xs text-white">
        {/* Place Name */}
        <div>
          <label className="block font-bold text-white mb-1">
            Place Name <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Paradise Biryani, Birla Mandir, Dr. Sharma Clinic..."
            className="w-full px-3.5 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40 font-medium"
          />
        </div>

        {/* Category Dropdown */}
        <div>
          <label className="block font-bold text-white mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full px-3.5 py-2.5 text-xs bg-[#121c31] border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white font-semibold"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-[#121c31] text-white">
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Location Selector */}
        <div>
          <label className="block font-bold text-white mb-1">Location</label>
          <div className="flex gap-2">
            <div
              onClick={() => setShowLocationPicker(true)}
              className="flex-1 px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white font-medium truncate cursor-pointer hover:bg-white/10 flex items-center justify-between"
            >
              <span className="truncate">{locationName || `${latitude}, ${longitude}`}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowLocationPicker(true)}
              className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-3.5 py-2.5 rounded-xl transition-colors flex items-center shrink-0 shadow-md shadow-emerald-500/20"
            >
              <MapPin className="w-3.5 h-3.5 mr-1 stroke-[2.5]" />
              Pin on Map
            </button>
          </div>
        </div>

        {/* Reason for visiting */}
        <div>
          <label className="block font-bold text-white mb-1">
            Reason / What to remember <span className="text-rose-400">*</span>
          </label>
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Try their special mutton biryani next time I am in Secunderabad..."
            className="w-full p-3 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40 resize-none font-medium"
          />
        </div>

        {/* Optional Person to meet */}
        <div>
          <label className="block font-bold text-white mb-1 flex items-center">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400 mr-1" />
            Person to meet <span className="text-white/40 font-normal ml-1">(Optional)</span>
          </label>
          <input
            type="text"
            value={personToMeet}
            onChange={(e) => setPersonToMeet(e.target.value)}
            placeholder="e.g. Ravi, Dr. Sharma, Ananya..."
            className="w-full px-3.5 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40"
          />
        </div>

        {/* Optional Notes */}
        <div>
          <label className="block font-bold text-white mb-1 flex items-center">
            <FileText className="w-3.5 h-3.5 text-white/50 mr-1" />
            Additional Notes <span className="text-white/40 font-normal ml-1">(Optional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Gate code 4082, valet parking available..."
            className="w-full p-3 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 text-white placeholder-white/40 resize-none"
          />
        </div>

        {/* Reminder Distance Selector */}
        <div>
          <label className="block font-bold text-white mb-1.5 flex items-center">
            <Bell className="w-3.5 h-3.5 text-amber-400 mr-1" />
            Reminder Distance
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {REMINDER_DISTANCES.map((dist) => (
              <button
                key={dist.value}
                type="button"
                onClick={() => setReminderDistanceMeters(dist.value)}
                className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                  reminderDistanceMeters === dist.value
                    ? 'bg-emerald-400 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20 font-extrabold scale-102'
                    : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                }`}
              >
                {dist.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-white/50 mt-1">
            pingAplace will notify you when you travel within this radius.
          </p>
        </div>

        {/* Save Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Place Memory</span>
          </button>
        </div>
      </form>

      {/* Location Picker Modal */}
      <LocationPickerModal
        isOpen={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        initialLat={latitude}
        initialLng={longitude}
        initialLocationName={locationName}
        onSelectLocation={(newLat, newLng, newName) => {
          setLatitude(newLat);
          setLongitude(newLng);
          setLocationName(newName);
        }}
      />

      {/* Quick AI Add Modal */}
      <QuickAiAddModal
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
        onPlaceExtracted={(extracted) => {
          setName(extracted.name);
          setCategory(extracted.category);
          setLocationName(extracted.locationName);
          setReason(extracted.reason);
          if (extracted.personToMeet) setPersonToMeet(extracted.personToMeet);
          if (extracted.notes) setNotes(extracted.notes);
          setReminderDistanceMeters(extracted.reminderDistanceMeters);
          if (extracted.latitude) setLatitude(extracted.latitude);
          if (extracted.longitude) setLongitude(extracted.longitude);
        }}
      />
    </div>
  );
};
