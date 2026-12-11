import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { formatMYR } from '../catalog/catalog.utils';
import { fetchOrderWithItems } from './orders.service';
import { useOrders } from './use-orders';

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ');
}

export function OrdersPage() {
  usePageShell({ title: 'Orders', showBack: false, primaryAction: null });

  const navigate = useNavigate();
  const { orders } = useOrders();

  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupToken, setLookupToken] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);

  const readyOrders = orders.filter((order) => order.orderStatus === 'ready_for_pickup');

  function handleGuestLookup(event: FormEvent) {
    event.preventDefault();
    setLookupError(null);
    const found = fetchOrderWithItems({
      orderId: lookupOrderId.trim(),
      guestToken: lookupToken.trim() || null,
    });
    if (!found) {
      setLookupError('Order not found in this browser or access code does not match.');
      return;
    }
    const tokenParam = lookupToken.trim()
      ? `?token=${encodeURIComponent(lookupToken.trim())}`
      : '';
    navigate(`/orders/${encodeURIComponent(found.order.orderId)}${tokenParam}`);
  }

  return (
    <div className="padded section-stack">
      <div>
        <h2>Guest Orders</h2>
        <p className="meta-line">
          Pickup orders saved locally in this browser.
        </p>
      </div>

      {readyOrders.length > 0 && (
        <div className="notice notice-success" role="status">
          <strong>Ready for Pickup:</strong> {readyOrders.map((o) => o.orderId).join(', ')}. Collect at L1.40, The Exchange TRX within 24 hours.
        </div>
      )}

      {orders.length === 0 ? (
        <div className="surface-block">
          <p className="muted">No orders placed yet.</p>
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

      <form className="surface-block" onSubmit={handleGuestLookup}>
        <h3>Find Saved Order</h3>
        <p className="meta-line">
          Enter your Order ID (and optional Guest Access Code) to jump directly to an order saved on this browser.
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
          <label htmlFor="lookup-token">Guest Access Code (optional)</label>
          <input
            id="lookup-token"
            type="text"
            value={lookupToken}
            onChange={(e) => setLookupToken(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-secondary btn-full">
          View Order
        </button>
      </form>
    </div>
  );
}
