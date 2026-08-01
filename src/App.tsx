import React, { useState, useEffect } from 'react';
import { Place, UserLocation, AppSettings, TabType } from './types';
import {
  INITIAL_MOCK_PLACES,
  DEFAULT_HYDERABAD_LOCATION,
} from './data/mockPlaces';
import { Navbar } from './components/Navbar';
import { HomeScreen } from './screens/HomeScreen';
import { PingNowScreen } from './screens/PingNowScreen';
import { NearbyScreen } from './screens/NearbyScreen';
import { MyPlacesScreen } from './screens/MyPlacesScreen';
import { AddPlaceScreen } from './screens/AddPlaceScreen';
import { PlaceDetailsScreen } from './screens/PlaceDetailsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { EditPlaceModal } from './components/EditPlaceModal';
import { QuickAiAddModal } from './components/QuickAiAddModal';
import { calculateDistanceKm } from './utils/distance';
import {
  requestNotificationPermission,
  checkAndTriggerLocationReminders,
} from './utils/backgroundLocation';
import {
  auth,
  onAuthStateChanged,
  signInWithGoogle,
  logoutUser,
  subscribeToUserPlaces,
  saveUserPlaceToFirestore,
  deleteUserPlaceFromFirestore,
  syncAllPlacesToFirestore,
  User,
} from './lib/firebase';

const STORAGE_KEYS = {
  PLACES: 'pingAplace_places_v1',
  LOCATION: 'pingAplace_user_location_v1',
  SETTINGS: 'pingAplace_app_settings_v1',
};

