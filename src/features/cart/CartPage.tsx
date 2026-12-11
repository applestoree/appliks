import { Link, useNavigate } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { Stepper } from '../../components/ui/Stepper';
import { formatMYR } from '../catalog/catalog.utils';
import { useCart } from './use-cart';

export function CartPage() {
  const navigate = useNavigate();
  const { items, loading, error, subtotal, itemCount, setQuantity, removeItem } = useCart();

  usePageShell({
    title: 'Bag',
    showBack: false,
    primaryAction:
      items.length > 0
        ? {
            label: `Checkout · ${formatMYR(subtotal)}`,
            onClick: () => navigate('/checkout'),
          }
        : null,
  });

  if (loading) {
    return (
      <div className="padded">
        <p className="muted" role="status">
          Loading your bag…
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

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your bag is empty</h2>
        <p className="muted">Browse the catalog to add devices or accessories for store pickup.</p>
        <Link to="/" className="btn btn-primary">
          Browse Store
        </Link>
      </div>
    );
  }

  return (
    <div className="padded section-stack">
      <div>
        <h2>Shopping Bag</h2>
        <p className="meta-line">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · Pickup at The Exchange TRX
        </p>
      </div>

      <div className="surface-block" style={{ paddingBlock: 4 }}>
        {items.map((item) => (
          <div className="list-row" key={item.id}>
            <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 0 }}>
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="cart-thumb"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="cart-thumb media-fallback" />
              )}
              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Link
                  to={`/products/${encodeURIComponent(item.productId)}`}
                  style={{ fontWeight: 600, color: 'inherit', textDecoration: 'none' }}
                >
                  {item.title}
                </Link>
                {(item.color || item.size) && (
                  <p className="meta-line">{[item.color, item.size].filter(Boolean).join(' · ')}</p>
                )}
                <p className="price-main tabular">{formatMYR(item.unitPrice * item.quantity)}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                  <Stepper
                    value={item.quantity}
                    min={1}
                    max={99}
                    label={item.title}
                    onChange={(next) => void setQuantity(item.id, next)}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ minHeight: 44, paddingInline: 8 }}
                    onClick={() => void removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="surface-block">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="muted">Subtotal</span>
          <strong className="tabular">{formatMYR(subtotal)}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="muted">Pickup</span>
          <span>Free · The Exchange TRX</span>
        </div>
        <hr className="divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem' }}>
          <strong>Total</strong>
          <strong className="tabular">{formatMYR(subtotal)}</strong>
        </div>
      </div>
    </div>
  );
}
