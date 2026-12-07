"use client";

import { useEffect } from "react";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";

export default function Session() {
  const { setCurrentUser, setReady } = useAccountContext();
  useEffect(() => {
    client
      .profile()
      .then((user) => setCurrentUser(user))
      .catch(() => setCurrentUser(null))
      .finally(() => setReady(true));
  }, [setCurrentUser, setReady]);
  return null;
}
