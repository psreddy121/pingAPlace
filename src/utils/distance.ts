import { Category } from '../types';

/**
 * Calculates the great-circle distance between two points in kilometers
 * using the Haversine formula.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Formats distance cleanly (e.g. "450 m" or "1.8 km")
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Formats reminder distance (e.g., "500 m", "1 km", "2 km", "5 km")
 */
export function formatReminderRadius(meters: number): string {
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${meters / 1000} km`;
}

/**
 * Get category styling color & badge meta
 */
export function getCategoryMeta(category: Category) {
  switch (category) {
    case 'Restaurant':
      return {
        bg: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
        badgeBg: 'bg-amber-500/20 text-amber-300',
        dotColor: 'bg-amber-400',
        iconName: 'Utensils',
      };
    case 'Temple':
      return {
        bg: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
        badgeBg: 'bg-orange-500/20 text-orange-300',
        dotColor: 'bg-orange-400',
        iconName: 'Landmark',
      };
    case 'Friend/Family':
      return {
        bg: 'bg-rose-500/20 text-rose-300 border border-rose-500/30',
        badgeBg: 'bg-rose-500/20 text-rose-300',
        dotColor: 'bg-rose-400',
        iconName: 'Users',
      };
    case 'Shopping':
      return {
        bg: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
        badgeBg: 'bg-purple-500/20 text-purple-300',
        dotColor: 'bg-purple-400',
        iconName: 'ShoppingBag',
      };
    case 'Café':
      return {
        bg: 'bg-amber-600/20 text-amber-200 border border-amber-500/30',
        badgeBg: 'bg-amber-600/20 text-amber-200',
        dotColor: 'bg-amber-400',
        iconName: 'Coffee',
      };
    case 'Doctor/Hospital':
      return {
        bg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
        badgeBg: 'bg-emerald-500/20 text-emerald-300',
        dotColor: 'bg-emerald-400',
        iconName: 'Stethoscope',
      };
    case 'Office/Business':
      return {
        bg: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
        badgeBg: 'bg-blue-500/20 text-blue-300',
        dotColor: 'bg-blue-400',
        iconName: 'Briefcase',
      };
    case 'Entertainment':
      return {
        bg: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
        badgeBg: 'bg-indigo-500/20 text-indigo-300',
        dotColor: 'bg-indigo-400',
        iconName: 'Film',
      };
    case 'Tourist Place':
      return {
        bg: 'bg-teal-500/20 text-teal-300 border border-teal-500/30',
        badgeBg: 'bg-teal-500/20 text-teal-300',
        dotColor: 'bg-teal-400',
        iconName: 'Compass',
      };
    case 'Other':
    default:
      return {
        bg: 'bg-white/10 text-slate-200 border border-white/15',
        badgeBg: 'bg-white/10 text-slate-200',
        dotColor: 'bg-slate-300',
        iconName: 'MapPin',
      };
  }
}
