"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, logOut, signInWithGoogle } from "@/lib/firebase/client";
import {
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase/firestore-errors";

interface FirebaseAuthContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue>({
  user: null,
  authReady: false,
  authBusy: false,
  signIn: async () => {},
  signOutUser: async () => {},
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
    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      updatedAt: serverTimestamp(),
    };
    if (user.email) payload.email = user.email.slice(0, 254);
    if (user.photoURL) payload.photoURL = user.photoURL.slice(0, 1000);
    if (!snap.exists()) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      await setDoc(
        ref,
        {
          ...payload,
          createdAt: snap.data().createdAt,
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void ensureUserProfile(nextUser).catch(() => {
          // Handled and logged via handleFirestoreError
        });
      }
    });
    return unsubscribe;
  }, []);

  const signIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutUser = async () => {
    setAuthBusy(true);
    try {
      await logOut();
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <FirebaseAuthContext.Provider
      value={{ user, authReady, authBusy, signIn, signOutUser }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
}

export function useFirebaseAuth() {
  return useContext(FirebaseAuthContext);
}
