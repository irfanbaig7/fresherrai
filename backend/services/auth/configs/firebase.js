import { existsSync, readFileSync } from "node:fs";
import { initializeApp, applicationDefault, cert } from "firebase-admin/app";

const localKey = new URL("../serviceAccountKey.json", import.meta.url);
const credential = !process.env.GOOGLE_APPLICATION_CREDENTIALS && existsSync(localKey)
  ? cert(JSON.parse(readFileSync(localKey, "utf8")))
  : applicationDefault();

export const app = initializeApp({
  credential,
});
