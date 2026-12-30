import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { ActionDialog } from "./ActionDialog";

const DARK = "vz-dark-scope";

/** "Are you sure?" step with a busy state for Log out, Reset and similar actions. */
export function ConfirmDialog({ title, body, confirmLabel, busyLabel, danger, busy, onConfirm, onClose }: { title: string | null; body: string; confirmLabel: string; busyLabel: string; danger?: boolean; busy: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <ActionDialog title={title} description={body} onClose={() => { if (!busy) onClose(); }} className={DARK}>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant={danger ? "destructive" : "default"} disabled={busy} onClick={onConfirm}>{busy ? busyLabel : confirmLabel}</Button>
      </div>
    </ActionDialog>
  );
}

const GUIDELINES = [
  "Be kind. Bullying, harassment, hate speech and threats are removed.",
  "No doxxing: never share someone's private details, photos or location without consent.",
  "No nudity, sexual content or content that sexualises minors. VYZUN is for ages 13 and up.",
  "Post only what you made or have the right to share.",
  "No scams, spam or pretending to be someone else.",
  "Anonymous does not mean unaccountable: every message is safety-checked and can be reported.",
];

export function GuidelinesDialog({ open, onClose, onReport }: { open: boolean; onClose: () => void; onReport: () => void }) {
  return (
    <ActionDialog title={open ? "Community guidelines & safety" : null} description="What keeps VYZUN safe for everyone." onClose={onClose} className={DARK}>
      <ul className="grid gap-2 text-sm">{GUIDELINES.map(rule => <li key={rule} className="rounded-xl border border-border px-3 py-2">{rule}</li>)}</ul>
      <p className="text-xs text-muted-foreground">To report something, open the ⋯ menu on any post, Reel, chat or profile. In an emergency, contact local emergency services first.</p>
      <Button variant="outline" onClick={onReport}>Report a problem to support</Button>
    </ActionDialog>
  );
}


/** Sets a new password for the signed-in account. People who joined with Google can leave the current one empty. */
export function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const close = () => { if (busy) return; setCurrent(""); setNext(""); setProblem(null); onClose(); };

  async function save() {
    if (next.length < MIN_PASSWORD_LENGTH) { setProblem(`Choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`); return; }
    setProblem(null);
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: next, ...(current ? { current_password: current } : {}) });
    setBusy(false);
    if (error) { setProblem(/current/i.test(error.message) ? "Your current password isn't right." : (error.message || "Your password couldn't be changed. Try again.")); return; }
    setCurrent(""); setNext("");
    toast.success("Your password was changed.");
    onClose();
  }

  return (
    <ActionDialog title={open ? "Change password" : null} description="Choose a new password for signing in to VYZUN." onClose={close} className={DARK}>
      <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); void save(); }}>
        <Input type="password" autoComplete="current-password" aria-label="Current password" placeholder="Current password" value={current} onChange={(event) => setCurrent(event.target.value)} />
        <Input type="password" autoComplete="new-password" aria-label="New password" placeholder={`New password (${MIN_PASSWORD_LENGTH}+ characters)`} value={next} onChange={(event) => setNext(event.target.value)} />
        {problem && <p role="alert" className="text-xs text-destructive">{problem}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={close}>Cancel</Button>
          <Button type="submit" disabled={busy || !next}>{busy ? "Saving…" : "Save password"}</Button>
        </div>
      </form>
    </ActionDialog>
  );
}
