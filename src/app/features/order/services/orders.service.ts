import { CreateOrderPayload, OrderDocument } from '@features/order/models/order.model';
import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
