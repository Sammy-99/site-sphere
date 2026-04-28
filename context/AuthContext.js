"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage, removeStorage } from "@/lib/storage";

const AuthContext = createContext(null);

const USER_KEY = "auth_user";
const ONBOARDED_KEY = "auth_onboarded";

export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    setUser(readStorage(USER_KEY, null));
    setOnboarded(!!readStorage(ONBOARDED_KEY, false));
    setReady(true);
  }, []);

  const signIn = ({ email, name }) => {
    const u = {
      id: "demo_user",
      email,
      name: name || email.split("@")[0],
      avatarHue: Math.floor(Math.random() * 360),
      company: "Demo Construction Co.",
      role: "Project Manager",
    };
    writeStorage(USER_KEY, u);
    setUser(u);
    return u;
  };

  const updateProfile = (patch) => {
    setUser((curr) => {
      const next = { ...(curr || {}), ...patch };
      writeStorage(USER_KEY, next);
      return next;
    });
  };

  const completeOnboarding = () => {
    writeStorage(ONBOARDED_KEY, true);
    setOnboarded(true);
  };

  const resetOnboarding = () => {
    writeStorage(ONBOARDED_KEY, false);
    setOnboarded(false);
  };

  const signOut = () => {
    removeStorage(USER_KEY);
    removeStorage(ONBOARDED_KEY);
    setUser(null);
    setOnboarded(false);
  };

  return (
    <AuthContext.Provider
      value={{
        ready,
        user,
        onboarded,
        signIn,
        signOut,
        updateProfile,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
