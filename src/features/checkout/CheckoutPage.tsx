import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { MapPinIcon } from '../../components/ui/Icons';
import { useAuth } from '../auth/auth-context';
import { formatMYR } from '../catalog/catalog.utils';
import { useCart } from '../cart/use-cart';
import {
  placeValidatedOrder,
  type PaymentMethod,
} from '../orders/orders.service';

const PAYMENT_OPTIONS: Array<{ value: PaymentMethod; label: string; hint: string }> = [
  { value: 'cash', label: 'Cash at Pickup', hint: 'Pay in person upon collection at L1.40.' },
  {
    value: 'bank_transfer',
    label: 'Bank Transfer',
    hint: 'Submit your transfer reference after placing your order.',
  },
  {
    value: 'duitnow_qr',
    label: 'DuitNow / QR',
    hint: 'Submit your DuitNow reference after placing your order.',
  },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, profile, updateProfileDetails } = useAuth();
  const { items, subtotal, clearLocalGuestCart } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paymentSheetOpen, setPaymentSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const idempotencyKeyRef = useRef(
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `idem_${Date.now()}`,
  );

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.displayName);
      setCustomerEmail((prev) => prev || profile.email);
      setCustomerPhone((prev) => prev || profile.phone);
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [profile, user]);

  const submitCheckout = useCallback(async () => {
    if (submitting || items.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const result = await placeValidatedOrder({
        uid: user?.uid ?? null,
        idempotencyKey: idempotencyKeyRef.current,
        customerName,
        customerEmail,
        customerPhone,
        paymentMethod,
        cartItems: items,
      });

      if (user && profile && customerPhone && customerPhone !== profile.phone) {
        await updateProfileDetails(customerName, customerPhone).catch(() => {});
      }
      if (!user) {
        clearLocalGuestCart();
      }

      const tokenQuery = result.guestToken
        ? `?token=${encodeURIComponent(result.guestToken)}&new=1`
        : '?new=1';
      navigate(`/orders/${encodeURIComponent(result.orderId)}${tokenQuery}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  }, [
    submitting,
    items,
    user,
    customerName,
    customerEmail,
    customerPhone,
    paymentMethod,
    profile,
    updateProfileDetails,
    clearLocalGuestCart,
    navigate,
  ]);

  usePageShell({
    title: 'Checkout',
    showBack: true,
    backTo: '/cart',
    primaryAction:
      items.length > 0
        ? {
            label: `Place Order · ${formatMYR(subtotal)}`,
            loading: submitting,
            onClick: () => {
              if (formRef.current?.requestSubmit) {
                formRef.current.requestSubmit();
              } else {
                void submitCheckout();
              }
            },
          }
        : null,
  });

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>No items to check out</h2>
        <p className="muted">Add products to your bag before proceeding to checkout.</p>
        <Link to="/" className="btn btn-primary">
          Browse Store
        </Link>
      </div>
    );
  }

  const selectedPayment = PAYMENT_OPTIONS.find((opt) => opt.value === paymentMethod)!;

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submitCheckout();
  }

  return (
    <div className="padded section-stack">
      {!user && (
        <div className="notice">
          Checking out as a guest.{' '}
          <Link to="/account/login" style={{ fontWeight: 600 }}>
            Sign in
          </Link>{' '}
          if you prefer to save orders to your account.
        </div>
      )}

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      <form ref={formRef} className="surface-block" onSubmit={handleFormSubmit}>
        <h2>Contact Information</h2>
        <div className="field">
          <label htmlFor="checkout-name">Full name</label>
          <input
            id="checkout-name"
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="checkout-email">Email</label>
          <input
            id="checkout-email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="checkout-phone">WhatsApp phone number</label>
          <input
            id="checkout-phone"
            type="tel"
            required
            maxLength={20}
            placeholder="+60123456789"
            autoComplete="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
          />
          <span className="meta-line">Used to verify your WhatsApp order confirmation.</span>
        </div>
      </form>

      <div className="surface-block">
        <h2>Payment Method</h2>
        <button
          type="button"
          className="variant-row"
          onClick={() => setPaymentSheetOpen(true)}
        >
          <div>
            <strong>{selectedPayment.label}</strong>
            <p className="meta-line">{selectedPayment.hint}</p>
          </div>
          <span className="muted">Change</span>
        </button>
      </div>

      <div className="surface-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPinIcon width={18} height={18} />
          <strong>Pickup at The Exchange TRX</strong>
        </div>
        <p className="meta-line">
          L1.40, The Exchange TRX, Kuala Lumpur · Open daily 10:00–22:00 MYT. No appointment time selection required at checkout.
        </p>
      </div>

      <div className="surface-block">
        <h3>Order Summary</h3>
        {items.map((item) => (
          <div className="list-row" key={item.id} style={{ paddingBlock: 8 }}>
            <div>
              <span>
                {item.title} × {item.quantity}
              </span>
              {(item.color || item.size) && (
                <p className="meta-line">{[item.color, item.size].filter(Boolean).join(' · ')}</p>
              )}
            </div>
            <span className="tabular">{formatMYR(item.unitPrice * item.quantity)}</span>
          </div>
        ))}
        <hr className="divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem' }}>
          <strong>Estimated Total</strong>
          <strong className="tabular">{formatMYR(subtotal)}</strong>
        </div>
      </div>

      <BottomSheet
        open={paymentSheetOpen}
        title="Select Payment Method"
        onClose={() => setPaymentSheetOpen(false)}
      >
        <div className="action-sheet-list">
          {PAYMENT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`btn btn-full ${paymentMethod === option.value ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '12px 14px', whiteSpace: 'normal', textAlign: 'left' }}
              onClick={() => {
                setPaymentMethod(option.value);
                setPaymentSheetOpen(false);
              }}
            >
              <span>{option.label}</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 400, opacity: 0.85 }}>{option.hint}</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
