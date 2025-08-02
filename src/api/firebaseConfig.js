import { initializeApp, getApps } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCpsoP4htJdFpq1h9Y11ngN6Vl_PvsTIPY",
  authDomain: "health-care-ai-aa9eb.firebaseapp.com",
  projectId: "health-care-ai-aa9eb",
  storageBucket: "health-care-ai-aa9eb.appspot.com",
  messagingSenderId: "216997849771",
  appId: "1:216997849771:android:00572352c206b617d425ee"
};

// Duplicate app check
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Auth with AsyncStorage persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
