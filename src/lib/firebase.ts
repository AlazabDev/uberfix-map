import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, getFirestore, collection, getDocs, doc, setDoc, addDoc, query, orderBy, onSnapshot } from 'firebase/firestore';

// Default config as fallback
const DEFAULT_CONFIG = {
  projectId: "braided-verve-477617-i9",
  appId: "1:1036618863755:web:263cac7bb8ce629791b08e",
  apiKey: "AIzaSyCWP-0wEQVcNkYwVorNGgI8UbfrIUTVwGk",
  authDomain: "braided-verve-477617-i9.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-uberfixmapsservi-7defac0f-a1f2-4c03-b8f8-3ef0849974ab",
  storageBucket: "braided-verve-477617-i9.firebasestorage.app",
  messagingSenderId: "1036618863755"
};

let app;
let db: any;

try {
  // Try to check if we can fetch config or use default
  app = getApps().length > 0 ? getApp() : initializeApp(DEFAULT_CONFIG);
  // Initialize firestore with specific database ID if provided
  db = initializeFirestore(app, {}, DEFAULT_CONFIG.firestoreDatabaseId || '(default)');
} catch (error) {
  console.error("Error initializing Firebase:", error);
}

export { db };

// Interface definition for Booking
export interface Booking {
  id?: string;
  techId: string;
  techName: string;
  techTitle: string;
  techAvatar: string;
  category: string;
  customerLat: number;
  customerLng: number;
  status: 'requesting' | 'accepted' | 'en_route' | 'arrived' | 'completed' | 'cancelled';
  eta: number;
  message: string;
  createdAt: number;
  phone: string;
}

// Interface for Technician
export interface DbTechnician {
  id: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  category: string;
  rating: number;
  reviewsCount: number;
  statusAr: string;
  statusEn: string;
  statusType: 'available' | 'busy' | 'soon';
  phone: string;
  lat: number;
  lng: number;
  avatarUrl: string;
  isStore?: boolean;
}

// Get all bookings from Firestore (realtime or snapshot)
export async function getBookingsFromDb(): Promise<Booking[]> {
  if (!db) return [];
  try {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const bookings: Booking[] = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() } as Booking);
    });
    return bookings;
  } catch (error) {
    console.error("Error getting bookings:", error);
    return [];
  }
}

// Add a new booking to Firestore
export async function createBookingInDb(booking: Booking): Promise<string> {
  if (!db) return '';
  try {
    const docRef = await addDoc(collection(db, 'bookings'), booking);
    return docRef.id;
  } catch (error) {
    console.error("Error creating booking:", error);
    return '';
  }
}

// Update a booking's status in Firestore
export async function updateBookingStatusInDb(bookingId: string, status: string, additionalData: Partial<Booking> = {}): Promise<void> {
  if (!db || !bookingId) return;
  try {
    const docRef = doc(db, 'bookings', bookingId);
    await setDoc(docRef, { status, ...additionalData }, { merge: true });
  } catch (error) {
    console.error("Error updating booking status:", error);
  }
}

// Get all technicians from Firestore
export async function getTechniciansFromDb(): Promise<DbTechnician[]> {
  if (!db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, 'technicians'));
    const techs: DbTechnician[] = [];
    querySnapshot.forEach((doc) => {
      techs.push({ id: doc.id, ...doc.data() } as DbTechnician);
    });
    return techs;
  } catch (error) {
    console.error("Error getting technicians from DB:", error);
    return [];
  }
}

// Seed initial technicians to Firestore if table is empty
export async function seedTechniciansIfEmpty(initialTechs: DbTechnician[]): Promise<void> {
  if (!db) return;
  try {
    const techs = await getTechniciansFromDb();
    if (techs.length === 0) {
      console.log("Seeding initial technicians into Firestore...");
      for (const tech of initialTechs) {
        await setDoc(doc(db, 'technicians', tech.id), tech);
      }
    }
  } catch (error) {
    console.error("Error seeding technicians:", error);
  }
}
