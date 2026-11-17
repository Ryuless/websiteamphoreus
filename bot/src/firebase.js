import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { CONFIG } from "./config.js";

const app = !getApps().length ? initializeApp(CONFIG.firebaseConfig) : getApps()[0];
export const db = getFirestore(app);
export default app;
