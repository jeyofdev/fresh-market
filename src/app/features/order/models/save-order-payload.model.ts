import { OrderItemPayload } from '@features/order/models/order.model';
import { OrderPaymentPayload } from '@features/order/models/order-payment-payload.model';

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
