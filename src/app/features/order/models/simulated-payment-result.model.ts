export interface SimulatedPaymentResult {
  success: boolean;
  last4: string;
  brand: string;
  paymentMethodId?: string;
  paymentIntentId?: string;
  message?: string;
}
