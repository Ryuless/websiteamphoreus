import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyBXC7DeIm7aqgvoseep27DP3kfcZtcEVMs",
  authDomain: "amphoreusuniverse.firebaseapp.com",
  projectId: "amphoreusuniverse",
  storageBucket: "amphoreusuniverse.firebasestorage.app",
  messagingSenderId: "1030309696709",
  appId: "1:1030309696709:web:d0f33e36b1c699e94eccac",
  measurementId: "G-T7EL47LJ3Y"
};

// Singleton Firebase initialization
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
