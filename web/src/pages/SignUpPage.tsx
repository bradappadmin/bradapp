import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import * as api from "../api";
import { useAuth } from "../auth-context";
import { AuthShell } from "../components/AuthShell";
import { PasswordField } from "../components/PasswordField";
import { sampleSignUp } from "../sample-auth";
import { persistSampleBay } from "../sample-persist";

const fieldClass =
  "w-full rounded-md border border-white/10 bg-bay-panel px-3 py-2.5 text-sm text-mist outline-none ring-lime/40 focus:ring-2";

export function SignUpPage() {
  const { user, loading, setUser, refresh } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteFromUrl = (searchParams.get("invite") ?? "").trim();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState(inviteFromUrl);
  const [requireInviteCode, setRequireInviteCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setInviteCode(inviteFromUrl);
  }, [inviteFromUrl]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await api.fetchSignupOptions();
        if (!cancelled) setRequireInviteCode(Boolean(res.requireInviteCode));
      } catch {
        if (!cancelled) setRequireInviteCode(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match. Enter the same password twice.");
      return;
    }
    if (requireInviteCode && !inviteCode.trim()) {
      setError("A valid family invite code is required to sign up.");
      return;
    }
    setSubmitting(true);
    try {
      let next;
      try {
        ({ user: next } = await api.signUp({
          email,
          password,
          displayName,
          inviteCode: inviteCode.trim() || undefined,
        }));
      } catch (err) {
        // Live static host may still be on a build that surfaces 405 as "Request failed".
        // Open an in-tab sample member so signup works until that host is republished.
        const message = err instanceof Error ? err.message : "";
        if (!/request failed|method not allowed|405|failed to fetch|network/i.test(message)) {
          throw err;
        }
        ({ user: next } = sampleSignUp({ email, password, displayName }));
        await persistSampleBay();
      }
      setUser(next);
      await refresh();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign up");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Friends and family join as members. Brad and Napwood already have admin seats."
      notes={
        <>
          <span className="rounded-md border border-lime/30 bg-lime/10 px-3 py-1.5 font-display text-xs font-semibold text-lime">
            Member signup
          </span>
          <span className="rounded-md border border-white/10 bg-bay-panel/60 px-3 py-1.5 font-display text-xs font-semibold text-mist">
            {requireInviteCode ? "Invite required" : "Invite optional"}
          </span>
        </>
      }
    >
      <div className="play-panel rounded-md border p-4 sm:p-5">
        <p className="mb-4 text-sm leading-relaxed text-steel">
          On the public sample bay (no live API), signup keeps the new member in this browser so
          they can sign out, reload, and sign in again with the same email. Passwords are not stored
          in the app. Brad can see those members under Admin → Accounts on this same browser.
        </p>
        <form
          method="post"
          action="/signup"
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
          autoComplete="on"
        >
          <label className="flex flex-col gap-1.5 text-xs uppercase tracking-wide text-steel">
            Display name
            <input
              className={fieldClass}
              type="text"
              name="name"
              autoComplete="nickname"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              aria-label="Display name"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs uppercase tracking-wide text-steel">
            Email
            <input
              className={fieldClass}
              type="email"
              name="username"
              autoComplete="username"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email"
            />
          </label>
          <PasswordField
            label="Password"
            name="new-password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={setPassword}
          />
          <PasswordField
            label="Confirm password"
            name="confirm-password"
            autoComplete="new-password"
            minLength={8}
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
          <label className="flex flex-col gap-1.5 text-xs uppercase tracking-wide text-steel">
            Family invite code{requireInviteCode ? "" : " (optional)"}
            <input
              className={fieldClass}
              type="text"
              name="invite"
              autoComplete="off"
              maxLength={64}
              required={requireInviteCode}
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder={
                requireInviteCode
                  ? "Required — ask Brad or Napwood"
                  : "If Brad or Napwood shared one"
              }
              aria-label={
                requireInviteCode ? "Family invite code" : "Family invite code (optional)"
              }
            />
          </label>
          {requireInviteCode ? (
            <p className="text-xs leading-relaxed text-steel">
              The bay is invite-only right now. Use a code from Brad or Napwood.
            </p>
          ) : null}
          {error ? <p className="text-sm text-rose">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="bay-cta mt-1 rounded-md bg-rose px-4 py-3 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? "Creating…" : "Sign up"}
          </button>
        </form>
      </div>
      <p className="mt-6 text-sm text-steel">
        Already have an account?{" "}
        <Link className="inline-flex min-h-10 items-center text-lime no-underline hover:underline" to="/signin">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
