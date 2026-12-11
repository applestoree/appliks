import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { ActionSheet } from '../../components/ui/ActionSheet';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { MapPinIcon, MessageIcon } from '../../components/ui/Icons';
import { useAuth } from '../auth/auth-context';
import { formatMYR } from '../catalog/catalog.utils';
import {
  buildWhatsAppOrderUrl,
  cancelCustomerOrder,
  fetchOrderWithItems,
  submitOrderPaymentProof,
  type OrderItemRecord,
  type OrderRecord,
} from './orders.service';

function formatLabel(value: string): string {
  return value.replace(/_/g, ' ');
}

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const guestToken = searchParams.get('token');
  const isNew = searchParams.get('new') === '1';

  const { user, authReady } = useAuth();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [items, setItems] = useState<OrderItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [proofSheetOpen, setProofSheetOpen] = useState(false);
  const [proofRef, setProofRef] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);
  const [proofFeedback, setProofFeedback] = useState<string | null>(null);
  const [cancelSheetOpen, setCancelSheetOpen] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId || !authReady) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchOrderWithItems({
        orderId,
        uid: user?.uid ?? null,
        guestToken,
      });
      if (!result) {
        setOrder(null);
        setItems([]);
      } else {
        setOrder(result.order);
        setItems(result.items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load order.');
    } finally {
      setLoading(false);
    }
  }, [orderId, authReady, user?.uid, guestToken]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  usePageShell({
    title: order?.orderId || 'Order Details',
    showBack: true,
    backTo: '/orders',
    primaryAction: null,
  });

  async function handleSubmitProof(event: FormEvent) {
    event.preventDefault();
    if (!order) return;
    setSubmittingProof(true);
    setError(null);
    setProofFeedback(null);
    try {
      await submitOrderPaymentProof({
        orderId: order.orderId,
        guestToken,
        proofReference: proofRef,
      });
      setProofSheetOpen(false);
      setProofFeedback('Payment reference submitted for manual verification.');
      await loadOrder();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit payment proof.');
    } finally {
      setSubmittingProof(false);
    }
  }

  async function handleCancelOrder() {
    if (!order) return;
    await cancelCustomerOrder({
      orderId: order.orderId,
      guestToken,
    });
    await loadOrder();
  }

  if (!authReady || loading) {
    return (
      <div className="padded">
        <p className="muted" role="status">
          Loading order details…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="padded">
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="empty-state">
        <h2>Order not accessible</h2>
        <p className="muted">
          Sign in to the account that placed this order, or provide a valid guest access code.
        </p>
        <Link to="/orders" className="btn btn-primary">
          Back to Orders
        </Link>
      </div>
    );
  }

  const canSubmitProof =
    order.orderStatus !== 'cancelled' &&
    order.orderStatus !== 'completed' &&
    (order.paymentMethod === 'bank_transfer' || order.paymentMethod === 'duitnow_qr') &&
    (order.paymentStatus === 'unpaid' || order.paymentStatus === 'rejected');

  return (
    <div className="padded section-stack">
      {isNew && (
        <div className="notice notice-success" role="status">
          <strong>Order saved.</strong> Tap Confirm via WhatsApp below, then press <strong>Send</strong> inside WhatsApp to initiate order confirmation.
        </div>
      )}

      {order.orderStatus === 'ready_for_pickup' && (
        <div className="notice notice-success" role="status">
          <strong>Ready for Pickup:</strong> Please collect your order within 24 hours at L1.40, The Exchange TRX (10:00–22:00 MYT).
        </div>
      )}

      {proofFeedback && (
        <p className="notice notice-success" role="status">
          {proofFeedback}
        </p>
      )}

      <div className="surface-block">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h2>{order.orderId}</h2>
          <strong className="tabular">{formatMYR(order.total, order.currency)}</strong>
        </div>
        <p className="meta-line">
          Order status: <strong>{formatLabel(order.orderStatus)}</strong> · Payment status:{' '}
          <strong>{formatLabel(order.paymentStatus)}</strong>
        </p>
        <p className="meta-line">
          Payment method: {formatLabel(order.paymentMethod)} · WhatsApp: {formatLabel(order.whatsappConfirmationStatus)}
        </p>

        {order.guestToken && (
          <div className="notice">
            <strong>Guest Access Code:</strong>{' '}
            <span style={{ wordBreak: 'break-all' }}>{order.guestToken}</span>
            <p className="meta-line" style={{ marginTop: 4 }}>
              Save your Order ID and Guest Access Code to return to this order later.
            </p>
          </div>
        )}

        <a
          className="btn btn-primary btn-full"
          href={buildWhatsAppOrderUrl(order.orderId)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageIcon width={18} height={18} />
          <span>Confirm via WhatsApp</span>
        </a>
        <p className="meta-line">
          Opening WhatsApp prefills your order ID; you must press Send in WhatsApp to confirm.
        </p>
      </div>

      {canSubmitProof && (
        <div className="surface-block">
          <h3>Manual Payment Reference</h3>
          <p className="meta-line">
            For {formatLabel(order.paymentMethod)}, submit your transfer reference ID for store verification. Submitting a reference does not mark payment as verified automatically.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={() => setProofSheetOpen(true)}
          >
            Submit Payment Reference
          </button>
        </div>
      )}

      {order.paymentProofRef && (
        <div className="surface-block">
          <h3>Submitted Payment Reference</h3>
          <p className="meta-line">{order.paymentProofRef}</p>
        </div>
      )}

      <div className="surface-block">
        <h3>Items</h3>
        {items.map((item) => (
          <div className="list-row" key={item.id} style={{ paddingBlock: 10 }}>
            <div>
              <strong>{item.title}</strong>
              <p className="meta-line">
                {[item.color, item.size].filter(Boolean).join(' · ') || 'Standard'} · Qty {item.quantity}
              </p>
            </div>
            <span className="tabular">{formatMYR(item.lineTotal, order.currency)}</span>
          </div>
        ))}
        <hr className="divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <strong>Total</strong>
          <strong className="tabular">{formatMYR(order.total, order.currency)}</strong>
        </div>
      </div>

      <div className="surface-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPinIcon width={18} height={18} />
          <strong>Pickup Details</strong>
        </div>
        <p className="meta-line">
          L1.40, The Exchange TRX, Persiaran TRX, Tun Razak Exchange, 55188 Kuala Lumpur, Malaysia
        </p>
        <p className="meta-line">Open daily 10:00–22:00 MYT</p>
      </div>

      {order.orderStatus === 'pending' && (
        <button
          type="button"
          className="btn btn-danger btn-full"
          onClick={() => setCancelSheetOpen(true)}
        >
          Cancel Pending Order
        </button>
      )}

      <BottomSheet
        open={proofSheetOpen}
        title="Submit Payment Reference"
        onClose={() => setProofSheetOpen(false)}
      >
        <form className="section-stack" onSubmit={(e) => void handleSubmitProof(e)}>
          <div className="field">
            <label htmlFor="proof-ref">Transaction Reference / Note</label>
            <textarea
              id="proof-ref"
              rows={3}
              required
              minLength={3}
              maxLength={500}
              placeholder="e.g. DuitNow Ref #20261211-88921"
              value={proofRef}
              onChange={(e) => setProofRef(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={submittingProof}>
            {submittingProof ? 'Submitting…' : 'Submit for Verification'}
          </button>
        </form>
      </BottomSheet>

      <ActionSheet
        open={cancelSheetOpen}
        title="Order Actions"
        onClose={() => setCancelSheetOpen(false)}
        actions={[
          {
            id: 'cancel-order',
            label: 'Cancel Order',
            destructive: true,
            confirmMessage: `Cancel pending order ${order.orderId}? This cannot be undone.`,
            onSelect: handleCancelOrder,
          },
        ]}
      />
    </div>
  );
}
