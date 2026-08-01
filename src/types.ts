export type Category =
  | 'Restaurant'
  | 'Temple'
  | 'Friend/Family'
  | 'Shopping'
  | 'Café'
  | 'Doctor/Hospital'
  | 'Office/Business'
  | 'Entertainment'
  | 'Tourist Place'
  | 'Other';

export interface Place {
  id: string;
  name: string;
  category: Category;
  locationName: string;
  latitude: number;
  longitude: number;
  reason: string;
  personToMeet?: string;
  notes?: string;
  reminderDistanceMeters: number; // 500, 1000, 2000, 5000
  isVisited: boolean;
  createdAt: string;
  lastPingedAt?: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  addressName: string;
  city: string;
  isSimulated?: boolean;
}

export interface AppSettings {
  defaultReminderRadius: number; // 500, 1000, 2000, 5000
  enableNotifications: boolean;
  enableSound: boolean;
  enableVibration: boolean;
  userCity: string;
  hasOnboarded: boolean;
  userName: string;
  userEmail: string;
}

export type TabType =
  | 'home'
  | 'ping-now'
  | 'nearby'
  | 'my-places'
  | 'settings'
  | 'welcome'
  | 'place-details'
  | 'add-place';
