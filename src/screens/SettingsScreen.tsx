import React, { useState } from 'react';
import {
  Bell,
  MapPin,
  Shield,
  User,
  Info,
  Volume2,
  Vibrate,
  Globe,
  RotateCcw,
  CheckCircle2,
  LogOut,
  LogIn,
  CloudCheck,
} from 'lucide-react';
import { AppSettings, UserLocation } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { requestNotificationPermission } from '../utils/backgroundLocation';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  userLocation: UserLocation;
  onResetMockData: () => void;
  authUser?: FirebaseUser | null;
  onLogin?: () => void;
  onLogout?: () => void;
  isLoggingIn?: boolean;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  userLocation,
  onResetMockData,
  authUser,
  onLogin,
  onLogout,
  isLoggingIn = false,
}) => {
  const [hasCopiedPrivacy, setHasCopiedPrivacy] = useState(false);

  const handleToggle = (key: keyof AppSettings) => {
    const newValue = !settings[key];
    if (key === 'enableNotifications' && newValue) {
      requestNotificationPermission();
    }
    onUpdateSettings({
      ...settings,
      [key]: newValue,
    });
  };

  const handleRadiusChange = (radius: number) => {
    onUpdateSettings({
      ...settings,
      defaultReminderRadius: radius,
    });
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto space-y-4 text-xs">
      {/* Title */}
      <div className="flex items-center space-x-2">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Bell className="w-5 h-5 fill-slate-950" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Settings</h1>
          <p className="text-[11px] text-white/50 font-medium">Preferences & Location Controls</p>
        </div>
      </div>

      {/* 1. NOTIFICATION SETTINGS */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-4 border border-white/10 shadow-2xl space-y-3 text-white">
        <div className="font-bold text-white text-xs flex items-center">
          <Bell className="w-4 h-4 text-emerald-400 mr-1.5" />
          Notification & Proximity Alerts
        </div>

        <div className="space-y-2.5 divide-y divide-white/10">
          {/* Enable Notifications */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <div className="font-semibold text-white">Proximity Pings</div>
              <div className="text-[11px] text-white/50">Alert when travelling near saved places</div>
            </div>
            <input
              type="checkbox"
              checked={settings.enableNotifications}
              onChange={() => handleToggle('enableNotifications')}
              className="w-5 h-5 text-emerald-400 rounded focus:ring-emerald-400 bg-white/10 border-white/20 cursor-pointer"
            />
          </div>

          {/* Sound */}
          <div className="flex items-center justify-between pt-2.5">
            <div className="flex items-center space-x-1.5">
              <Volume2 className="w-3.5 h-3.5 text-white/40" />
              <div>
                <div className="font-semibold text-white">Alert Sound</div>
                <div className="text-[11px] text-white/50">Play chime on ping</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.enableSound}
              onChange={() => handleToggle('enableSound')}
              className="w-5 h-5 text-emerald-400 rounded focus:ring-emerald-400 bg-white/10 border-white/20 cursor-pointer"
            />
          </div>

          {/* Vibration */}
          <div className="flex items-center justify-between pt-2.5">
            <div className="flex items-center space-x-1.5">
              <Vibrate className="w-3.5 h-3.5 text-white/40" />
              <div>
                <div className="font-semibold text-white">Vibration</div>
                <div className="text-[11px] text-white/50">Haptic feedback on alert</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.enableVibration}
              onChange={() => handleToggle('enableVibration')}
              className="w-5 h-5 text-emerald-400 rounded focus:ring-emerald-400 bg-white/10 border-white/20 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 2. DEFAULT REMINDER RADIUS */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-4 border border-white/10 shadow-2xl space-y-3 text-white">
        <div className="font-bold text-white text-xs flex items-center">
          <MapPin className="w-4 h-4 text-amber-400 mr-1.5" />
          Default Reminder Radius
        </div>

        <p className="text-[11px] text-white/50">
          Default distance trigger for newly saved places.
        </p>

        <div className="grid grid-cols-4 gap-2">
          {[500, 1000, 2000, 5000].map((radius) => (
            <button
              key={radius}
              onClick={() => handleRadiusChange(radius)}
              className={`py-2 rounded-xl font-bold border transition-all text-xs ${
                settings.defaultReminderRadius === radius
                  ? 'bg-emerald-400 text-slate-950 border-emerald-400 font-extrabold shadow-md shadow-emerald-500/20'
                  : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
              }`}
            >
              {radius < 1000 ? `${radius}m` : `${radius / 1000}km`}
            </button>
          ))}
        </div>
      </div>

      {/* 3. LOCATION PERMISSION STATUS */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-4 border border-white/10 shadow-2xl space-y-2 text-white">
        <div className="font-bold text-white text-xs flex items-center justify-between">
          <span className="flex items-center">
            <Globe className="w-4 h-4 text-emerald-400 mr-1.5" />
            Location Status
          </span>
          <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
            Active GPS / Simulated
          </span>
        </div>

        <div className="bg-white/5 p-3 rounded-2xl border border-white/10 text-white/80 space-y-1">
          <div className="font-semibold text-white">
            Current Anchor: {userLocation.addressName}
          </div>
          <div className="text-[11px] text-white/50 font-mono">
            Lat: {userLocation.latitude}, Lng: {userLocation.longitude}
          </div>
        </div>
      </div>

      {/* 4. ACCOUNT INFO & CLOUD FIRESTORE */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-4 border border-white/10 shadow-2xl space-y-3 text-white">
        <div className="font-bold text-white text-xs flex items-center justify-between">
          <span className="flex items-center">
            <User className="w-4 h-4 text-indigo-400 mr-1.5" />
            Account & Cloud Sync
          </span>
          {authUser ? (
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
              <CloudCheck className="w-3 h-3" /> Cloud Firestore Sync
            </span>
          ) : (
            <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded-full">
              Offline Cache Mode
            </span>
          )}
        </div>

        {authUser ? (
          <div className="space-y-3">
            <div className="flex items-center space-x-3 bg-white/5 p-3 rounded-2xl border border-white/10">
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || 'User'}
                  className="w-10 h-10 rounded-full object-cover border border-emerald-400/50"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                  {(authUser.displayName || authUser.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="truncate flex-1">
                <div className="font-bold text-white leading-tight">
                  {authUser.displayName || 'Google User'}
                </div>
                <div className="text-[11px] text-white/60 truncate">{authUser.email}</div>
                <div className="text-[10px] text-emerald-400 font-medium mt-0.5">
                  Saved places synced to Google Cloud
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold rounded-xl border border-rose-500/30 text-xs transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out of Google Account</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[11px] text-white/60">
              Sign in with your Google account to back up and access your saved place memories across all your devices seamlessly via Cloud Firestore.
            </p>

            <button
              type="button"
              onClick={() => {
                console.log('[UI] "Sign in with Google" button clicked in SettingsScreen');
                if (onLogin) {
                  onLogin();
                } else {
                  console.error('[UI] onLogin handler is undefined in SettingsScreen!');
                }
              }}
              disabled={isLoggingIn}
              className="w-full py-3 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-xl text-xs transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 5. PRIVACY & PHILOSOPHY */}
      <div className="bg-white/5 backdrop-blur-2xl text-white rounded-3xl p-4 space-y-3 shadow-2xl border border-white/10">
        <div className="font-bold text-emerald-300 text-xs flex items-center">
          <Shield className="w-4 h-4 text-emerald-400 mr-1.5" />
          Privacy & Philosophy
        </div>

        <p className="text-[11px] text-white/70 leading-relaxed">
          <strong>pingAplace</strong> is strictly a <em>personal place memory application</em>.
          We do not sell advertising, promote sponsored restaurants, or track user movements externally.
        </p>

        <button
          onClick={() => {
            setHasCopiedPrivacy(true);
            setTimeout(() => setHasCopiedPrivacy(false), 2000);
          }}
          className="text-[11px] font-bold text-emerald-300 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center"
        >
          {hasCopiedPrivacy ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mr-1" />
              Copied Privacy Guarantee
            </>
          ) : (
            'Copy Privacy Guarantee'
          )}
        </button>
      </div>

      {/* 6. RESET DATA & ABOUT */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-4 border border-white/10 shadow-2xl space-y-3 text-center text-white">
        <div className="font-bold text-white text-xs flex items-center justify-center">
          <Info className="w-4 h-4 text-white/50 mr-1.5" />
          About pingAplace v1.0
        </div>

        <p className="text-[11px] text-white/50">
          Designed for Hyderabad, Telangana & worldwide travel.
        </p>

        <button
          onClick={() => {
            if (confirm('Reset to original sample Hyderabad place memories?')) {
              onResetMockData();
            }
          }}
          className="flex items-center justify-center w-full py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold rounded-xl border border-rose-500/30 text-xs transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          Reset Sample Hyderabad Data
        </button>
      </div>
    </div>
  );
};
