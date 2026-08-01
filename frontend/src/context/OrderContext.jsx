import {
  createContext,
  useContext,
  useState,
} from 'react';

import {
  createOrderRequest,
  getOrders,
} from '../services/orderService';

const OrderContext = createContext();

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState([]);

  const [isCreatingOrder, setIsCreatingOrder] =
    useState(false);

  const [isLoadingOrders, setIsLoadingOrders] =
    useState(false);

  const [ordersError, setOrdersError] =
    useState('');

  async function createOrder(orderData) {
    try {
      setIsCreatingOrder(true);
      setOrdersError('');

      const createdOrder =
        await createOrderRequest(orderData);

      const newOrder = {
        ...orderData,
        ...createdOrder,
        createdAt: new Date().toISOString(),
        status: 'Preparing',
      };

      setOrders((currentOrders) => [
        newOrder,
        ...currentOrders,
      ]);

      return newOrder;
    } catch (error) {
      setOrdersError(
        error.message || 'Could not create the order.'
      );

      throw error;
    } finally {
      setIsCreatingOrder(false);
    }
  }

  async function loadOrders(userId) {
    if (!userId) {
      setOrders([]);
      return;
    }

    try {
      setIsLoadingOrders(true);
      setOrdersError('');

      const databaseOrders = await getOrders(userId);

      const formattedOrders = databaseOrders.map(
        (order) => ({
          id: Number(order.id),

          orderNumber: order.order_number,

          createdAt: order.created_at,

          status: order.order_status,

          paymentStatus: order.payment_status,

          paymentMethod: order.payment_method,

          customer: {
            name: order.customer_name,
            email: order.customer_email,
            phone: order.customer_phone,
            address: order.delivery_address,
          },

          subtotal: Number(order.subtotal),

          deliveryFee: Number(order.delivery_fee),

          total: Number(order.total_amount),

          notes: order.notes,

          items: order.items.map((item) => ({
            id: Number(item.id),

            foodId: Number(item.food_id),

            name: item.food_name,

            image: item.image,

            price: Number(item.unit_price),

            quantity: Number(item.quantity),

            lineTotal: Number(item.line_total),
          })),
        })
      );

      setOrders(formattedOrders);
    } catch (error) {
      console.error('Load orders error:', error);

      setOrders([]);
      setOrdersError(
        error.message || 'Could not load your orders.'
      );
    } finally {
      setIsLoadingOrders(false);
    }
  }

  function clearOrders() {
    setOrders([]);
  }

  const value = {
    orders,
    createOrder,
    loadOrders,
    clearOrders,
    isCreatingOrder,
    isLoadingOrders,
    ordersError,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error(
      'useOrders must be used inside OrderProvider'
    );
  }

  return context;
}