import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { HttpClient } from '@angular/common/http';
import { Product } from '@features/product/models/product.model';
import { SaveProduct } from '@features/dashboard/models/save-product.model';
import { environment } from '@environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private httpClient: HttpClient = inject(HttpClient);
  private BASE_URL = environment.apiUrl;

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

  findRelated(currentProductId: string, limit = 3): Observable<Product[]> {
    return this.findAll().pipe(
      map((products) =>
        products.filter((product) => product.id !== currentProductId).slice(0, limit),
      ),
    );
  }

  save(formValue: SaveProduct): Observable<Product> {
    return this.httpClient
      .post<Product>(`${this.BASE_URL}/products`, formValue)
      .pipe(map((product) => product));
  }

  update(productId: string, formValue: SaveProduct): Observable<Product> {
    return this.httpClient
      .put<Product>(`${this.BASE_URL}/products/${productId}`, formValue)
      .pipe(map((product) => product));
  }

  delete(productId: string): Observable<Product> {
    return this.httpClient
      .delete<Product>(`${this.BASE_URL}/products/${productId}`)
      .pipe(map((product) => product));
  }
}
