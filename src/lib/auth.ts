import type { QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const MIN_PASSWORD_LENGTH = 8;

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Google sign-in; returns a message to show when it did not complete. */
export async function signInWithGoogle(): Promise<string | null> {
  try {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) return result.error.message || "Sign-in didn't complete. Please try again.";
    return null;
  } catch {
    return "Sign-in couldn't connect. Please try again.";
  }
}

/** Drops this person's cached data before the session ends, so nothing leaks to the next account. */
export async function signOutOfVyzun(cache: QueryClient, everywhere = false) {
  await cache.cancelQueries();
  cache.clear();
  return supabase.auth.signOut({ scope: everywhere ? "global" : "local" });
}

/** The signed-in person's access token, for requests that cannot go through the data client. */
export async function accessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
