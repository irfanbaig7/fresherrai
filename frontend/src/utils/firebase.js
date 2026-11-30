
import { getApps, initializeApp } from "@firebase/app";
import { getAuth, GoogleAuthProvider } from "@firebase/auth";
const apiKey = import.meta.env.VITE_FIREBASE_APIKEY?.trim();
export const isFirebaseConfigured = /^AIza[\w-]{35}$/.test(apiKey ?? "");

const firebaseConfig = {
  apiKey,
  authDomain: "freshyy-aff02.firebaseapp.com",
  projectId: "freshyy-aff02",
  storageBucket: "freshyy-aff02.firebasestorage.app",
  messagingSenderId: "1007328436598",
  appId: "1:1007328436598:web:538d06ceb8b7dc531eda57"
};


export function getGoogleSignIn() {
  const app = getApps().find(({ name }) => name === "[DEFAULT]") ?? initializeApp(firebaseConfig);
  return { auth: getAuth(app), provider: new GoogleAuthProvider() };
}
