import { Place, AppSettings, UserLocation } from '../types';
import { calculateDistanceKm, formatDistance } from './distance';

const NOTIF_STORAGE_KEY = 'pingAplace_notifications_sent_v1';
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export interface SentNotificationRecord {
  [placeId: string]: number; // timestamp in ms
}

/**
 * Gets the record of sent notifications from localStorage
 */
export function getSentNotificationHistory(): SentNotificationRecord {
  try {
    const saved = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.error('Error reading notification history:', err);
  }
  return {};
}

/**
 * Saves sent notification record
 */
export function saveSentNotificationHistory(record: SentNotificationRecord): void {
  try {
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(record));
  } catch (err) {
    console.error('Error saving notification history:', err);
  }
}

/**
 * Requests browser notification permission if supported
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.error('Error requesting notification permission:', err);
    return Notification.permission;
  }
}

/**
 * Plays a pleasant audio chime using Web Audio API
 */
export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';

    // Pleasant high dual-chime note
    osc1.frequency.setValueAtTime(880, ctx.currentTime); // A5
    osc2.frequency.setValueAtTime(1318.51, ctx.currentTime); // E6

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime);

    osc1.stop(ctx.currentTime + 0.8);
    osc2.stop(ctx.currentTime + 0.8);
  } catch (_e) {
    // Audio playback muted or blocked by browser policy
  }
}

/**
 * Triggers native haptic vibration if supported
 */
export function triggerVibration() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([200, 100, 200]);
    } catch (_e) {
      // Ignore vibration error
    }
  }
}

/**
 * Evaluates current location against all saved places and fires reminders when:
 * 1. User is within place.reminderDistanceMeters
 * 2. Notification for this place was NOT sent within the last 24 hours
 * 3. Notifications are enabled in settings
 */
export function checkAndTriggerLocationReminders(
  userLoc: UserLocation,
  places: Place[],
  settings: AppSettings,
  onReminderTriggered?: (place: Place, distanceKm: number) => void
): Place[] {
  if (!settings.enableNotifications) {
    return [];
  }

  const history = getSentNotificationHistory();
  const now = Date.now();
  const updatedHistory = { ...history };
  const triggeredPlaces: Place[] = [];

  for (const place of places) {
    // Calculate distance in km & meters
    const distKm = calculateDistanceKm(
      userLoc.latitude,
      userLoc.longitude,
      place.latitude,
      place.longitude
    );
    const distMeters = distKm * 1000;
    const radiusMeters = place.reminderDistanceMeters || settings.defaultReminderRadius || 1000;

    // Check if user is within reminder radius
    if (distMeters <= radiusMeters) {
      const lastSentMs = history[place.id] || 0;
      const msSinceLastNotif = now - lastSentMs;

      // Prevent duplicate notifications within 24 hours (86,400,000 ms)
      if (msSinceLastNotif >= TWENTY_FOUR_HOURS_MS) {
        triggeredPlaces.push(place);
        updatedHistory[place.id] = now;

        const distanceFormatted = formatDistance(distKm);

        // 1. Fire Web Notification if permission granted
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            const notifTitle = `📍 Nearby Ping: ${place.name}`;
            const notifBody = `Reason: ${place.reason}\nDistance: ${distanceFormatted} away`;
            new Notification(notifTitle, {
              body: notifBody,
              icon: '/favicon.ico',
              tag: `ping-${place.id}`,
            });
          } catch (e) {
            console.error('Failed to trigger web notification:', e);
          }
        }

        // 2. Play sound if enabled
        if (settings.enableSound) {
          playNotificationChime();
        }

        // 3. Vibrate if enabled
        if (settings.enableVibration) {
          triggerVibration();
        }

        // 4. Callback for in-app state updates
        if (onReminderTriggered) {
          onReminderTriggered(place, distKm);
        }
      }
    }
  }

  if (triggeredPlaces.length > 0) {
    saveSentNotificationHistory(updatedHistory);
  }

  return triggeredPlaces;
}
