import { Injectable, inject } from '@angular/core';

import { CreateOrderPayload } from '@features/order/models/save-order-payload.model';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderDocument } from '@features/order/models/order-document.model';
import { environment } from '@environments/environment';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly httpClient = inject(HttpClient);
  private readonly BASE_URL = environment.apiUrl;

  createOrder(payload: CreateOrderPayload): Observable<OrderDocument> {
    return this.httpClient.post<OrderDocument>(`${this.BASE_URL}/orders`, payload);
  }

  findByUserId(userId: string | number): Observable<OrderDocument[]> {
    return this.httpClient.get<OrderDocument[]>(
      `${this.BASE_URL}/orders?userId=${encodeURIComponent(String(userId))}`,
    );
  }

  updatePaymentDescription(
    paymentIntentId: string,
    description: string,
  ): Observable<{ success: boolean }> {
    return this.httpClient.patch<{ success: boolean }>(`${this.BASE_URL}/update-description`, {
      paymentIntentId,
      description,
    });
  }
}
