import { existsSync, readFileSync } from "node:fs";
import { initializeApp, applicationDefault, cert } from "firebase-admin/app";

const localKey = new URL("../serviceAccountKey.json", import.meta.url);

function firebaseCredential() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON));
  }
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && existsSync(localKey)) {
    return cert(JSON.parse(readFileSync(localKey, "utf8")));
  }
  return applicationDefault();
}

export const app = initializeApp({
  credential: firebaseCredential(),
});
