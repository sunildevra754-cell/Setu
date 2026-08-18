/**
 * ==============================================================================
 * SETU Firebase / Cloud Firestore Persistence Service
 * ==============================================================================
 * NOTE: To connect your real Firebase project:
 * 1. Go to https://console.firebase.google.com
 * 2. Create a project -> Add Web App.
 * 3. Copy the firebaseConfig keys and paste them into your `.env` file:
 *      VITE_FIREBASE_API_KEY=AIzaSy...
 *      VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
 *      VITE_FIREBASE_PROJECT_ID=your-project-id
 *      VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
 *      VITE_FIREBASE_MESSAGING_SENDER_ID=123456789...
 *      VITE_FIREBASE_APP_ID=1:123456789:web:...
 * 4. In Firebase Console -> Build -> Firestore Database -> Create database (in test mode).
 * ==============================================================================
 */

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "firebase/auth";

// Read config from Vite environment variables (or placeholders)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSy_YOUR_PLACEHOLDER_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "setu-app-demo.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "setu-app-demo",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "setu-app-demo.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789012:web:abcdef123456789"
};

/**
 * Checks whether the user has replaced placeholder credentials with a real Firebase project.
 */
export function isFirebaseConfigured() {
  const key = import.meta.env.VITE_FIREBASE_API_KEY;
  const proj = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  return Boolean(
    key &&
    key !== "your_api_key_here" &&
    key !== "AIzaSy_YOUR_PLACEHOLDER_API_KEY" &&
    proj &&
    proj !== "your_project_id_here" &&
    proj !== "setu-app-demo"
  );
}

// Initialize Firebase safely
let app = null;
let db = null;
let auth = null;
let googleProvider = null;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} catch (error) {
  console.warn("SETU Firebase: Initialization failed (using offline/demo mode):", error.message);
}

/**
 * Signs in with Google using Firebase Authentication Popup
 */
export async function signInWithGooglePopup() {
  if (!auth || !googleProvider) {
    throw new Error("Firebase Auth is not initialized. Check your Firebase credentials in .env.");
  }
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    return {
      uid: user.uid,
      displayName: user.displayName || 'Authorized Officer',
      email: user.email || '',
      photoURL: user.photoURL || null
    };
  } catch (error) {
    console.error("Firebase Google Sign-In error:", error);
    throw error;
  }
}

/**
 * Signs out from Firebase Auth
 */
export async function logOutAuth() {
  if (auth) {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.warn("SignOut error:", e);
    }
  }
}

export { app, db, auth, googleProvider };

// Collections
export const COLLECTIONS = {
  INCIDENTS: "incidents",
  RUMORS: "rumors",
  VOICE_REPORTS: "voiceReports"
};

// Initial Seed Dataset for demo
export const INITIAL_SEED_INCIDENTS = [
  {
    title: "GPS Jamming Alert on Pathankot-Srinagar NH44",
    location: "Pathankot Highway Sector",
    time: "4 mins ago",
    severity: "critical",
    description: "Multiple logistics convoys reporting loss of signal. Inter-agency coordination required for signal restoration and jamming detection.",
    category: "Cyber-Security",
    createdAt: new Date().toISOString()
  },
  {
    title: "Viral Deepfake Audio of J&K Chief Secretary circulating on WhatsApp",
    location: "Srinagar Command",
    time: "12 mins ago",
    severity: "high",
    description: "Synthesized audio claiming curfew imposition is spreading panic. Direct denial press bulletin drafted in Legal module.",
    category: "Cognitive Warfare",
    createdAt: new Date(Date.now() - 12 * 60000).toISOString()
  },
  {
    title: "SITREP: Unidentified Drone Activity near Akhnoor Border",
    location: "Akhnoor Sector",
    time: "24 mins ago",
    severity: "critical",
    description: "BGS Radar picked up low-altitude intrusion. Anti-drone defense activated. Police patrolling alerts issued.",
    category: "Border Security",
    createdAt: new Date(Date.now() - 24 * 60000).toISOString()
  },
  {
    title: "Social Media Flashpoint: Rumored Border Skirmish in Tawang",
    location: "Tawang Sector",
    time: "1 hour ago",
    severity: "medium",
    description: "Telegram channels sharing 2022 footage claiming it as new clashes. PIB FactCheck and local cyber cell notified.",
    category: "Information Warfare",
    createdAt: new Date(Date.now() - 60 * 60000).toISOString()
  },
  {
    title: "Logistics Coordination: Joint Medical Mobilization",
    location: "Leh Civil Airbase",
    time: "2 hours ago",
    severity: "low",
    description: "Successful joint mobilization of 20 high-altitude trauma kits from Civil Hospital to Army Base Camp.",
    category: "Logistics",
    createdAt: new Date(Date.now() - 120 * 60000).toISOString()
  }
];

