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

const HIDDEN_ORDERS_STORAGE_KEY =
  'foodieHubHiddenOrders';

function getHiddenOrdersKey(userId) {
  return `${HIDDEN_ORDERS_STORAGE_KEY}_${userId}`;
}

function readHiddenOrderIds(userId) {
  if (!userId) {
    return [];
  }

  try {
    const savedIds = localStorage.getItem(
      getHiddenOrdersKey(userId)
    );

    if (!savedIds) {
      return [];
    }

    const parsedIds = JSON.parse(savedIds);

    if (!Array.isArray(parsedIds)) {
      return [];
    }

    return parsedIds.map((id) =>
      Number(id)
    );
  } catch (error) {
    console.error(
      'Could not read hidden order IDs:',
      error
    );

    return [];
  }
}

function saveHiddenOrderIds(
  userId,
  orderIds
) {
  if (!userId) {
    return;
  }

  localStorage.setItem(
    getHiddenOrdersKey(userId),
    JSON.stringify(orderIds)
  );
}

export function OrderProvider({
  children,
}) {
  const [orders, setOrders] =
    useState([]);

  const [
    isCreatingOrder,
    setIsCreatingOrder,
  ] = useState(false);

  const [
    isLoadingOrders,
    setIsLoadingOrders,
  ] = useState(false);

  const [
    ordersError,
    setOrdersError,
  ] = useState('');

  const [
    currentUserId,
    setCurrentUserId,
  ] = useState(null);

  const [
    hasHiddenOrders,
    setHasHiddenOrders,
  ] = useState(false);

  async function createOrder(orderData) {
    try {
      setIsCreatingOrder(true);
      setOrdersError('');

      const createdOrder =
        await createOrderRequest(
          orderData
        );

      const newOrder = {
        ...orderData,
        ...createdOrder,
        id: Number(createdOrder.id),
        createdAt:
          new Date().toISOString(),
        status: 'Preparing',
      };

      setOrders((currentOrders) => [
        newOrder,
        ...currentOrders,
      ]);

      return newOrder;
    } catch (error) {
      setOrdersError(
        error.message ||
          'Could not create the order.'
      );

      throw error;
    } finally {
      setIsCreatingOrder(false);
    }
  }

  async function loadOrders(userId) {
    if (!userId) {
      setOrders([]);
      setCurrentUserId(null);
      setHasHiddenOrders(false);
      return;
    }

    try {
      setIsLoadingOrders(true);
      setOrdersError('');
      setCurrentUserId(
        Number(userId)
      );

      const databaseOrders =
        await getOrders(userId);

      const formattedOrders =
        databaseOrders.map(
          (order) => ({
            id: Number(order.id),

            orderNumber:
              order.order_number,

            createdAt:
              order.created_at,

            status:
              order.order_status,

            paymentStatus:
              order.payment_status,

            paymentMethod:
              order.payment_method,

            customer: {
              name:
                order.customer_name,

              email:
                order.customer_email,

              phone:
                order.customer_phone,

              address:
                order.delivery_address,
            },

            subtotal:
              Number(order.subtotal),

            deliveryFee:
              Number(
                order.delivery_fee
              ),

            total:
              Number(
                order.total_amount
              ),

            notes: order.notes,

            items: Array.isArray(
              order.items
            )
              ? order.items.map(
                  (item) => ({
                    id: Number(
                      item.id
                    ),

                    foodId: Number(
                      item.food_id
                    ),

                    name:
                      item.food_name,

                    image:
                      item.image,

                    price: Number(
                      item.unit_price
                    ),

                    quantity: Number(
                      item.quantity
                    ),

                    lineTotal: Number(
                      item.line_total
                    ),
                  })
                )
              : [],
          })
        );

      const hiddenOrderIds =
        readHiddenOrderIds(userId);

      const visibleOrders =
        formattedOrders.filter(
          (order) =>
            !hiddenOrderIds.includes(
              Number(order.id)
            )
        );

      setOrders(visibleOrders);

      setHasHiddenOrders(
        hiddenOrderIds.length > 0
      );
    } catch (error) {
      console.error(
        'Load orders error:',
        error
      );

      setOrders([]);

      setOrdersError(
        error.message ||
          'Could not load your orders.'
      );
    } finally {
      setIsLoadingOrders(false);
    }
  }

  function clearOrders(userId) {
    const resolvedUserId =
      Number(
        userId || currentUserId
      );

    if (!resolvedUserId) {
      return;
    }

    const existingHiddenIds =
      readHiddenOrderIds(
        resolvedUserId
      );

    const visibleOrderIds =
      orders.map((order) =>
        Number(order.id)
      );

    const updatedHiddenIds = [
      ...new Set([
        ...existingHiddenIds,
        ...visibleOrderIds,
      ]),
    ];

    saveHiddenOrderIds(
      resolvedUserId,
      updatedHiddenIds
    );

    setOrders([]);

    setHasHiddenOrders(
      updatedHiddenIds.length > 0
    );
  }

  async function restoreOrders(userId) {
    const resolvedUserId =
      Number(
        userId || currentUserId
      );

    if (!resolvedUserId) {
      return;
    }

    localStorage.removeItem(
      getHiddenOrdersKey(
        resolvedUserId
      )
    );

    setHasHiddenOrders(false);

    await loadOrders(
      resolvedUserId
    );
  }

  const value = {
    orders,
    createOrder,
    loadOrders,
    clearOrders,
    restoreOrders,
    hasHiddenOrders,
    isCreatingOrder,
    isLoadingOrders,
    ordersError,
  };

  return (
    <OrderContext.Provider
      value={value}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context =
    useContext(OrderContext);

  if (!context) {
    throw new Error(
      'useOrders must be used inside OrderProvider'
    );
  }

  return context;
}