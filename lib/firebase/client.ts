"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  doc,
  type Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from "firebase/firestore";
import firebaseConfig from "@/firebase-applet-config.json";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Always bind explicitly to the provisioned Enterprise Firestore database ID,
// and enable auto-detected long-polling so proxied/VPN networks never stall
// WebChannel streaming for 10 seconds before failing into offline mode.
function initFirestoreDb(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = initFirestoreDb();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

let connectionChecked = false;
let appCheckInitialized = false;
let appCheckInstance: unknown = null;

export function initOptionalAppCheck(): void {
  if (appCheckInitialized || typeof window === "undefined") return;
  const siteKey = process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY?.trim();
  if (!siteKey) return;
  appCheckInitialized = true;
  void import("firebase/app-check")
    .then(({ initializeAppCheck, ReCaptchaV3Provider }) => {
      appCheckInstance = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(siteKey),
        isTokenAutoRefreshEnabled: true,
      });
    })
    .catch(() => {
      // Non-fatal if App Check provider fails to load in offline/air-gapped mode
    });
}

export async function getOptionalAppCheckToken(): Promise<string | null> {
  if (!appCheckInstance || typeof window === "undefined") return null;
  try {
    const { getToken } = await import("firebase/app-check");
    const res = await getToken(appCheckInstance as Parameters<typeof getToken>[0], false);
    return res?.token ?? null;
  } catch {
    return null;
  }
}

export async function testConnection(): Promise<void> {
  if (connectionChecked || typeof window === "undefined") return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline") &&
      (typeof navigator === "undefined" || navigator.onLine !== false)
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

if (typeof window !== "undefined") {
  initOptionalAppCheck();
  void testConnection();
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

/** Forces a fresh Google OAuth sign-in so Firebase updates `auth_time` for step-up sensitive actions. */
export async function reauthenticateWithGoogle() {
  const current = auth.currentUser;
  if (!current) {
    throw new Error("کاربر وارد حساب کاربری نشده است.");
  }
  const freshProvider = new GoogleAuthProvider();
  freshProvider.setCustomParameters({ prompt: "select_account" });
  const cred = await reauthenticateWithPopup(current, freshProvider);
  await cred.user.getIdToken(true);
  return cred;
}

/** Reads the current user's active Google authentication epoch (`auth_time` in seconds). */
export async function getSessionAuthTimeSeconds(): Promise<number | null> {
  const current = auth.currentUser;
  if (!current) return null;
  try {
    const result = await current.getIdTokenResult();
    const raw = result.authTime;
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
  } catch {
    return null;
  }
}

export async function logOut() {
  return signOut(auth);
}
