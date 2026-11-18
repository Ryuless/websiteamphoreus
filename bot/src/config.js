import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

export const CONFIG = {
  token: process.env.DISCORD_TOKEN || "MTU2Mzg1NTc3MTU2Mzk5MTA1MA.G7G59y.OoBPYhYPg-MhawtEkM9uNkbY2R19wrdxa_X4is",
  clientId: process.env.CLIENT_ID || "1563855771563991050",
  publicKey: process.env.PUBLIC_KEY || "9c3aa89426d92e93957612f0fc57375aa6b6fcd450fd583841b2beaae451272e",
  prefix: process.env.PREFIX || "/",
  websiteUrl: (process.env.WEBSITE_URL || "https://websiteamphoreus.vercel.app").replace(/\/$/, ""),
  firebaseConfig: {
    apiKey: "AIzaSyBXC7DeIm7aqgvoseep27DP3kfcZtcEVMs",
    authDomain: "amphoreusuniverse.firebaseapp.com",
    projectId: "amphoreusuniverse",
    storageBucket: "amphoreusuniverse.firebasestorage.app",
    messagingSenderId: "1030309696709",
    appId: "1:1030309696709:web:d0f33e36b1c699e94eccac",
    measurementId: "G-T7EL47LJ3Y"
  }
};
