import { useState } from 'react';
import { AlertCircle, KeyRound, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';

export function AdminAuthGate({ onNavigateHome }: { onNavigateHome: () => void }) {
  const { authReady, firebaseUser, adminRole, signInWithGoogle, signInWithEmail, logout } = useTrojax();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('unauthorized-domain')) {
        setError(
          `Domain "${window.location.hostname}" is not yet authorized for Google Sign-In. Add it in Firebase Console -> Authentication -> Settings -> Authorized domains (Project: gen-lang-client-0247240190).`,
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || password.length < 8) {
      setError('Enter a valid email and a password of at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password sign-in is not yet enabled in Firebase Console -> Authentication -> Sign-in method. Enable it there or sign in with Google.',
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-[#F8FAFC]">
        <p className="text-sm text-[#64748B]">Verifying studio session...</p>
      </div>
    );
  }

  if (firebaseUser && !adminRole) {
    return (
      <div className="min-h-[78vh] flex items-center justify-center py-14 px-4 bg-[#F8FAFC]">
        <div className="max-w-lg w-full rounded-2xl border border-[#DCEAF5] bg-white p-8 space-y-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] font-display">
                Authorized Studio Role Required
              </h1>
              <p className="text-xs text-[#64748B]">{firebaseUser.email}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm text-[#475569]">
            <p>
              This account is signed in, but does not have an assigned <code className="font-mono">admin</code> or <code className="font-mono">editor</code> record in Firestore.
            </p>
            <p className="text-xs text-[#64748B]">
              UID: <code className="font-mono">{firebaseUser.uid}</code>
            </p>
          </div>

          <div className="pt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-4 py-2 rounded-xl border border-[#DCEAF5] text-xs font-semibold text-[#475569]"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-14 px-4 bg-[#F8FAFC]">
      <div className="max-w-md w-full rounded-2xl border border-[#DCEAF5] bg-white p-8 space-y-6 shadow-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0369A1]">
            <Lock className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
            <span>TROJAX Studio Control</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F172A] font-display">
            Private Administration Sign-In
          </h1>
          <p className="text-sm text-[#64748B]">
            Server-verified Firebase Authentication with rate limiting and Firestore RBAC enforcement.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>{busy ? 'Authenticating...' : 'Continue with Google'}</span>
        </button>

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-[#DCEAF5]" />
          <span className="px-3 text-xs text-[#64748B]">or email &amp; password</span>
          <div className="flex-grow border-t border-[#DCEAF5]" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="studio@trojax.in"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] text-sm text-[#0F172A]"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCEAF5] text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
          >
            <KeyRound className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
            <span>Sign In with Email</span>
          </button>
        </form>

        <div className="pt-2 border-t border-[#DCEAF5] text-right">
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
          >
            Return to public site →
          </button>
        </div>
      </div>
    </div>
  );
}
