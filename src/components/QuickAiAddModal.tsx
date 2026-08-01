import React, { useState } from 'react';
import { Sparkles, X, Send, ArrowRight, CheckCircle2, Loader2, Lightbulb } from 'lucide-react';
import { Category, Place } from '../types';

interface QuickAiAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlaceExtracted: (extracted: {
    name: string;
    locationName: string;
    category: Category;
    reason: string;
    personToMeet?: string;
    notes?: string;
    reminderDistanceMeters: number;
    latitude?: number;
    longitude?: number;
  }) => void;
}

export const QuickAiAddModal: React.FC<QuickAiAddModalProps> = ({
  isOpen,
  onClose,
  onPlaceExtracted,
}) => {
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const samplePrompts = [
    "Remember Paradise Biryani in Secunderabad. Want to try special mutton biryani when I am within 2 km.",
    "Remember Dr. Sharma Dental Clinic near Begumpet to collect teeth reports with 1 km reminder.",
    "Remember Roastery Coffee House in Jubilee Hills. Meet Ananya for cold brew coffee within 500m.",
  ];

  const handleParse = async (textToParse: string) => {
    const input = textToParse || prompt;
    if (!input.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/ai-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input }),
      });

      const json = await response.json();
      if (json.success && json.data) {
        const data = json.data;
        onPlaceExtracted({
          name: data.name || 'New Saved Place',
          locationName: data.locationName || 'Hyderabad, Telangana',
          category: (data.category as Category) || 'Other',
          reason: data.reason || input,
          personToMeet: data.personToMeet || '',
          notes: data.notes || '',
          reminderDistanceMeters: data.reminderDistanceMeters || 1000,
          latitude: data.latitude,
          longitude: data.longitude,
        });
        setPrompt('');
        onClose();
      } else {
        setError('Failed to extract place info. Please try again or fill form manually.');
      }
    } catch (_err) {
      setError('Connection error. You can add places using the standard form.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#0c111d] w-full max-w-md rounded-3xl shadow-2xl border border-white/10 overflow-hidden text-white">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-b border-white/10 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/30 rounded-xl">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Quick AI Place Memory</h2>
              <p className="text-xs text-white/50">Describe what to remember in natural language</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1.5">
              Tell pingAplace what you want to remember:
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Remember Paradise Biryani in Secunderabad. Want to try their biryani next time I am 2 km near..."
              rows={3}
              className="w-full p-3 text-xs border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white/5 text-white placeholder-white/40 resize-none font-medium"
            />
          </div>

          {error && (
            <div className="text-xs text-rose-300 bg-rose-500/20 p-2.5 rounded-xl border border-rose-500/30">
              {error}
            </div>
          )}

          {/* Sample prompts */}
          <div>
            <div className="flex items-center text-[11px] font-bold text-white/50 mb-2">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400 mr-1" />
              Try an example prompt:
            </div>
            <div className="space-y-1.5">
              {samplePrompts.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPrompt(sample);
                    handleParse(sample);
                  }}
                  disabled={isLoading}
                  className="w-full text-left text-[11px] text-white/80 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-xl border border-white/10 transition-colors flex items-center justify-between group"
                >
                  <span className="truncate pr-2">{sample}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/40 group-hover:text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/10">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-white/60 hover:bg-white/10 rounded-xl transition-all"
            >
              Cancel
            </button>

            <button
              onClick={() => handleParse(prompt)}
              disabled={isLoading || !prompt.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 disabled:opacity-40 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-1.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Extracting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950 fill-slate-950" />
                  <span>Auto-Fill Memory</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
