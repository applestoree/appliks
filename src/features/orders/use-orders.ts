import { useCallback, useEffect, useState } from 'react';
import {
  cancelCustomerOrder,
  fetchLocalGuestOrders,
  GUEST_ORDERS_EVENT,
  type OrderRecord,
} from './orders.service';

export function useOrders() {
  const [orders, setOrders] = useState<OrderRecord[]>(() => fetchLocalGuestOrders());

  const refreshOrders = useCallback(() => {
    setOrders(fetchLocalGuestOrders());
  }, []);

  useEffect(() => {
    const handleSync = () => setOrders(fetchLocalGuestOrders());
    window.addEventListener(GUEST_ORDERS_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(GUEST_ORDERS_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const cancelOrder = useCallback(
    async (orderId: string, guestToken?: string | null) => {
      cancelCustomerOrder({ orderId, guestToken });
      refreshOrders();
    },
    [refreshOrders],
  );

  return {
    orders,
    loading: false,
    error: null as string | null,
    cancelOrder,
    refreshOrders,
  };
}
