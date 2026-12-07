"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { User } from "./types";

type AccountContextValue = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  ready: boolean;
  setReady: (ready: boolean) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  return (
    <AccountContext.Provider value={{ currentUser, setCurrentUser, ready, setReady }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccountContext() {
  const context = useContext(AccountContext);
  if (!context) throw new Error("AccountProvider is missing");
  return context;
}
