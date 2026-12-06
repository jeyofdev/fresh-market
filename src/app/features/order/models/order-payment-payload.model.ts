import { OrderPaymentPayloadProvider, OrderPaymentPayloadStatus } from '@shared/types/type';

export interface OrderPaymentPayload {
  provider: OrderPaymentPayloadProvider;
  paymentMethodId: string | null;
  brand: string;
  last4: string;
  status: OrderPaymentPayloadStatus;
}
