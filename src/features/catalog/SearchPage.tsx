import { useMemo, useState } from 'react';
import { usePageShell } from '../../components/layout/AppLayout';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { CloseIcon, SearchIcon, SortIcon } from '../../components/ui/Icons';
import { filterAndSortProducts, type SortOption } from './catalog.utils';
import { ProductCard } from './components/ProductCard';
import { useProducts } from './use-products';

const SORT_LABELS: Record<SortOption, string> = {
  featured: 'Featured',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  newest: 'Newest',
};

export function SearchPage() {
  usePageShell({ title: 'Search', showBack: false, primaryAction: null });

  const { products, loading, error } = useProducts();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [sortOpen, setSortOpen] = useState(false);

  const results = useMemo(
    () => filterAndSortProducts(products, { search, productType: '', brand: '', sort }),
    [products, search, sort],
  );

  return (
    <div>
      <div className="toolbar-row">
        <div className="search-input-wrap">
          <SearchIcon width={18} height={18} />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search by name, brand, color, or size"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          {search && (
            <button
              type="button"
              className="icon-btn"
              aria-label="Clear search"
              onClick={() => setSearch('')}
            >
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          aria-label="Sort search results"
          onClick={() => setSortOpen(true)}
        >
          <SortIcon width={17} height={17} />
        </button>
      </div>

      <div className="padded" style={{ paddingBottom: 0 }}>
        <p className="meta-line">
          {loading
            ? 'Loading catalog…'
            : `${results.length} ${results.length === 1 ? 'product' : 'products'} · Sorted by ${SORT_LABELS[sort]}`}
        </p>
      </div>

      {error && (
        <div className="padded">
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && results.length === 0 && (
        <div className="empty-state">
          <p className="muted">No matching products found for “{search}”.</p>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <section className="catalog-grid" aria-label="Search results">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}

      <BottomSheet open={sortOpen} title="Sort Results" onClose={() => setSortOpen(false)}>
        <div className="action-sheet-list">
          {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
            <button
              key={option}
              type="button"
              className={`btn btn-full ${sort === option ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setSort(option);
                setSortOpen(false);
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
