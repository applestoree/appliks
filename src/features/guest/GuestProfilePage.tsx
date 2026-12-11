import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { ActionSheet } from '../../components/ui/ActionSheet';
import {
  clearGuestProfile,
  readGuestProfile,
  saveGuestProfile,
} from '../../lib/guest-profile';

export function GuestProfilePage() {
  usePageShell({ title: 'Guest Details', showBack: false, primaryAction: null });

  const initial = readGuestProfile();
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [clearSheetOpen, setClearSheetOpen] = useState(false);

  function handleSave(event: FormEvent) {
    event.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const saved = saveGuestProfile({ displayName, email, phone });
      setDisplayName(saved.displayName);
      setEmail(saved.email);
      setPhone(saved.phone);
      setStatus('Guest details saved locally in this browser.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save details.');
    }
  }

  function handleClear() {
    clearGuestProfile();
    setDisplayName('');
    setEmail('');
    setPhone('');
    setError(null);
    setStatus('Saved guest details cleared.');
  }

  return (
    <div className="padded section-stack">
      <div className="surface-block">
        <h2>Guest Checkout Profile</h2>
        <p className="muted">
          No account or sign-in required. Save your pickup contact details locally in this browser to prefill checkout automatically.
        </p>
        <Link to="/orders" className="btn btn-secondary">
          View Saved Orders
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

      <form className="surface-block" onSubmit={handleSave}>
        <h3>Saved Contact Details</h3>
        <div className="field">
          <label htmlFor="guest-name">Full name</label>
          <input
            id="guest-name"
            type="text"
            maxLength={120}
            autoComplete="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="guest-email">Email</label>
          <input
            id="guest-email"
            type="email"
            maxLength={254}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="guest-phone">WhatsApp phone (E.164)</label>
          <input
            id="guest-phone"
            type="tel"
            placeholder="+60123456789"
            maxLength={20}
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-full">
          Save Details Locally
        </button>
      </form>

      {(displayName || email || phone) && (
        <button
          type="button"
          className="btn btn-danger btn-full"
          onClick={() => setClearSheetOpen(true)}
        >
          Clear Saved Details
        </button>
      )}

      <ActionSheet
        open={clearSheetOpen}
        title="Clear Saved Details"
        description="This removes your prefilled name, email, and WhatsApp phone from this browser."
        onClose={() => setClearSheetOpen(false)}
        actions={[
          {
            id: 'clear-guest-profile',
            label: 'Clear Details',
            destructive: true,
            onSelect: handleClear,
          },
        ]}
      />
    </div>
  );
}
