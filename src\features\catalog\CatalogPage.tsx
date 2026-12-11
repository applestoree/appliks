import { useProducts } from './use-products';

export function CatalogPage() {
  const { products, loading, error } = useProducts();

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Single store</p>
        <h1>Katalog produk</h1>
        <p className="muted">Produk terbaru dari toko kami.</p>
      </header>

      {loading && <p role="status">Memuat produk…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && products.length === 0 && <p>Belum ada produk.</p>}

      <section className="product-grid" aria-label="Daftar produk">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            {product.image_link && (
              <img src={product.image_link} alt={product.title} loading="lazy" />
            )}
            <div className="product-info">
              <h2>{product.title}</h2>
              <p className="muted">
                {[product.size, product.color].filter(Boolean).join(' · ')}
              </p>
              <p className="price">
                {new Intl.NumberFormat('ms-MY', {
                  style: 'currency',
                  currency: product.currency || 'MYR',
                  maximumFractionDigits: 2,
                }).format(product.sale_price ?? product.price)}
              </p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
