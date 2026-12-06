import {
  CartDocument,
  CartItem,
  CartItemView,
  CartServerItem,
} from '@features/cart/model/cart-item-model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';

import { AuthService } from '@core/services/auth/auth.service';

const PRODUCTS_API_URL = 'http://localhost:3000/products';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly httpClient = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly BASE_URL = 'http://localhost:3000';

  readonly activeCart = signal<CartDocument | null>(null);

  readonly cartProductIds = computed<string[]>(() => {
    const items = this.activeCart()?.items;
    if (!Array.isArray(items)) return [];
    return items.map((item) => String(item).trim()).filter(Boolean);
  });

  readonly cartCount = computed<number>(() => {
    const items = this.activeCart()?.items;
    if (!Array.isArray(items)) return 0;

    return items.reduce((sum, rawItem) => {
      if (typeof rawItem === 'string' || typeof rawItem === 'number') {
        return sum + (String(rawItem).trim() ? 1 : 0);
      }
      const obj = rawItem as { quantity?: number };
      return sum + Number(obj?.quantity ?? 1);
    }, 0);
  });

  findAll(): Observable<CartDocument[]> {
    return this.httpClient.get<CartDocument[]>(`${this.BASE_URL}/carts`);
  }

  findById(userId: string): Observable<CartDocument | undefined> {
    return this.findAll().pipe(
      map((carts) =>
        carts.find(
          (cart) =>
            String(cart.userId) === String(userId) &&
            String(cart.status ?? '').toUpperCase() === 'ACTIVE',
        ),
      ),
      tap((cart) => this.activeCart.set(cart ?? null)),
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

        const groupedCounts = new Map<string, number>();
        for (const rawItem of cart.items) {
          const isStringId = typeof rawItem === 'string' || typeof rawItem === 'number';
          const itemObj = !isStringId ? (rawItem as unknown as Record<string, unknown>) : null;

          const productKey = String(
            isStringId
              ? rawItem
              : (itemObj?.['productId'] ?? itemObj?.['product_id'] ?? itemObj?.['id'] ?? ''),
          ).trim();

          if (!productKey) continue;

          const qty = isStringId ? 1 : Number(itemObj?.['quantity'] ?? 1);
          groupedCounts.set(productKey, (groupedCounts.get(productKey) ?? 0) + qty);
        }

        return Array.from(groupedCounts.entries()).map(([productKey, quantity], index) => {
          const matched = productMap.get(productKey);
          const unitPrice = Number(matched?.['price'] ?? 0);
          const title = String(matched?.['name'] ?? matched?.['title'] ?? 'Produit indisponible');

          return {
            id: `${productKey}-${index}`,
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

  private resolveTargetCart(userId: string | number): Observable<CartDocument> {
    const current = this.activeCart();
    if (current && String(current.userId) === String(userId)) {
      return of(current);
    }

    return this.findById(String(userId)).pipe(
      switchMap((cart) =>
        cart
          ? of(cart)
          : throwError(() => new Error('Aucun panier actif trouvé pour cet utilisateur.')),
      ),
    );
  }

  addProductIdToCart(productId: string | number): Observable<CartDocument> {
    const cleanProductId = String(productId).trim();
    const userId = this.authService.currentUser()?.id;

    if (!cleanProductId) {
      return throwError(() => new Error('Identifiant produit manquant.'));
    }

    if (userId === undefined || userId === null || String(userId).trim() === '') {
      return throwError(() => new Error('Utilisateur non connecté.'));
    }

    return this.resolveTargetCart(userId).pipe(
      switchMap((cart) => {
        const currentItems = Array.isArray(cart.items)
          ? cart.items.map((item) => String(item).trim())
          : [];

        const nextItems = currentItems.includes(cleanProductId)
          ? currentItems
          : [...currentItems, cleanProductId];

        const updatedAt = new Date().toISOString().slice(0, 19);

        return this.httpClient
          .patch<CartDocument>(`${this.BASE_URL}/carts/${cart.id}`, {
            items: nextItems,
            updatedAt,
          })
          .pipe(tap((updatedCart) => this.activeCart.set(updatedCart)));
      }),
    );
  }

  removeProductIdFromCart(productId: string | number): Observable<CartDocument> {
    const cleanProductId = String(productId).trim();
    const userId = this.authService.currentUser()?.id;

    if (!cleanProductId) {
      return throwError(() => new Error('Identifiant produit manquant.'));
    }

    if (userId === undefined || userId === null || String(userId).trim() === '') {
      return throwError(() => new Error('Utilisateur non connecté.'));
    }

    return this.resolveTargetCart(userId).pipe(
      switchMap((cart) => {
        const currentItems = Array.isArray(cart.items)
          ? cart.items.map((item) => String(item).trim())
          : [];

        const nextItems = currentItems.filter((id) => id !== cleanProductId);
        const updatedAt = new Date().toISOString().slice(0, 19);

        return this.httpClient
          .patch<CartDocument>(`${this.BASE_URL}/carts/${cart.id}`, {
            items: nextItems,
            updatedAt,
          })
          .pipe(tap((updatedCart) => this.activeCart.set(updatedCart)));
      }),
    );
  }

  updateCartItems(nextItems: string[]): Observable<CartDocument> {
    const userId = this.authService.currentUser()?.id;

    if (userId === undefined || userId === null || String(userId).trim() === '') {
      return throwError(() => new Error('Utilisateur non connecté.'));
    }

    const cleanItems = nextItems.map((id) => String(id).trim()).filter(Boolean);

    return this.resolveTargetCart(userId).pipe(
      switchMap((cart) => {
        const updatedAt = new Date().toISOString().slice(0, 19);

        return this.httpClient
          .patch<CartDocument>(`${this.BASE_URL}/carts/${cart.id}`, {
            items: cleanItems,
            updatedAt,
          })
          .pipe(tap((updatedCart) => this.activeCart.set(updatedCart)));
      }),
    );
  }
}
