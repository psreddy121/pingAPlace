import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query 
} from 'firebase/firestore';
import { Place } from '../types';

const firebaseConfig = {
  projectId: "integral-coder-0t8c4",
  appId: "1:123308122415:web:3df0f0ca477c42041201da",
  apiKey: "AIzaSyCk61Tgp7HC8PLfUEVRylb25cOFE9lRZvg",
  authDomain: "integral-coder-0t8c4.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-pingaplace-a288c490-8665-4207-b2d1-39c21467a06f",
  storageBucket: "integral-coder-0t8c4.firebasestorage.app",
  messagingSenderId: "123308122415",
  measurementId: "",
  oAuthClientId: "123308122415-47cv8l38qldlqef2pk84qhidcu59bdq4.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<User | null> {
  console.log('[Auth] signInWithGoogle called');
  try {
    console.log('[Auth] signInWithPopup executing...');
    const result = await signInWithPopup(auth, googleProvider);
    console.log('[Auth] Login success for user:', result.user.email);
    return result.user;
  } catch (error: any) {
    console.error('[Auth] Login failure:', error);
    throw error;
  }
}

export async function logoutUser(): Promise<void> {
  console.log('[Auth] logoutUser called');
  try {
    await firebaseSignOut(auth);
    console.log('[Auth] Logout success');
  } catch (error) {
    console.error('[Auth] Logout failure:', error);
    throw error;
  }
}

export { onAuthStateChanged };
export type { User };

// Firestore operations for saved places
export function subscribeToUserPlaces(
  userId: string,
  onUpdate: (places: Place[]) => void,
  onError?: (err: Error) => void
) {
  const placesRef = collection(db, 'users', userId, 'places');
  const q = query(placesRef);

  return onSnapshot(
    q,
    (snapshot) => {
      const places: Place[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: data.name || '',
          category: data.category || 'Other',
          reason: data.reason || '',
          latitude: Number(data.latitude) || 0,
          longitude: Number(data.longitude) || 0,
          locationName: data.locationName || '',
          personToMeet: data.personToMeet || undefined,
          notes: data.notes || undefined,
          reminderDistanceMeters: Number(data.reminderDistanceMeters) || 500,
          isVisited: Boolean(data.isVisited ?? data.visited),
          createdAt: data.createdAt || new Date().toISOString(),
          lastPingedAt: data.lastPingedAt || undefined,
          priority: data.priority || undefined,
        } as Place;
      });
      onUpdate(places);
    },
    (error) => {
      console.error('Error listening to user places:', error);
      if (onError) onError(error);
    }
  );
}

export async function saveUserPlaceToFirestore(userId: string, place: Place): Promise<void> {
  if (!userId || userId.trim() === '') {
    console.warn('[Firestore] Prevented write for unauthenticated user.');
    return;
  }
  const placeRef = doc(db, 'users', userId, 'places', place.id);
  // Sanitize undefined fields for Firestore
  const cleanData: Record<string, any> = {
    id: place.id,
    name: place.name,
    category: place.category,
    reason: place.reason,
    latitude: place.latitude,
    longitude: place.longitude,
    locationName: place.locationName || '',
    reminderDistanceMeters: place.reminderDistanceMeters,
    isVisited: place.isVisited,
    createdAt: place.createdAt,
  };

  if (place.personToMeet !== undefined) cleanData.personToMeet = place.personToMeet;
  if (place.notes !== undefined) cleanData.notes = place.notes;
  if (place.lastPingedAt !== undefined) cleanData.lastPingedAt = place.lastPingedAt;
  if (place.priority !== undefined) cleanData.priority = place.priority;

  await setDoc(placeRef, cleanData, { merge: true });
}

export async function deleteUserPlaceFromFirestore(userId: string, placeId: string): Promise<void> {
  if (!userId || userId.trim() === '') {
    console.warn('[Firestore] Prevented delete for unauthenticated user.');
    return;
  }
  const placeRef = doc(db, 'users', userId, 'places', placeId);
  await deleteDoc(placeRef);
}

export async function syncAllPlacesToFirestore(userId: string, places: Place[]): Promise<void> {
  if (!userId || userId.trim() === '') {
    console.warn('[Firestore] Prevented sync for unauthenticated user.');
    return;
  }
  for (const place of places) {
    await saveUserPlaceToFirestore(userId, place);
  }
}
