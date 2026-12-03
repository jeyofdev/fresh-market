import { CartDocument, CartItem, CartItemView, CartServerItem } from '@app/model/cartItem';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { AuthService } from '@app/services/auth.service';

const PRODUCTS_API_URL = 'http://localhost:3000/products';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private httpClient: HttpClient = inject(HttpClient);
  private BASE_URL = 'http://localhost:3000';

  findAll(): Observable<CartDocument[]> {
    return this.httpClient
      .get<CartDocument[]>(`${this.BASE_URL}/carts`)
      .pipe(map((categories) => categories));
  }

  findById(userId: string): Observable<CartDocument | undefined> {
    return this.findAll().pipe(
      map((carts) => carts.find((cart) => String(cart.userId) === String(userId))),
    );
  }

  getCartProducts(userId: string): Observable<CartItemView[]> {
    return forkJoin({
      cart: this.findById(userId),
      products: this.httpClient.get<unknown>(`${this.BASE_URL}/products`).pipe(
        catchError((err) => {
          console.error('[CartService] Erreur GET /products :', err);
          return of([]);
        }),
      ),
    }).pipe(
      map(({ cart, products }) => {
        const productList: Record<string, unknown>[] = Array.isArray(products)
          ? products
          : Array.isArray((products as { products?: unknown[] })?.products)
            ? (products as { products: Record<string, unknown>[] }).products
            : [];

        if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
          return [];
        }

        const productMap = new Map<string, Record<string, unknown>>();
        for (const product of productList) {
          if (product['id'] !== undefined && product['id'] !== null) {
            productMap.set(String(product['id']).trim(), product);
          }
        }

        return cart.items.map((rawItem, index) => {
          const isStringId = typeof rawItem === 'string' || typeof rawItem === 'number';
          const itemObj = !isStringId ? (rawItem as unknown as Record<string, unknown>) : null;

          const productKey = String(
            isStringId
              ? rawItem
              : (itemObj?.['productId'] ?? itemObj?.['product_id'] ?? itemObj?.['id'] ?? ''),
          ).trim();

          const matched = productKey ? productMap.get(productKey) : undefined;
          const unitPrice = Number(itemObj?.['unitPrice'] ?? matched?.['price'] ?? 0);
          const quantity = Number(itemObj?.['quantity'] ?? 1);
          const title = String(matched?.['name'] ?? matched?.['title'] ?? 'Produit indisponible');

          return {
            id: String(itemObj?.['id'] ?? `${productKey}-${index}`),
            productId: productKey,
            title,
            name: title,
            category: String(matched?.['category'] ?? 'Catalogue'),
            quantity,
            price: unitPrice,
            unitPrice,
            unit: matched?.['unit'] ? String(matched['unit']) : undefined,
            imageSrc: matched?.['imageSrc']
              ? String(matched['imageSrc'])
              : matched?.['image']
                ? String(matched['image'])
                : undefined,
          };
        });
      }),
    );
  }
}
