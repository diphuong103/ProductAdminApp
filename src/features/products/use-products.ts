import { useCallback, useEffect, useState } from 'react';

import { listProducts } from '@/services/products.service';
import type { ProductRecord } from '@/types/product';

export function useProducts() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProducts();
      setProducts(data);
      return data;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không tải được danh sách sản phẩm.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listProducts()
      .then((data) => {
        if (active) {
          setProducts(data);
          setLoading(false);
        }
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Không tải được danh sách sản phẩm.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshProducts = useCallback(async () => {
    await refresh();
  }, [refresh]);
  return { products, loading, error, refresh: refreshProducts };
}
