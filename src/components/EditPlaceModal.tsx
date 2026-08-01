import React, { useState } from 'react';
import { X, Check, MapPin, Trash2 } from 'lucide-react';
import { Category, Place } from '../types';
import { LocationPickerModal } from './LocationPickerModal';

interface EditPlaceModalProps {
  isOpen: boolean;
  place: Place | null;
  onClose: () => void;
  onSave: (updatedPlace: Place) => void;
  onDelete: (placeId: string) => void;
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

export const EditPlaceModal: React.FC<EditPlaceModalProps> = ({
  isOpen,
  place,
  onClose,
  onSave,
  onDelete,
}) => {
  if (!isOpen || !place) return null;

  const [name, setName] = useState<string>(place.name);
  const [category, setCategory] = useState<Category>(place.category);
  const [locationName, setLocationName] = useState<string>(place.locationName);
  const [latitude, setLatitude] = useState<number>(place.latitude);
  const [longitude, setLongitude] = useState<number>(place.longitude);
  const [reason, setReason] = useState<string>(place.reason);
  const [personToMeet, setPersonToMeet] = useState<string>(place.personToMeet || '');
  const [notes, setNotes] = useState<string>(place.notes || '');
  const [reminderDistanceMeters, setReminderDistanceMeters] = useState<number>(
    place.reminderDistanceMeters
  );
  const [showLocationPicker, setShowLocationPicker] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !reason.trim()) return;

    onSave({
      ...place,
      name,
      category,
      locationName,
      latitude,
      longitude,
      reason,
      personToMeet: personToMeet.trim() || undefined,
      notes: notes.trim() || undefined,
      reminderDistanceMeters,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#0c111d] w-full max-w-lg rounded-3xl shadow-2xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col text-white">
        {/* Header */}
        <div className="p-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Edit Place Memory</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden text-xs">
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            {/* Place Name */}
            <div>
              <label className="block font-semibold text-white mb-1">
                Place Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paradise Biryani Secunderabad"
                className="w-full px-3 py-2 text-xs bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block font-semibold text-white mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2 text-xs border border-white/10 rounded-xl bg-[#121c31] text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 font-semibold"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#121c31] text-white">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Selection */}
            <div>
              <label className="block font-semibold text-white mb-1">Location</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={locationName || `${latitude}, ${longitude}`}
                  onClick={() => setShowLocationPicker(true)}
                  className="flex-1 px-3 py-2 text-xs border border-white/10 rounded-xl bg-white/5 cursor-pointer text-white font-medium truncate"
                />
                <button
                  type="button"
                  onClick={() => setShowLocationPicker(true)}
                  className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-3 py-2 rounded-xl border border-emerald-400 transition-colors flex items-center shrink-0 shadow-md shadow-emerald-500/20"
                >
                  <MapPin className="w-3.5 h-3.5 mr-1 stroke-[2.5]" />
                  Change Pin
                </button>
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block font-semibold text-white mb-1">
                Reason for visiting <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Try their special mutton biryani next time in Secunderabad"
                className="w-full p-2.5 text-xs bg-white/5 border border-white/10 text-white placeholder-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none font-medium"
              />
            </div>

            {/* Optional Person to meet */}
            <div>
              <label className="block font-semibold text-white mb-1">
                Optional Person to meet
              </label>
              <input
                type="text"
                value={personToMeet}
                onChange={(e) => setPersonToMeet(e.target.value)}
                placeholder="e.g. Ravi Teja"
                className="w-full px-3 py-2 text-xs bg-white/5 border border-white/10 text-white placeholder-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Optional Notes */}
            <div>
              <label className="block font-semibold text-white mb-1">Optional Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Valet parking at gate 2, best timing 1pm"
                className="w-full p-2.5 text-xs bg-white/5 border border-white/10 text-white placeholder-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
              />
            </div>

            {/* Reminder Distance */}
            <div>
              <label className="block font-semibold text-white mb-1">Reminder Distance</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {REMINDER_DISTANCES.map((dist) => (
                  <button
                    key={dist.value}
                    type="button"
                    onClick={() => setReminderDistanceMeters(dist.value)}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                      reminderDistanceMeters === dist.value
                        ? 'bg-emerald-400 text-slate-950 border-emerald-400 font-extrabold shadow-md shadow-emerald-500/20'
                        : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {dist.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Footer buttons */}
          <div className="flex items-center justify-between p-4 bg-[#0c111d] border-t border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (confirm('Are you sure you want to delete this place?')) {
                  onDelete(place.id);
                  onClose();
                }
              }}
              className="flex items-center text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/20 hover:bg-rose-500/30 px-3 py-2 rounded-xl border border-rose-500/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Delete
            </button>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-white/60 hover:bg-white/10 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-1"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>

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
    </div>
  );
};
