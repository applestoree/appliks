import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { useAuth } from './auth-context';

export function ResetPasswordPage() {
  usePageShell({ title: 'Reset Password', showBack: true, backTo: '/account/login', primaryAction: null });

  const { authLoading, sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSent(false);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    }
  }

  return (
    <div className="padded section-stack">
      <div>
        <h2>Reset password</h2>
        <p className="muted" style={{ marginTop: 4 }}>
          Enter your account email and we will send a password reset link.
        </p>
      </div>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      {sent && (
        <p className="notice notice-success" role="status">
          Password reset instructions sent to {email}.
        </p>
      )}

      <form className="surface-block" onSubmit={(e) => void handleSubmit(e)}>
        <div className="field">
          <label htmlFor="reset-email">Email</label>
          <input
            id="reset-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-full" disabled={authLoading}>
          {authLoading ? 'Sending…' : 'Send Reset Link'}
        </button>
        <Link to="/account/login" className="meta-line">
          Back to Sign In
        </Link>
      </form>
    </div>
  );
}
