import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { HttpClient } from '@angular/common/http';
import { Product } from '@app/model/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private httpClient: HttpClient = inject(HttpClient);
  private BASE_URL = 'http://localhost:3000';

  findAll(): Observable<Product[]> {
    return this.httpClient
      .get<Product[]>(`${this.BASE_URL}/products`)
      .pipe(map((products) => products));
  }

  findById(productId: string): Observable<Product> {
    return this.httpClient
      .get<Product>(`${this.BASE_URL}/products/${productId}`)
      .pipe(map((product) => product));
  }
}
