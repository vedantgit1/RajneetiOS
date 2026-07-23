import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";

// Real Firebase Config for rajneeti-os project
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBt5ohZq4caqfxKLY1LEtA_jmPAAKya1ls",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "rajneeti-os.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "rajneeti-os",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "rajneeti-os.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1060676591530",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1060676591530:web:a75734e55697972eed55d3",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-2W0RE3G876",
};

// Configured with official rajneeti-os keys
export const isFirebaseConfigured = true;

// Initialize Firebase safely
const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth: Auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
