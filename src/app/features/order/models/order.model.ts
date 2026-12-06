export interface OrderItemPayload {
  productId: string;
  title: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderPaymentPayload {
  provider: 'stripe-simulated';
  paymentMethodId: string | null;
  brand: string;
  last4: string;
  status: 'SUCCEEDED_TEST';
}

export interface CreateOrderPayload {
  userId: string | number;
  userEmail?: string;
  items: OrderItemPayload[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: OrderPaymentPayload;
  createdAt: string;
}

export interface OrderDocument extends CreateOrderPayload {
  id: string;
}
