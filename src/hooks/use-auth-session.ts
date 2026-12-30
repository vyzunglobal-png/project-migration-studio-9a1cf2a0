import { useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Snapshot = { session: Session | null; ready: boolean };

const SERVER: Snapshot = { session: null, ready: false };
let snapshot: Snapshot = SERVER;
let started = false;
const listeners = new Set<() => void>();
const identityListeners = new Set<(signedIn: boolean) => void>();

function set(session: Session | null) {
  const before = snapshot.ready ? (snapshot.session?.user.id ?? null) : undefined;
  const after = session?.user.id ?? null;
  snapshot = { session, ready: true };
  listeners.forEach((listener) => listener());
  // Token refreshes and tab focus keep the same person; only a real change of account is announced.
  if (before !== undefined && before !== after) identityListeners.forEach((listener) => listener(after !== null));
}

/** The app's single subscription to sign-in state; every screen reads from this store. */
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  supabase.auth.onAuthStateChange((_event, session) => set(session));
  void supabase.auth
    .getSession()
    .then(({ data }) => { if (!snapshot.ready) set(data.session); })
    .catch(() => { if (!snapshot.ready) set(null); });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Runs when a different person signs in, or the current one signs out. */
export function onIdentityChange(listener: (signedIn: boolean) => void) {
  start();
  identityListeners.add(listener);
  return () => { identityListeners.delete(listener); };
}

export function useAuthSession() {
  return useSyncExternalStore(subscribe, () => snapshot, () => SERVER);
}