export default function App() {
  // Firebase Auth State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // 1. Storage-backed Places (Offline Cache + Firestore)
  const [places, setPlaces] = useState<Place[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLACES);
      if (saved) return JSON.parse(saved);
    } catch (_e) {
      // Fallback
    }
    return INITIAL_MOCK_PLACES;
  });

  // 2. Storage-backed User Location (defaulting to Begumpet, Hyderabad)
  const [userLocation, setUserLocation] = useState<UserLocation>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOCATION);
      if (saved) return JSON.parse(saved);
    } catch (_e) {
      // Fallback
    }
    return DEFAULT_HYDERABAD_LOCATION;
  });

  // 3. Storage-backed App Settings
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) return JSON.parse(saved);
    } catch (_e) {
      // Fallback
    }
    return {
      defaultReminderRadius: 1000,
      enableNotifications: true,
      enableSound: true,
      enableVibration: true,
      userCity: 'Hyderabad',
      hasOnboarded: true,
      userName: 'Prashanth Reddy',
      userEmail: 'psreddy121@gmail.com',
    };
  });

  // Navigation & View States
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    return settings.hasOnboarded ? 'home' : 'welcome';
  });

  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);
  const [isQuickAiOpen, setIsQuickAiOpen] = useState<boolean>(false);
  const [presetAddData, setPresetAddData] = useState<
    Partial<Omit<Place, 'id' | 'createdAt' | 'isVisited'>> | undefined
  >(undefined);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setAuthUser(currentUser);
      if (currentUser) {
        setSettings((prev) => ({
          ...prev,
          userName: currentUser.displayName || prev.userName,
          userEmail: currentUser.email || prev.userEmail,
        }));
      }
    });
    return () => unsubscribeAuth();
  }, []);

  // Listen to Firestore real-time places when logged in
  useEffect(() => {
    if (!authUser) return;

    const unsubscribePlaces = subscribeToUserPlaces(
      authUser.uid,
      (remotePlaces) => {
        // If user logged in and remote has places, use remote places
        if (remotePlaces && remotePlaces.length > 0) {
          setPlaces(remotePlaces);
          try {
            localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(remotePlaces));
          } catch (_e) {
            // LocalStorage fallback
          }
        } else {
          // If remote places is empty, upload initial local places to Firestore
          if (places.length > 0) {
            syncAllPlacesToFirestore(authUser.uid, places).catch((err) =>
              console.error('Failed initial sync to Firestore:', err)
            );
          }
        }
      },
      (err) => {
        console.error('Firestore subscription error:', err);
      }
    );

    return () => unsubscribePlaces();
  }, [authUser]);

  // Sync to LocalStorage as offline cache
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(places));
  }, [places]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(userLocation));
  }, [userLocation]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Handle Google Login
  const handleLogin = async () => {
    console.log('[Auth] handleLogin triggered from UI button click');
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      console.log('[Auth] Calling signInWithGoogle()...');
      const user = await signInWithGoogle();
      if (user) {
        console.log('[Auth] User successfully authenticated:', user.displayName, user.email);
        if (places.length > 0) {
          // Sync local offline places to Firestore on first sign in
          await syncAllPlacesToFirestore(user.uid, places);
        }
      }
    } catch (error: any) {
      console.error('[Auth] Google login error:', error);
      if (error?.code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing authentication.');
      } else if (error?.code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups for this site.');
      } else {
        setAuthError(error?.message || 'Failed to sign in with Google. Please try again.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await logoutUser();
      setAuthUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Request notification permission if enabled in settings
  useEffect(() => {
    if (settings.enableNotifications && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        requestNotificationPermission();
      }
    }
  }, [settings.enableNotifications]);

  // Real browser Geolocation watcher + periodic PWA location checks
  useEffect(() => {
    if (!('geolocation' in navigator) || !settings.hasOnboarded) return;

    const handleNewPosition = (pos: GeolocationPosition) => {
      const newLat = Number(pos.coords.latitude.toFixed(5));
      const newLng = Number(pos.coords.longitude.toFixed(5));

      setUserLocation({
        latitude: newLat,
        longitude: newLng,
        addressName: 'Current Location (GPS)',
        city: 'Hyderabad',
        isSimulated: false,
      });
    };

    // 1. Initial position query
    navigator.geolocation.getCurrentPosition(
      handleNewPosition,
      (err) => console.log('Geolocation current position notice:', err.message),
      { enableHighAccuracy: true, timeout: 10000 }
    );

    // 2. Continuous watchPosition for real movement tracking
    const watchId = navigator.geolocation.watchPosition(
      handleNewPosition,
      (err) => console.log('Geolocation watch position notice:', err.message),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
    );

    // 3. Periodic PWA check interval (runs every 15s to re-verify location and pings)
    const pwaInterval = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        handleNewPosition,
        () => {},
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }, 15000);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(pwaInterval);
    };
  }, [settings.hasOnboarded]);

  // Evaluate proximity reminders whenever location, places or settings update
  useEffect(() => {
    if (!settings.hasOnboarded || !userLocation) return;
    checkAndTriggerLocationReminders(userLocation, places, settings, (place, distKm) => {
      console.log(`[Location Reminder] Triggered ping for "${place.name}" at distance ${distKm.toFixed(2)}km`);
    });
  }, [userLocation, places, settings]);

  // Handler Actions
  const handleSavePlace = (
    placeData: Omit<Place, 'id' | 'createdAt' | 'isVisited'>
  ) => {
    const newPlace: Place = {
      ...placeData,
      id: `place-${Date.now()}`,
      isVisited: false,
      createdAt: new Date().toISOString(),
    };

    setPlaces((prev) => [newPlace, ...prev]);
    setActiveTab('home');
    setPresetAddData(undefined);

    if (authUser) {
      saveUserPlaceToFirestore(authUser.uid, newPlace).catch((err) =>
        console.error('Failed to save to Firestore:', err)
      );
    }
  };

  const handleUpdatePlace = (updatedPlace: Place) => {
    setPlaces((prev) =>
      prev.map((p) => (p.id === updatedPlace.id ? updatedPlace : p))
    );
    if (selectedPlace?.id === updatedPlace.id) {
      setSelectedPlace(updatedPlace);
    }

    if (authUser) {
      saveUserPlaceToFirestore(authUser.uid, updatedPlace).catch((err) =>
        console.error('Failed to update in Firestore:', err)
      );
    }
  };

  const handleDeletePlace = (placeId: string) => {
    setPlaces((prev) => prev.filter((p) => p.id !== placeId));
    if (selectedPlace?.id === placeId) {
      setSelectedPlace(null);
      setActiveTab('home');
    }

    if (authUser) {
      deleteUserPlaceFromFirestore(authUser.uid, placeId).catch((err) =>
        console.error('Failed to delete from Firestore:', err)
      );
    }
  };

  const handleToggleVisited = (placeId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updatedPlaceObj: Place | null = null;
    setPlaces((prev) =>
      prev.map((p) => {
        if (p.id === placeId) {
          const updated = { ...p, isVisited: !p.isVisited };
          updatedPlaceObj = updated;
          return updated;
        }
        return p;
      })
    );
    if (selectedPlace?.id === placeId) {
      setSelectedPlace((prev) =>
        prev ? { ...prev, isVisited: !prev.isVisited } : null
      );
    }

    if (authUser && updatedPlaceObj) {
      saveUserPlaceToFirestore(authUser.uid, updatedPlaceObj).catch((err) =>
        console.error('Failed to update visited in Firestore:', err)
      );
    }
  };

  const handleSimulatePing = (place: Place, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // Simulate user moving right beside the place to trigger immediate proximity ping
    setUserLocation({
      latitude: place.latitude,
      longitude: place.longitude,
      addressName: `Near ${place.name}, ${place.locationName}`,
      city: 'Hyderabad',
      isSimulated: true,
    });
    alert(`⚡ PING ALERT TEST!\nYou moved near ${place.name}: "${place.reason}"`);
  };

  const handleResetMockData = () => {
    setPlaces(INITIAL_MOCK_PLACES);
    setUserLocation(DEFAULT_HYDERABAD_LOCATION);
    alert('Reset to original sample Hyderabad place memories!');
  };

  // 1. PING NOW Count (distance <= place.reminderDistanceMeters)
  const pingNowCount = places.filter((p) => {
    if (p.isVisited) return false;
    const distKm = calculateDistanceKm(
      userLocation.latitude,
      userLocation.longitude,
      p.latitude,
      p.longitude
    );
    return distKm * 1000 <= p.reminderDistanceMeters;
  }).length;

  // 2. NEARBY Count (geographically close within 5 km browsing radius)
  const nearbyPlacesCount = places.filter((p) => {
    if (p.isVisited) return false;
    const distKm = calculateDistanceKm(
      userLocation.latitude,
      userLocation.longitude,
      p.latitude,
      p.longitude
    );
    return distKm <= 5.0;
  }).length;

  return (
    <div className="min-h-screen bg-[#0c111d] text-white font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Background Mesh Ambient Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/15 blur-[130px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/15 blur-[150px] rounded-full pointer-events-none z-0" />

      {/* Active Screen Renderer */}
      <main className="min-h-screen pb-20 relative z-10">
        {activeTab === 'welcome' && (
          <WelcomeScreen
            onGetStarted={() => {
              setSettings((prev) => ({ ...prev, hasOnboarded: true }));
              setActiveTab('home');
            }}
          />
        )}

        {activeTab === 'home' && (
          <HomeScreen
            places={places}
            userLocation={userLocation}
            setUserLocation={setUserLocation}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              setActiveTab('place-details');
            }}
            onOpenAddPlace={() => {
              setPresetAddData(undefined);
              setActiveTab('add-place');
            }}
            onOpenQuickAi={() => setIsQuickAiOpen(true)}
            onToggleVisited={handleToggleVisited}
            onEditPlace={(place, e) => {
              e.stopPropagation();
              setEditingPlace(place);
            }}
            onSimulatePing={handleSimulatePing}
            setActiveTab={setActiveTab}
            authUser={authUser}
            onLogin={handleLogin}
            onLogout={handleLogout}
            isLoggingIn={isLoggingIn}
            authError={authError}
            onClearAuthError={() => setAuthError(null)}
          />
        )}

        {activeTab === 'ping-now' && (
          <PingNowScreen
            places={places}
            userLocation={userLocation}
            setUserLocation={setUserLocation}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              setActiveTab('place-details');
            }}
            onToggleVisited={handleToggleVisited}
            onSimulatePing={handleSimulatePing}
            onOpenAddPlace={() => {
              setPresetAddData(undefined);
              setActiveTab('add-place');
            }}
          />
        )}

        {activeTab === 'nearby' && (
          <NearbyScreen
            places={places}
            userLocation={userLocation}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              setActiveTab('place-details');
            }}
            onToggleVisited={handleToggleVisited}
            onEditPlace={(place, e) => {
              e.stopPropagation();
              setEditingPlace(place);
            }}
            onSimulatePing={handleSimulatePing}
            onOpenAddPlace={() => {
              setPresetAddData(undefined);
              setActiveTab('add-place');
            }}
          />
        )}

        {activeTab === 'my-places' && (
          <MyPlacesScreen
            places={places}
            userLocation={userLocation}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              setActiveTab('place-details');
            }}
            onToggleVisited={handleToggleVisited}
            onEditPlace={(place, e) => {
              e.stopPropagation();
              setEditingPlace(place);
            }}
            onSimulatePing={handleSimulatePing}
            onOpenAddPlace={() => {
              setPresetAddData(undefined);
              setActiveTab('add-place');
            }}
          />
        )}

        {activeTab === 'add-place' && (
          <AddPlaceScreen
            userLocation={userLocation}
            onSavePlace={handleSavePlace}
            onCancel={() => setActiveTab('home')}
            initialPresetData={presetAddData}
          />
        )}

        {activeTab === 'place-details' && selectedPlace && (
          <PlaceDetailsScreen
            place={selectedPlace}
            userLocation={userLocation}
            onBack={() => setActiveTab('home')}
            onToggleVisited={(id) => handleToggleVisited(id)}
            onEdit={(place) => setEditingPlace(place)}
            onDelete={handleDeletePlace}
            onSimulatePing={(place) => handleSimulatePing(place)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen
            settings={settings}
            onUpdateSettings={setSettings}
            userLocation={userLocation}
            onResetMockData={handleResetMockData}
            authUser={authUser}
            onLogin={handleLogin}
            onLogout={handleLogout}
            isLoggingIn={isLoggingIn}
          />
        )}
      </main>

      {/* Persistent Bottom Navbar (visible unless on Welcome or Add Place or Details screen) */}
      {activeTab !== 'welcome' && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setSelectedPlace(null);
            setActiveTab(tab);
          }}
          onOpenAddPlace={() => {
            setPresetAddData(undefined);
            setActiveTab('add-place');
          }}
          pingNowCount={pingNowCount}
          nearbyCount={nearbyPlacesCount}
          totalCount={places.length}
        />
      )}

      {/* Edit Place Modal */}
      <EditPlaceModal
        isOpen={Boolean(editingPlace)}
        place={editingPlace}
        onClose={() => setEditingPlace(null)}
        onSave={handleUpdatePlace}
        onDelete={handleDeletePlace}
      />

      {/* Quick AI Add Modal */}
      <QuickAiAddModal
        isOpen={isQuickAiOpen}
        onClose={() => setIsQuickAiOpen(false)}
        onPlaceExtracted={(extracted) => {
          setPresetAddData({
            name: extracted.name,
            locationName: extracted.locationName,
            category: extracted.category,
            reason: extracted.reason,
            personToMeet: extracted.personToMeet,
            notes: extracted.notes,
            reminderDistanceMeters: extracted.reminderDistanceMeters,
            latitude: extracted.latitude || userLocation.latitude,
            longitude: extracted.longitude || userLocation.longitude,
          });
          setActiveTab('add-place');
        }}
      />
    </div>
  );
}
