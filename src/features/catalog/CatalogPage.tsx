import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageShell } from '../../components/layout/AppLayout';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { MapPinIcon, SearchIcon, SlidersIcon, SortIcon } from '../../components/ui/Icons';
import {
  extractCatalogFacets,
  filterAndSortProducts,
  type SortOption,
} from './catalog.utils';
import { ProductCard } from './components/ProductCard';
import { useProducts } from './use-products';

const SORT_LABELS: Record<SortOption, string> = {
  featured: 'Featured',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  newest: 'Newest',
};

export function CatalogPage() {
  usePageShell({ title: 'Storefront', showBack: false, primaryAction: null });

  const { products, loading, error, reload } = useProducts();
  const [productType, setProductType] = useState('');
  const [brand, setBrand] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const facets = useMemo(() => extractCatalogFacets(products), [products]);
  const visibleProducts = useMemo(
    () => filterAndSortProducts(products, { search: '', productType, brand, sort }),
    [products, productType, brand, sort],
  );

  const activeFilterCount = (productType ? 1 : 0) + (brand ? 1 : 0);

  return (
    <div>
      <section className="hero-block">
        <p className="hero-kicker">Store Pickup · Kuala Lumpur</p>
        <h2 className="hero-title">Curated devices and accessories</h2>
        <p className="hero-sub">
          Order online and collect at The Exchange TRX, L1.40. Open daily 10:00–22:00 MYT.
        </p>
      </section>

      <div className="toolbar-row">
        <Link to="/search" className="search-input-wrap" style={{ textDecoration: 'none' }}>
          <SearchIcon width={18} height={18} />
          <span className="muted">Search catalog…</span>
        </Link>
        <button
          type="button"
          className="btn btn-secondary"
          aria-label="Filter products"
          onClick={() => setFilterSheetOpen(true)}
        >
          <SlidersIcon width={17} height={17} />
          <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          aria-label="Sort products"
          onClick={() => setSortSheetOpen(true)}
        >
          <SortIcon width={17} height={17} />
          <span>Sort</span>
        </button>
      </div>

      {facets.productTypes.length > 0 && (
        <div className="filter-bar" role="region" aria-label="Product categories">
          <button
            type="button"
            className={productType === '' ? 'seg-btn active' : 'seg-btn'}
            onClick={() => setProductType('')}
          >
            All
          </button>
          {facets.productTypes.map((category) => (
            <button
              key={category}
              type="button"
              className={productType === category ? 'seg-btn active' : 'seg-btn'}
              onClick={() => setProductType(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="skeleton-grid" role="status" aria-label="Loading products">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      )}

      {error && (
        <div className="padded">
          <div className="notice notice-error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-secondary" style={{ marginTop: 10 }} onClick={reload}>
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && visibleProducts.length === 0 && (
        <div className="empty-state">
          <p className="muted">No products match your current filters.</p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setProductType('');
                setBrand('');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && visibleProducts.length > 0 && (
        <section className="catalog-grid" aria-label="Product catalog">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}

      <div className="padded" style={{ paddingTop: 4 }}>
        <div className="surface-block">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPinIcon width={18} height={18} />
            <strong>Pickup Location</strong>
          </div>
          <p className="meta-line">
            L1.40, The Exchange TRX, Persiaran TRX, Tun Razak Exchange, 55188 Kuala Lumpur, Malaysia
          </p>
          <p className="meta-line">Operating hours: Every day, 10:00–22:00 MYT</p>
        </div>
      </div>

      <BottomSheet
        open={filterSheetOpen}
        title="Filter Catalog"
        onClose={() => setFilterSheetOpen(false)}
        footer={
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => {
                setProductType('');
                setBrand('');
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={() => setFilterSheetOpen(false)}
            >
              Show {visibleProducts.length} Items
            </button>
          </div>
        }
      >
        {facets.productTypes.length > 0 && (
          <div>
            <p className="field-label" style={{ marginBottom: 8 }}>
              Category
            </p>
            <div className="variant-options">
              <button
                type="button"
                className={productType === '' ? 'seg-btn active' : 'seg-btn'}
                onClick={() => setProductType('')}
              >
                All Categories
              </button>
              {facets.productTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={productType === type ? 'seg-btn active' : 'seg-btn'}
                  onClick={() => setProductType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        )}

        {facets.brands.length > 0 && (
          <div>
            <p className="field-label" style={{ marginBottom: 8 }}>
              Brand
            </p>
            <div className="variant-options">
              <button
                type="button"
                className={brand === '' ? 'seg-btn active' : 'seg-btn'}
                onClick={() => setBrand('')}
              >
                All Brands
              </button>
              {facets.brands.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={brand === item ? 'seg-btn active' : 'seg-btn'}
                  onClick={() => setBrand(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </BottomSheet>

      <BottomSheet open={sortSheetOpen} title="Sort Products" onClose={() => setSortSheetOpen(false)}>
        <div className="action-sheet-list">
          {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
            <button
              key={option}
              type="button"
              className={`btn btn-full ${sort === option ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setSort(option);
                setSortSheetOpen(false);
              }}
            >
              {SORT_LABELS[option]}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
