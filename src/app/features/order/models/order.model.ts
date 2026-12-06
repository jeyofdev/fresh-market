import { OrderPaymentPayloadProvider, OrderPaymentPayloadStatus } from '@shared/types/type';

import { CartItem } from '@features/cart/model/cart-item-model';

export interface OrderItemPayload extends Pick<CartItem, 'title' | 'quantity'> {
  productId: string;
  unitPrice: number;
}


