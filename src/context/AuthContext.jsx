import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, firebaseIsConfigured, firebaseMissingKeys } from "../lib/firebase";
import { createSessionState } from "./authMode";
import { normalizeAiSettings } from "../lib/aiModels";
import { ensureUserProfile, loadUserProfile } from "../lib/firestoreService";

const AuthContext = createContext(null);
const GUEST_MODE_KEY = "toeic.guest.mode";

function configErrorMessage() {
  if (firebaseIsConfigured) return "";
  return `Firebase 尚未設定完成，缺少：${firebaseMissingKeys.join(", ")}`;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guestEnabled, setGuestEnabled] = useState(() => localStorage.getItem(GUEST_MODE_KEY) === "1");

  const refreshProfile = async (uid) => {
    if (!uid) return null;
    const next = await loadUserProfile(uid);
    setProfile(next);
    localStorage.setItem("toeic.ai.settings", JSON.stringify(normalizeAiSettings(next?.settings?.ai || {})));
    return next;
  };

  useEffect(() => {
    if (!firebaseIsConfigured || !auth) {
      const session = createSessionState({
        firebaseReady: firebaseIsConfigured,
        user: null,
        guestEnabled,
      });
      setUser(null);
      if (session.canAccessApp) {
        refreshProfile("guest-local").finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
      return () => {};
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (nextUser) {
        await ensureUserProfile(nextUser.uid, nextUser.email || "");
        await refreshProfile(nextUser.uid);
      } else {
        if (guestEnabled) {
          await refreshProfile("guest-local");
        } else {
          setProfile(null);
          localStorage.setItem("toeic.ai.settings", JSON.stringify(normalizeAiSettings()));
        }
      }

      setLoading(false);
    });

    return () => unsub();
  }, [guestEnabled]);

  useEffect(() => {
    if (guestEnabled) localStorage.setItem(GUEST_MODE_KEY, "1");
    else localStorage.removeItem(GUEST_MODE_KEY);
  }, [guestEnabled]);

  const guard = () => {
    if (!firebaseIsConfigured || !auth) {
      throw new Error(configErrorMessage());
    }
  };

  const session = createSessionState({
    firebaseReady: firebaseIsConfigured,
    user,
    guestEnabled,
  });

  const value = useMemo(() => ({
    user: session.user,
    profile,
    loading,
    configError: configErrorMessage(),
    firebaseReady: firebaseIsConfigured,
    isGuest: session.isGuest,
    canUseBasicMode: session.canAccessApp,
    refreshProfile,
    enterGuestMode: async () => {
      setGuestEnabled(true);
      const next = await loadUserProfile("guest-local");
      setProfile(next);
      localStorage.setItem("toeic.ai.settings", JSON.stringify(normalizeAiSettings(next?.settings?.ai || {})));
    },
    exitGuestMode: async () => {
      setGuestEnabled(false);
      setUser(null);
      setProfile(null);
      localStorage.setItem("toeic.ai.settings", JSON.stringify(normalizeAiSettings()));
      setLoading(false);
    },
    signIn: async (email, password) => {
      guard();
      setGuestEnabled(false);
      return signInWithEmailAndPassword(auth, email, password);
    },
    signUp: async (email, password) => {
      guard();
      setGuestEnabled(false);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await ensureUserProfile(cred.user.uid, cred.user.email || email);
      await refreshProfile(cred.user.uid);
      return cred;
    },
    signOut: async () => {
      if (session.isGuest) {
        return Promise.resolve();
      }
      guard();
      return signOut(auth);
    },
    resetPassword: async (email) => {
      guard();
      return sendPasswordResetEmail(auth, email);
    },
  }), [session.user, session.isGuest, session.canAccessApp, profile, loading, guestEnabled]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth 必須在 AuthProvider 內使用");
  return ctx;
}
