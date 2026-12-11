import { useCallback, useEffect, useState } from 'react';
import { getProducts } from './catalog.service';
import type { Product } from './catalog.types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    getProducts(controller.signal)
      .then(setProducts)
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'Unable to load catalog.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [reloadKey]);

  return { products, loading, error, reload };
}
