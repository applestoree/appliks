import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { useAuth } from './auth-context';

export function RegisterPage() {
  usePageShell({ title: 'Create Account', showBack: true, backTo: '/account/login', primaryAction: null });

  const navigate = useNavigate();
  const { authLoading, authError, registerWithEmail, signInWithGoogle, clearAuthError } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLocalError(null);
    clearAuthError();
    try {
      await registerWithEmail(displayName, email, password);
      navigate('/account');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Registration failed.');
    }
  }

  return (
    <div className="padded section-stack">
      <div>
        <h2>Create your account</h2>
        <p className="muted" style={{ marginTop: 4 }}>
          Optional for checkout. Useful for saving your bag and order history across devices.
        </p>
      </div>

      {(localError || authError) && (
        <p className="notice notice-error" role="alert">
          {localError || authError}
        </p>
      )}

      <form className="surface-block" onSubmit={(e) => void handleSubmit(e)}>
        <div className="field">
          <label htmlFor="reg-name">Full name</label>
          <input
            id="reg-name"
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-full" disabled={authLoading}>
          {authLoading ? 'Creating account…' : 'Create Account'}
        </button>
        <p className="meta-line">
          Already have an account? <Link to="/account/login">Sign in</Link>
        </p>
      </form>

      <button
        type="button"
        className="btn btn-secondary btn-full"
        disabled={authLoading}
        onClick={() => void signInWithGoogle().then(() => navigate('/account')).catch(() => {})}
      >
        Continue with Google
      </button>
    </div>
  );
}
