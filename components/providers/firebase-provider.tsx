"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  auth,
  db,
  getSessionAuthTimeSeconds,
  logOut,
  reauthenticateWithGoogle,
  signInWithGoogle,
} from "@/lib/firebase/client";
import {
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase/firestore-errors";
import { isSafeHttpsUrl } from "@/lib/security";

interface FirebaseAuthContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  sessionAuthTimeSec: number | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshSessionAuthTime: () => Promise<number | null>;
  performStepUpReauth: () => Promise<number | null>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue>({
  user: null,
  authReady: false,
  authBusy: false,
  sessionAuthTimeSec: null,
  signIn: async () => {},
  signOutUser: async () => {},
  refreshSessionAuthTime: async () => null,
  performStepUpReauth: async () => null,
});

async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, "users", user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName || user.email || "کاربر پژوهشگر").slice(
      0,
      200
    );
    const mutablePayload: Record<string, unknown> = {
      displayName,
      updatedAt: serverTimestamp(),
    };
    if (user.email) mutablePayload.email = user.email.slice(0, 254);
    if (user.photoURL && isSafeHttpsUrl(user.photoURL)) {
      mutablePayload.photoURL = user.photoURL.slice(0, 1000);
    }
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        ...mutablePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, mutablePayload, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [sessionAuthTimeSec, setSessionAuthTimeSec] = useState<number | null>(
    null
  );

  const refreshSessionAuthTime = useCallback(async () => {
    const authTime = await getSessionAuthTimeSeconds();
    setSessionAuthTimeSec(authTime);
    return authTime;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void getSessionAuthTimeSeconds().then((t) => setSessionAuthTimeSec(t));
        void ensureUserProfile(nextUser).catch(() => {
          // Handled and logged via handleFirestoreError
        });
      } else {
        setSessionAuthTimeSec(null);
      }
    });
    return unsubscribe;
  }, []);

  const signIn = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
      const authTime = await getSessionAuthTimeSeconds();
      setSessionAuthTimeSec(authTime);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    try {
      await logOut();
      setSessionAuthTimeSec(null);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const performStepUpReauth = useCallback(async () => {
    setAuthBusy(true);
    try {
      await reauthenticateWithGoogle();
      const authTime = await getSessionAuthTimeSeconds();
      setSessionAuthTimeSec(authTime);
      return authTime;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  return (
    <FirebaseAuthContext.Provider
      value={{
        user,
        authReady,
        authBusy,
        sessionAuthTimeSec,
        signIn,
        signOutUser,
        refreshSessionAuthTime,
        performStepUpReauth,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
}

export function useFirebaseAuth() {
  return useContext(FirebaseAuthContext);
}
