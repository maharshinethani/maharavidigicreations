import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useSeo } from '@/lib/seo';

const ADMIN_USERNAME = 'admin';
const ADMIN_EMAIL = 'admin@maharavidigisolutions.com';

export default function Login() {
  const { signIn, user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useSeo({
    title: 'Admin Login | Maharavi Digi Solutions',
    description: 'Administrator sign in.',
    robots: 'noindex,nofollow',
  });

  useEffect(() => {
    if (user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    const normalized = username.trim().toLowerCase();
    const identifier = normalized === ADMIN_USERNAME ? ADMIN_EMAIL : username.trim();

    const { error: err } = await signIn(identifier, password);
    setBusy(false);

    if (err) {
      setError(err);
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="relative min-h-screen bg-midnight flex items-center justify-center p-4 overflow-hidden">
      {/* Subtle ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-[38rem] rounded-full bg-cyan-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-1/4 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-7">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 via-sky-500/15 to-indigo-500/20 border border-white/15 shadow-lg shadow-cyan-950/40">
            <ShieldCheck size={28} className="text-cyan-300" />
          </div>
          <h1 className="mt-4 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-coolwhite">
            Admin Panel
          </h1>
          <p className="mt-1 text-sm text-muted-text">
            Maharavi Digi Solutions
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="glass relative rounded-2xl border border-white/10 p-7 sm:p-8 space-y-5 shadow-2xl shadow-black/40"
          aria-label="Admin login form"
        >
          {error && (
            <div
              className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-200 flex items-start gap-2.5"
              role="alert"
            >
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-coolwhite mb-2"
            >
              Username or Email
            </label>
            <div className="group flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 focus-within:border-cyan-400/60 focus-within:ring-2 focus-within:ring-cyan-400/20 transition-all">
              <UserIcon
                size={16}
                className="shrink-0 text-muted-text group-focus-within:text-cyan-300 transition-colors"
              />
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-coolwhite placeholder:text-muted-text/60 focus:outline-none"
                placeholder="admin"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-coolwhite mb-2"
            >
              Password
            </label>
            <div className="group flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 focus-within:border-cyan-400/60 focus-within:ring-2 focus-within:ring-cyan-400/20 transition-all">
              <Lock
                size={16}
                className="shrink-0 text-muted-text group-focus-within:text-cyan-300 transition-colors"
              />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-coolwhite placeholder:text-muted-text/60 focus:outline-none"
                placeholder="••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="shrink-0 p-1 rounded-md text-muted-text hover:text-coolwhite transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 rounded-xl font-medium flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 shadow-lg shadow-cyan-500/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign In'
            )}
          </button>

          <div className="pt-2 border-t border-white/10">
            <p className="text-xs text-muted-text text-center leading-relaxed">
              Public registration is disabled.
              <br />
              Contact the super admin for access.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}