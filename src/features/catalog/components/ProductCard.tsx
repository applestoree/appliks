import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../catalog.types';
import { formatMYR, getEffectivePrice, hasActiveSalePrice } from '../catalog.utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const effectivePrice = getEffectivePrice(product);
  const onSale = hasActiveSalePrice(product);
  const metaParts = [product.brand, product.color, product.size].filter(Boolean);

  return (
    <Link to={`/products/${encodeURIComponent(product.id)}`} className="product-card">
      <div className="product-media">
        {product.image_link && !imgError ? (
          <img
            src={product.image_link}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="media-fallback">
            <span>{product.brand || 'Product'}</span>
          </div>
        )}
      </div>

      <div className="product-card-body">
        {metaParts.length > 0 && <p className="meta-line">{metaParts.join(' · ')}</p>}
        <h2 className="product-title">{product.title}</h2>
        <div className="price-row">
          <span className="price-main tabular">{formatMYR(effectivePrice, product.currency)}</span>
          {onSale && (
            <span className="price-strike tabular">{formatMYR(product.price, product.currency)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
