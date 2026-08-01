import React from 'react';
import { MapPin, Bell, Compass, Sparkles, ArrowRight, CheckCircle2, Shield } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-[#0c111d] text-white flex flex-col justify-between p-6 max-w-md mx-auto relative overflow-hidden">
      {/* Background glow ambient effects */}
      <div className="absolute -top-20 -left-20 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-20 w-60 h-60 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Logo */}
      <div className="pt-8 space-y-3 text-center relative z-10">
        <div className="inline-flex items-center justify-center p-3.5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-inner mb-2">
          <div className="relative">
            <MapPin className="w-10 h-10 text-emerald-400 stroke-[2.2]" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-400 text-[10px] font-black text-slate-950 items-center justify-center">!</span>
            </span>
          </div>
        </div>

        <h1 className="text-3xl font-black tracking-tight text-white">
          ping<span className="text-emerald-400">A</span>place
        </h1>

        <div className="inline-block bg-white/5 backdrop-blur-xl text-emerald-300 text-xs font-semibold px-3.5 py-1 rounded-full border border-white/10">
          📍 Personal Place Memory & Reminders
        </div>
      </div>

      {/* Value Proposition Hero Card */}
      <div className="my-8 bg-white/5 backdrop-blur-2xl rounded-3xl p-6 border border-white/10 shadow-2xl space-y-5 text-center relative z-10">
        <h2 className="text-xl font-extrabold text-white leading-snug">
          Remember places.<br />
          <span className="text-emerald-400">Get pinged when you&apos;re nearby.</span>
        </h2>

        <p className="text-xs text-white/70 leading-relaxed max-w-xs mx-auto">
          Never forget a restaurant you wanted to try, a temple to visit, a friend&apos;s location to stop by, or a spot recommended by someone.
        </p>

        {/* Feature Highlights */}
        <div className="space-y-3 pt-2 text-left text-xs">
          <div className="flex items-start space-x-3 bg-white/5 backdrop-blur-md p-3 rounded-2xl border border-white/10">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl shrink-0 mt-0.5 border border-emerald-500/30">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white block">Proximity Pings</span>
              <span className="text-white/60 text-[11px]">
                Automatic alert when you travel within 500m to 5km of your saved place.
              </span>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-white/5 backdrop-blur-md p-3 rounded-2xl border border-white/10">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl shrink-0 mt-0.5 border border-amber-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white block">Personal Place Memory</span>
              <span className="text-white/60 text-[11px]">
                Save reasons like &ldquo;Try their special biryani&rdquo; or &ldquo;Pick up borrowed lens&rdquo;.
              </span>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-white/5 backdrop-blur-md p-3 rounded-2xl border border-white/10">
            <div className="p-2 bg-teal-500/20 text-teal-300 rounded-xl shrink-0 mt-0.5 border border-teal-500/30">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white block">Works Everywhere</span>
              <span className="text-white/60 text-[11px]">
                Preloaded with Hyderabad spots (Secunderabad, Jubilee Hills) & ready worldwide.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Get Started Button */}
      <div className="pb-6 space-y-3 relative z-10">
        <button
          id="btn-welcome-start"
          onClick={onGetStarted}
          className="w-full py-4 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-sm rounded-2xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2 group"
        >
          <span>Get Started — Start Remembering</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
        </button>

        <div className="flex items-center justify-center space-x-4 text-[11px] text-white/50">
          <span className="flex items-center">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mr-1" /> No Ads
          </span>
          <span className="flex items-center">
            <Shield className="w-3.5 h-3.5 text-emerald-400 mr-1" /> Private & Secure
          </span>
        </div>
      </div>
    </div>
  );
};
