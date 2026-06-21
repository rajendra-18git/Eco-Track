import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { api } from './api.js';

let app;
let authInstance = null;
let dbInstance = null;
let googleProviderInstance = null;
let isMockMode = true;

/**
 * Dynamically queries the backend for the public client-side Firebase credentials.
 * If credentials are missing, configures client execution in mock/offline mode.
 */
export async function initializeFirebaseClient() {
  try {
    const config = await api.getFirebaseConfig();
    
    // Validate config presence and that they are not default placeholder text
    if (config && config.apiKey && !config.apiKey.includes('YOUR_FIREBASE_API_KEY') && config.apiKey !== '') {
      app = initializeApp(config);
      authInstance = getAuth(app);
      dbInstance = getFirestore(app);
      googleProviderInstance = new GoogleAuthProvider();
      isMockMode = false;
      console.log("Firebase Client SDK successfully initialized.");
      return { auth: authInstance, db: dbInstance, googleProvider: googleProviderInstance, isMock: isMockMode };
    }
  } catch (error) {
    console.warn("Failed fetching Firebase config from server. Falling back to local preview mode:", error.message);
  }

  console.log("EcoTrack Client initialization running in LOCAL/MOCK Mode. Firestore data will persist in localStorage.");
  return { auth: null, db: null, googleProvider: null, isMock: true };
}