export const INITIAL_SEED_RUMORS = [
  {
    snippet: "Breaking: Curfew in Jammu from tonight 8 PM. All mobile internet lines to be snapped. Forward immediately to groups!",
    platform: "WhatsApp",
    confidence: "False", 
    timestamp: "10:15 AM Today",
    bulletinEnglish: "CLARIFICATION: Rumors circulating regarding curfew imposition and internet snapping in Jammu are entirely false. No curfew is being imposed. Citizens are requested not to forward unverified reports.",
    bulletinHindi: "स्पष्टीकरण: जम्मू में कर्फ्यू लगाने और इंटरनेट बंद करने की अफवाहें पूरी तरह से निराधार हैं। कोई कर्फ्यू नहीं लगाया जा रहा है। नागरिकों से अनुरोध है कि वे असत्यापित खबरों को आगे न बढ़ाएं।",
    detectedDay: "Today",
    createdAt: new Date().toISOString()
  },
  {
    snippet: "Unidentified military movements on Uri border. Border villages asked to evacuate. High alert declared.",
    platform: "Telegram",
    confidence: "Unverified", 
    timestamp: "09:42 AM Today",
    bulletinEnglish: "FACT CHECK: Visuals shared on Telegram claim emergency evacuation in Uri sectors. Joint Command confirms these are routine rotational border patrols. No evacuation orders are in place.",
    bulletinHindi: "तथ्य जांच: टेलीग्राम पर प्रसारित वीडियो उरी सेक्टर में आपातकालीन निकासी का दावा कर रहे हैं। संयुक्त कमान ने पुष्टि की है कि यह नियमित गश्त है। कोई निकासी आदेश लागू नहीं है।",
    detectedDay: "Today",
    createdAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    snippet: "Clashes reported between local communities at Delhi-Haryana border. Heavy police deployed, roads blocked.",
    platform: "X",
    confidence: "Verified", 
    timestamp: "08:12 PM Yesterday",
    bulletinEnglish: "ADVISORY: Scuffle at Delhi border was a localized traffic dispute, now fully resolved by local police. Requesting digital outlets to stop circulating incorrect communal narratives.",
    bulletinHindi: "सलाह: दिल्ली सीमा पर हुआ विवाद केवल एक स्थानीय यातायात विवाद था, जिसे स्थानीय पुलिस ने तुरंत सुलझा लिया। डिजिटल आउटलेट्स से सांप्रदायिक नैरेटिव फैलाने से बचने की अपील की जाती है।",
    detectedDay: "Yesterday",
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    snippet: "Railway recruitment exams in Patna cancelled indefinitely due to alleged question paper leak. Massive protests planned.",
    platform: "WhatsApp",
    confidence: "False", 
    timestamp: "02:30 PM 2 days ago",
    bulletinEnglish: "FACT CHECK: Indian Railways confirms the Patna recruitment exams will proceed on schedule. The leaked notice circulating online is forged. Legal actions are being taken against originators.",
    bulletinHindi: "तथ्य जांच: भारतीय रेलवे पुष्टि करता है कि पटना भर्ती परीक्षा निर्धारित कार्यक्रम के अनुसार ही होगी। ऑनलाइन घूम रहा पेपर लीक का नोटिस जाली है। अफवाह फैलाने वालों पर कानूनी कार्रवाई की जा रही है।",
    detectedDay: "2 days ago",
    createdAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    snippet: "Rumor: Fuel shortage crisis across North India petrol pumps due to refinery shutdown.",
    platform: "WhatsApp",
    confidence: "False",
    timestamp: "11:00 AM 3 days ago",
    bulletinEnglish: "CLARIFICATION: Fuel reserves are at 100% capacity with uninterrupted supply chains across all northern sectors.",
    bulletinHindi: "स्पष्टीकरण: सभी उत्तरी क्षेत्रों में ईंधन आपूर्ति सामान्य और निर्बाध है। कमी की खबरें असत्य हैं।",
    detectedDay: "3 days ago",
    createdAt: new Date(Date.now() - 259200000).toISOString()
  },
  {
    snippet: "Suspicious transmission intercept on civil frequencies near border outpost.",
    platform: "Telegram",
    confidence: "Unverified",
    timestamp: "06:20 PM 4 days ago",
    bulletinEnglish: "ADVISORY: Joint signals intelligence monitored and neutralized unauthorized civil radio chatter.",
    bulletinHindi: "सलाह: संयुक्त सिग्नल इंटेलीजेंस द्वारा अवैध रेडियो प्रसारण का विश्लेषण कर समाधान कर दिया गया है।",
    detectedDay: "4 days ago",
    createdAt: new Date(Date.now() - 345600000).toISOString()
  },
  {
    snippet: "Viral audio clip claiming major hospital triage beds diverted for VIPs in Chandigarh.",
    platform: "WhatsApp",
    confidence: "False",
    timestamp: "04:15 PM 5 days ago",
    bulletinEnglish: "FACT CHECK: Health ministry confirms normal civil bed allocation is operational across all civil hospitals.",
    bulletinHindi: "तथ्य जांच: स्वास्थ्य विभाग ने पुष्टि की है कि सभी नागरिक अस्पतालों में सामान्य सेवाएं सुचारू हैं।",
    detectedDay: "5 days ago",
    createdAt: new Date(Date.now() - 432000000).toISOString()
  }
];

