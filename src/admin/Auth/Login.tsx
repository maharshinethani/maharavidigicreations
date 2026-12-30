import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useSeo } from '@/lib/seo';

export default function Login() {
  const { signIn, user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
    const ADMIN_USERNAME = 'admin';
    const { error: err } = await signIn(username.trim().toLowerCase() === ADMIN_USERNAME ? 'admin@maharavidigisolutions.com' : username.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-midnight flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-accent to-violet text-midnight-deep font-bold text-2xl font-display">M</span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-coolwhite">Admin Panel</h1>
          <p className="mt-1 text-sm text-muted-text">Maharavi Digi Solutions</p>
        </div>

        <form onSubmit={onSubmit} className="glass rounded-2xl p-8 space-y-5" aria-label="Admin login form">
          {error && (
            <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300" role="alert">
              {error}
            </p>
          )}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-coolwhite mb-2">Username</label>
            <div className="relative">
              <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field pl-10"
                placeholder="admin"
              />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-coolwhite mb-2">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-10"
                placeholder="••••••••••"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-50">
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="text-xs text-muted-text text-center">
            Public registration is disabled. Contact the super admin for access.
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-muted-text">
          <Link to="/" className="hover:text-cyan-accent">← Back to website</Link>
        </p>
      </div>
    </div>
  );
}
