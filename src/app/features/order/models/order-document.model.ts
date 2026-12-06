import { CreateOrderPayload } from '@features/order/models/save-order-payload.model';

export interface OrderDocument extends CreateOrderPayload {
  id: string;
}
