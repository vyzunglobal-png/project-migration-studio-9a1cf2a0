import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthSession } from "@/hooks/use-auth-session";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { Logo, Wordmark } from "@/components/vyzun/Logo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — VYZUN" },
      { name: "description", content: "Set a new password for your VYZUN account." },
      { property: "og:title", content: "Choose a new password — VYZUN" },
      { property: "og:description", content: "Set a new password for your VYZUN account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { session, ready } = useAuthSession();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function save() {
    if (password.length < MIN_PASSWORD_LENGTH) { setProblem(`Choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`); return; }
    setProblem(null);
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setProblem(error.message || "Your password couldn't be saved. Try again."); return; }
    setDone(true);
  }

  return (
    <main className="min-h-screen px-6 pb-16 pt-14">
      <header className="flex items-center gap-3">
        <Logo className="h-11 w-11" />
        <Wordmark className="text-2xl" />
      </header>
      <section className="mx-auto mt-10 max-w-md">
        <h1 className="text-2xl font-semibold">Choose a new password</h1>
        {done ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">Your password was changed. You're signed in.</p>
            <button type="button" onClick={() => void navigate({ to: "/", replace: true })} className="mt-6 w-full rounded-xl bg-gradient-vyzun py-3 font-semibold text-primary-foreground tap active:tap-active">
              Open VYZUN
            </button>
          </>
        ) : !ready ? (
          <p className="mt-2 text-sm text-muted-foreground">Checking your link…</p>
        ) : !session ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">This link has expired or was already used. Ask for a new one from the sign-in screen.</p>
            <Link to="/" className="mt-6 block w-full rounded-xl border border-glass-border py-3 text-center text-sm font-semibold tap active:tap-active">Back to VYZUN</Link>
          </>
        ) : (
          <form className="glass-card mt-6 space-y-3 px-5 py-4" onSubmit={(event) => { event.preventDefault(); void save(); }}>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="new-password"
              placeholder={`New password (${MIN_PASSWORD_LENGTH}+ characters)`}
              aria-label="New password"
              className="w-full rounded-xl border border-glass-border bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
            {problem && <p role="alert" className="text-xs text-destructive">{problem}</p>}
            <button type="submit" disabled={busy || !password} className="w-full rounded-xl bg-gradient-vyzun py-3 font-semibold text-primary-foreground tap active:tap-active disabled:opacity-60">
              {busy ? "Saving…" : "Save password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
