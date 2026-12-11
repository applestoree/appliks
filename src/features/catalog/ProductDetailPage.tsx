import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { MapPinIcon } from '../../components/ui/Icons';
import { Stepper } from '../../components/ui/Stepper';
import { useCart } from '../cart/use-cart';
import {
  formatMYR,
  getEffectivePrice,
  getProductImages,
  getVariantGroupProducts,
  hasActiveSalePrice,
} from './catalog.utils';
import { useProducts } from './use-products';

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { products, loading, error } = useProducts();
  const { addItem } = useCart();

  const decodedId = productId ? decodeURIComponent(productId) : '';
  const product = useMemo(
    () => products.find((item) => item.id === decodedId) ?? null,
    [products, decodedId],
  );
  const variants = useMemo(
    () => (product ? getVariantGroupProducts(products, product) : []),
    [products, product],
  );
  const images = useMemo(() => (product ? getProductImages(product) : []), [product]);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [quantity, setQuantity] = useState(1);
  const [variantSheetOpen, setVariantSheetOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedImageIndex(0);
    setFailedImages({});
    setQuantity(1);
    setFeedback(null);
    setAddError(null);
  }, [decodedId]);

  const effectivePrice = product ? getEffectivePrice(product) : 0;

  const handleAddToBag = useCallback(async () => {
    if (!product) return;
    setAdding(true);
    setFeedback(null);
    setAddError(null);
    try {
      await addItem(product, quantity);
      setFeedback(`Added ${quantity} × ${product.title} to your bag.`);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Unable to add item to bag.');
    } finally {
      setAdding(false);
    }
  }, [addItem, product, quantity]);

  usePageShell({
    title: product?.title || 'Product Details',
    showBack: true,
    backTo: '/',
    primaryAction: product
      ? {
          label: `Add to Bag · ${formatMYR(effectivePrice * quantity, product.currency)}`,
          loading: adding,
          onClick: () => void handleAddToBag(),
        }
      : null,
  });

  if (loading) {
    return (
      <div className="padded">
        <p className="muted" role="status">
          Loading product details…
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

  if (!product) {
    return (
      <div className="empty-state">
        <h2>Product not found</h2>
        <p className="muted">This item may no longer be listed in the catalog.</p>
        <Link to="/" className="btn btn-primary">
          Back to Store
        </Link>
      </div>
    );
  }

  const activeImage = images[selectedImageIndex] ?? null;
  const activeImageFailed = Boolean(failedImages[selectedImageIndex]);

  return (
    <div>
      <section className="pdp-gallery" aria-label="Product images">
        {activeImage && !activeImageFailed ? (
          <img
            src={activeImage}
            alt={product.title}
            className="pdp-main-img"
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, [selectedImageIndex]: true }))}
          />
        ) : (
          <div className="media-fallback" style={{ aspectRatio: '4 / 3' }}>
            <span>{product.brand || product.title}</span>
          </div>
        )}

        {images.length > 1 && (
          <div className="pdp-thumbs">
            {images.map((url, idx) => (
              <button
                key={url}
                type="button"
                className={idx === selectedImageIndex ? 'thumb-btn active' : 'thumb-btn'}
                aria-label={`View image ${idx + 1}`}
                onClick={() => setSelectedImageIndex(idx)}
              >
                <img src={url} alt="" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="pdp-info">
        {(product.brand || product.product_type) && (
          <p className="meta-line">
            {[product.brand, product.product_type].filter(Boolean).join(' · ')}
          </p>
        )}

        <h2 className="pdp-title">{product.title}</h2>

        <div className="price-row">
          <span className="pdp-price">{formatMYR(effectivePrice, product.currency)}</span>
          {hasActiveSalePrice(product) && (
            <span className="price-strike">{formatMYR(product.price, product.currency)}</span>
          )}
        </div>

        {feedback && (
          <div className="notice notice-success" role="status">
            <p>{feedback}</p>
            <Link to="/cart" className="btn btn-secondary" style={{ marginTop: 10 }}>
              View Bag
            </Link>
          </div>
        )}

        {addError && (
          <p className="notice notice-error" role="alert">
            {addError}
          </p>
        )}

        <hr className="divider" />

        {variants.length > 1 ? (
          <div>
            <p className="field-label" style={{ marginBottom: 8 }}>
              Variant
            </p>
            <button
              type="button"
              className="variant-row"
              onClick={() => setVariantSheetOpen(true)}
            >
              <span>{[product.color, product.size].filter(Boolean).join(' · ') || product.title}</span>
              <span className="muted">Change</span>
            </button>
          </div>
        ) : (
          (product.color || product.size) && (
            <p className="meta-line">
              Selected option: {[product.color, product.size].filter(Boolean).join(' · ')}
            </p>
          )
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="field-label">Quantity</span>
          <Stepper value={quantity} min={1} max={99} label="quantity" onChange={setQuantity} />
        </div>

        {product.description && (
          <>
            <hr className="divider" />
            <div>
              <p className="field-label" style={{ marginBottom: 6 }}>
                Details
              </p>
              <p className="muted" style={{ lineHeight: 1.55, fontSize: '0.94rem' }}>
                {product.description}
              </p>
            </div>
          </>
        )}

        <hr className="divider" />

        <div className="surface-block">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPinIcon width={18} height={18} />
            <strong>Store Pickup Only</strong>
          </div>
          <p className="meta-line">
            L1.40, The Exchange TRX, Kuala Lumpur · Open daily 10:00–22:00 MYT
          </p>
        </div>
      </div>

      <BottomSheet
        open={variantSheetOpen}
        title="Select Variant"
        onClose={() => setVariantSheetOpen(false)}
      >
        <div className="action-sheet-list">
          {variants.map((variant) => {
            const label = [variant.color, variant.size].filter(Boolean).join(' · ') || variant.title;
            const selected = variant.id === product.id;
            return (
              <button
                key={variant.id}
                type="button"
                className={`btn btn-full ${selected ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setVariantSheetOpen(false);
                  if (!selected) {
                    navigate(`/products/${encodeURIComponent(variant.id)}`, { replace: true });
                  }
                }}
              >
                {label} · {formatMYR(getEffectivePrice(variant), variant.currency)}
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </div>
  );
}
