import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context';
import {
  cancelCustomerOrder,
  fetchAuthorizedGuestOrders,
  subscribeToOrders,
  type OrderRecord,
} from './orders.service';

export function useOrders() {
  const { user, authReady } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uid = user?.uid ?? null;

  const refreshGuestOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const guestList = await fetchAuthorizedGuestOrders();
      setOrders(guestList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load guest orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;

    if (!uid) {
      void refreshGuestOrders();
      return;
    }

    setLoading(true);
    setError(null);
    const unsubscribe = subscribeToOrders(
      uid,
      (nextOrders) => {
        setOrders(nextOrders);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [authReady, uid, refreshGuestOrders]);

  const cancelOrder = useCallback(
    async (orderId: string, guestToken?: string | null) => {
      setError(null);
      await cancelCustomerOrder({ orderId, guestToken });
      if (!uid) {
        await refreshGuestOrders();
      }
    },
    [uid, refreshGuestOrders],
  );

  return {
    orders,
    loading,
    error,
    cancelOrder,
    refreshGuestOrders,
  };
}
