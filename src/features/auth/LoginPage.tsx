import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { useAuth } from './auth-context';

export function LoginPage() {
  usePageShell({ title: 'Sign In', showBack: true, backTo: '/account', primaryAction: null });

  const navigate = useNavigate();
  const { authLoading, authError, signInWithEmail, signInWithGoogle, clearAuthError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLocalError(null);
    clearAuthError();
    try {
      await signInWithEmail(email, password);
      navigate('/account');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  }

  async function handleGoogle() {
    setLocalError(null);
    clearAuthError();
    try {
      await signInWithGoogle();
      navigate('/account');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  }

  return (
    <div className="padded section-stack">
      <div>
        <h2>Welcome back</h2>
        <p className="muted" style={{ marginTop: 4 }}>
          Sign in to manage your saved bag and track pickup orders.
        </p>
      </div>

      {(localError || authError) && (
        <p className="notice notice-error" role="alert">
          {localError || authError}
        </p>
      )}

      <form className="surface-block" onSubmit={(e) => void handleSubmit(e)}>
        <div className="field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-full" disabled={authLoading}>
          {authLoading ? 'Signing in…' : 'Sign In'}
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
          <Link to="/account/reset-password">Forgot password?</Link>
          <Link to="/account/register">Create account</Link>
        </div>
      </form>

      <button
        type="button"
        className="btn btn-secondary btn-full"
        disabled={authLoading}
        onClick={() => void handleGoogle()}
      >
        Continue with Google
      </button>
    </div>
  );
}
