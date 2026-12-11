import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { ActionSheet } from '../../components/ui/ActionSheet';
import { useAuth } from './auth-context';

export function AccountPage() {
  usePageShell({ title: 'Account', showBack: false, primaryAction: null });

  const { user, profile, authReady, authLoading, signOutUser, updateProfileDetails, signInWithGoogle } =
    useAuth();
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signOutSheetOpen, setSignOutSheetOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhone(profile.phone);
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [profile, user]);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    setError(null);
    try {
      await updateProfileDetails(displayName, phone);
      setStatus('Profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  }

  if (!authReady) {
    return (
      <div className="padded">
        <p className="muted" role="status">
          Checking session…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="padded section-stack">
        <div className="surface-block">
          <h2>Customer Account</h2>
          <p className="muted">
            Sign in to access saved bag items and order history. Guests can still browse and place pickup orders without an account.
          </p>
          <Link to="/account/login" className="btn btn-primary btn-full">
            Sign In with Email
          </Link>
          <Link to="/account/register" className="btn btn-secondary btn-full">
            Create Account
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-full"
            disabled={authLoading}
            onClick={() => void signInWithGoogle()}
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="padded section-stack">
      <div className="surface-block">
        <h2>{profile?.displayName || user.displayName || 'Customer'}</h2>
        <p className="meta-line">{user.email}</p>
        <Link to="/orders" className="btn btn-secondary">
          View Order History
        </Link>
      </div>

      {status && (
        <p className="notice notice-success" role="status">
          {status}
        </p>
      )}
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      <form className="surface-block" onSubmit={(e) => void handleSave(e)}>
        <h3>Contact Details</h3>
        <div className="field">
          <label htmlFor="account-name">Full name</label>
          <input
            id="account-name"
            type="text"
            required
            maxLength={120}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="account-phone">WhatsApp phone (E.164)</label>
          <input
            id="account-phone"
            type="tel"
            placeholder="+60123456789"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>

      <button
        type="button"
        className="btn btn-danger btn-full"
        onClick={() => setSignOutSheetOpen(true)}
      >
        Sign Out
      </button>

      <ActionSheet
        open={signOutSheetOpen}
        title="Sign Out"
        description="You can still browse and place guest pickup orders after signing out."
        onClose={() => setSignOutSheetOpen(false)}
        actions={[
          {
            id: 'sign-out',
            label: 'Sign Out',
            destructive: true,
            onSelect: signOutUser,
          },
        ]}
      />
    </div>
  );
}
