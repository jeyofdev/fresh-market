import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly httpClient = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:3000';

  createOrder(payload: CreateOrderPayload): Observable<OrderDocument> {
    return this.httpClient.post<OrderDocument>(`${this.BASE_URL}/orders`, payload);
  }

  findByUserId(userId: string | number): Observable<OrderDocument[]> {
    return this.httpClient.get<OrderDocument[]>(
      `${this.BASE_URL}/orders?userId=${encodeURIComponent(String(userId))}`,
    );
  }
}
