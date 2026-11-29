"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { createStore, type StoreApi, useStore } from "zustand";
import type { User } from "@/types";

// Global auth state. The store is created per request inside a provider
// (not as a module singleton) so one user's data can never leak into another
// user's server render. It is seeded with the backend-verified user from the
// dashboard layout and updated in place, e.g. after a profile image upload.

interface AuthState {
  user: User;
  setUser: (user: User) => void;
  patchUser: (patch: Partial<User>) => void;
}

const AuthStoreContext = createContext<StoreApi<AuthState> | null>(null);

export function AuthStoreProvider({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  const [store] = useState(() =>
    createStore<AuthState>()((set) => ({
      user,
      setUser: (next) => set({ user: next }),
      patchUser: (patch) => set((s) => ({ user: { ...s.user, ...patch } })),
    })),
  );
  return <AuthStoreContext value={store}>{children}</AuthStoreContext>;
}

export function useAuthStore<T>(selector: (state: AuthState) => T): T {
  const store = useContext(AuthStoreContext);
  if (!store)
    throw new Error("useAuthStore must be used inside AuthStoreProvider");
  return useStore(store, selector);
}

/** Shorthand for the signed-in user. */
export const useCurrentUser = () => useAuthStore((s) => s.user);
