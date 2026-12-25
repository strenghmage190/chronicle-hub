"use client";

import { usePathname } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/clientApp";
import { clearCharacterCounts } from "@/lib/firebase/characterCountCache";
import { clearLiveStore } from "@/lib/firebase/liveStore";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isConfigured: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isConfigured: isFirebaseConfigured,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path === "/tv" || path === "/tutorial") return <>{children}</>;
  return <AccountSession>{children}</AccountSession>;
}

function AccountSession({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const prevUidRef = useRef<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      const nextUid = nextUser?.uid ?? null;
      if (prevUidRef.current !== null && prevUidRef.current !== nextUid) {
        clearLiveStore();
        clearCharacterCounts();
      }
      prevUidRef.current = nextUid;
      setUser(nextUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, isConfigured: isFirebaseConfigured }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