// ==============================================================================
// Incidents CRUD Operations
// ==============================================================================

/**
 * Add a new incident report to Firestore.
 */
export async function addIncident(incidentData) {
  if (!db) throw new Error("Firestore not initialized.");
  const colRef = collection(db, COLLECTIONS.INCIDENTS);
  const docRef = await addDoc(colRef, {
    ...incidentData,
    createdAt: serverTimestamp()
  });
  return { id: docRef.id, ...incidentData };
}

/**
 * Fetch all incidents from Firestore.
 */
export async function getIncidents() {
  if (!db) return INITIAL_SEED_INCIDENTS.map((inc, i) => ({ id: `local-${i}`, ...inc }));
  try {
    const colRef = collection(db, COLLECTIONS.INCIDENTS);
    const snap = await getDocs(colRef);
    if (snap.empty) {
      return [];
    }
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.warn("Firestore getIncidents failed, falling back to seed data:", error.message);
    return INITIAL_SEED_INCIDENTS.map((inc, i) => ({ id: `local-${i}`, ...inc }));
  }
}

/**
 * Subscribe to real-time updates for incidents.
 * @param {Function} callback - Called with updated incidents array.
 * @returns {Function} unsubscribe function.
 */
export function subscribeToIncidents(callback) {
  if (!db) {
    callback(INITIAL_SEED_INCIDENTS.map((inc, i) => ({ id: `local-${i}`, ...inc })));
    return () => {};
  }

  try {
    const colRef = collection(db, COLLECTIONS.INCIDENTS);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        if (snapshot.empty) {
          callback([]);
        } else {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(list);
        }
      },
      (error) => {
        console.warn("Firestore subscribeToIncidents listener error:", error.message);
        callback(INITIAL_SEED_INCIDENTS.map((inc, i) => ({ id: `local-${i}`, ...inc })));
      }
    );
    return unsubscribe;
  } catch (error) {
    console.warn("Firestore subscription failed, using local mock data:", error.message);
    callback(INITIAL_SEED_INCIDENTS.map((inc, i) => ({ id: `local-${i}`, ...inc })));
    return () => {};
  }
}

