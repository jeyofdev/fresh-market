import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private readonly httpClient = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:3001/api/payments';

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
