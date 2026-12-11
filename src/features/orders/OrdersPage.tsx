import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { useAuth } from '../auth/auth-context';
import { formatMYR } from '../catalog/catalog.utils';
import {
  fetchOrderWithItems,
  saveStoredGuestOrderRef,
} from './orders.service';
import { useOrders } from './use-orders';

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ');
}

export function OrdersPage() {
  usePageShell({ title: 'Orders', showBack: false, primaryAction: null });

  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, loading, error } = useOrders();

  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupToken, setLookupToken] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  const readyOrders = orders.filter((order) => order.orderStatus === 'ready_for_pickup');

  async function handleGuestLookup(event: FormEvent) {
    event.preventDefault();
    setLookupError(null);
    setLookingUp(true);
    try {
      const found = await fetchOrderWithItems({
        orderId: lookupOrderId.trim(),
        uid: null,
        guestToken: lookupToken.trim(),
      });
      if (!found) {
        setLookupError('Order not found or access code does not match.');
        return;
      }
      saveStoredGuestOrderRef({
        orderId: found.order.orderId,
        guestToken: lookupToken.trim(),
        createdAtMs: found.order.createdAtMs || Date.now(),
      });
      navigate(
        `/orders/${encodeURIComponent(found.order.orderId)}?token=${encodeURIComponent(lookupToken.trim())}`,
      );
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to verify guest order.');
    } finally {
      setLookingUp(false);
    }
  }

  return (
    <div className="padded section-stack">
      <div>
        <h2>{user ? 'Your Orders' : 'Guest Orders'}</h2>
        <p className="meta-line">
          {user
            ? 'Orders linked to your signed-in account.'
            : 'Orders placed on this browser or unlocked with your guest access code.'}
        </p>
      </div>

      {readyOrders.length > 0 && (
        <div className="notice notice-success" role="status">
          <strong>Ready for Pickup:</strong> {readyOrders.map((o) => o.orderId).join(', ')}. Collect at L1.40, The Exchange TRX within 24 hours.
        </div>
      )}

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted" role="status">
          Loading orders…
        </p>
      ) : orders.length === 0 ? (
        <div className="surface-block">
          <p className="muted">No orders found yet.</p>
          <Link to="/" className="btn btn-primary">
            Browse Store
          </Link>
        </div>
      ) : (
        <div className="section-stack" style={{ gap: 12 }}>
          {orders.map((order) => {
            const detailUrl = order.guestToken
              ? `/orders/${encodeURIComponent(order.orderId)}?token=${encodeURIComponent(order.guestToken)}`
              : `/orders/${encodeURIComponent(order.orderId)}`;
            return (
              <Link
                key={order.orderId}
                to={detailUrl}
                className="surface-block"
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <strong>{order.orderId}</strong>
                  <strong className="tabular">{formatMYR(order.total, order.currency)}</strong>
                </div>
                <p className="meta-line">
                  Order: {formatStatusLabel(order.orderStatus)} · Payment: {formatStatusLabel(order.paymentStatus)} · {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {!user && (
        <form className="surface-block" onSubmit={(e) => void handleGuestLookup(e)}>
          <h3>Find a Guest Order</h3>
          <p className="meta-line">
            Both your Order ID and Guest Access Code are required to view an order.
          </p>
          {lookupError && (
            <p className="notice notice-error" role="alert">
              {lookupError}
            </p>
          )}
          <div className="field">
            <label htmlFor="lookup-order-id">Order ID</label>
            <input
              id="lookup-order-id"
              type="text"
              required
              placeholder="ord_..."
              value={lookupOrderId}
              onChange={(e) => setLookupOrderId(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="lookup-token">Guest Access Code</label>
            <input
              id="lookup-token"
              type="text"
              required
              minLength={24}
              value={lookupToken}
              onChange={(e) => setLookupToken(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-secondary btn-full" disabled={lookingUp}>
            {lookingUp ? 'Checking…' : 'View Order'}
          </button>
        </form>
      )}
    </div>
  );
}