// ==============================================================================
// Rumors CRUD Operations
// ==============================================================================

/**
 * Add a new rumor to Firestore.
 */
export async function addRumor(rumorData) {
  if (!db) throw new Error("Firestore not initialized.");
  const colRef = collection(db, COLLECTIONS.RUMORS);
  const docRef = await addDoc(colRef, {
    ...rumorData,
    createdAt: serverTimestamp()
  });
  return { id: docRef.id, ...rumorData };
}

/**
 * Fetch all rumors from Firestore.
 */
export async function getRumors() {
  if (!db) return INITIAL_SEED_RUMORS.map((r, i) => ({ id: `local-rumor-${i}`, ...r }));
  try {
    const colRef = collection(db, COLLECTIONS.RUMORS);
    const snap = await getDocs(colRef);
    if (snap.empty) {
      return [];
    }
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.warn("Firestore getRumors failed, falling back to seed data:", error.message);
    return INITIAL_SEED_RUMORS.map((r, i) => ({ id: `local-rumor-${i}`, ...r }));
  }
}

/**
 * Subscribe to real-time updates for rumors.
 * @param {Function} callback - Called with updated rumors array.
 * @returns {Function} unsubscribe function.
 */
export function subscribeToRumors(callback) {
  if (!db) {
    callback(INITIAL_SEED_RUMORS.map((r, i) => ({ id: `local-rumor-${i}`, ...r })));
    return () => {};
  }

  try {
    const colRef = collection(db, COLLECTIONS.RUMORS);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        if (snapshot.empty) {
          callback([]);
        } else {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(list);
        }
      },
      (error) => {
        console.warn("Firestore subscribeToRumors listener error:", error.message);
        callback(INITIAL_SEED_RUMORS.map((r, i) => ({ id: `local-rumor-${i}`, ...r })));
      }
    );
    return unsubscribe;
  } catch (error) {
    console.warn("Firestore subscription failed, using local mock rumors:", error.message);
    callback(INITIAL_SEED_RUMORS.map((r, i) => ({ id: `local-rumor-${i}`, ...r })));
    return () => {};
  }
}

/**
 * Update an existing rumor document (e.g. approved bulletin).
 */
export async function updateRumor(id, data) {
  if (!db) return;
  try {
    const docRef = doc(db, COLLECTIONS.RUMORS, id);
    await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
  } catch (error) {
    console.warn(`Firestore updateRumor (${id}) failed:`, error.message);
  }
}

// ==============================================================================
// Voice Reports CRUD Operations
// ==============================================================================

export async function addVoiceReport(reportData) {
  if (!db) throw new Error("Firestore not initialized.");
  const colRef = collection(db, COLLECTIONS.VOICE_REPORTS);
  const docRef = await addDoc(colRef, {
    ...reportData,
    createdAt: serverTimestamp()
  });
  return { id: docRef.id, ...reportData };
}

// ==============================================================================
// Demo Data Seeder
// ==============================================================================

/**
 * Seeds Firestore with sample incidents and rumors for testing/demo.
 */
export async function seedInitialData() {
  if (!db) {
    throw new Error("Firestore database is not configured. Check your .env credentials.");
  }

  try {
    const batch = writeBatch(db);

    // Seed incidents
    for (const incident of INITIAL_SEED_INCIDENTS) {
      const incRef = doc(collection(db, COLLECTIONS.INCIDENTS));
      batch.set(incRef, {
        ...incident,
        createdAt: serverTimestamp()
      });
    }

    // Seed rumors
    for (const rumor of INITIAL_SEED_RUMORS) {
      const rumRef = doc(collection(db, COLLECTIONS.RUMORS));
      batch.set(rumRef, {
        ...rumor,
        createdAt: serverTimestamp()
      });
    }

    await batch.commit();
    return { success: true, countIncidents: INITIAL_SEED_INCIDENTS.length, countRumors: INITIAL_SEED_RUMORS.length };
  } catch (error) {
    console.error("Firestore seeding error:", error);
    throw error;
  }
}
