import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { map, tap } from 'rxjs';

import { AuthService } from '@app/services/auth.service';
import { CartItemView } from '@app/model/cartItem';
import { CartService } from '@app/services/cart.service';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
})
export class Cart {
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly currentUser = this.authService.currentUser;

  readonly cartProducts = signal<CartItemView[]>([]);
  readonly isLoading = signal(false);
  readonly orderConfirmed = signal(false);

  readonly isEmpty = computed(() => this.cartProducts().length === 0);

  readonly totalItemsCount = computed(() =>
    this.cartProducts().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly subtotal = computed(() =>
    this.cartProducts().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  );

  readonly deliveryFee = computed(() => {
    const sub = this.subtotal();
    if (sub === 0) return 0;
    return sub >= 35 ? 0 : 4.9;
  });

  readonly total = computed(() => this.subtotal() + this.deliveryFee());

  readonly missingForFreeDelivery = computed(() => Math.max(0, 35 - this.subtotal()));

  ngOnInit(): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) {
      this.cartProducts.set([]);
      return;
    }

    this.loadProducts(String(userId));
  }

  private loadProducts(userId: string): void {
    this.isLoading.set(true);
    this.cartService.getCartProducts(userId).subscribe({
      next: (products) => {
        this.cartProducts.set(products);
        this.isLoading.set(false);
      },
      error: () => {
        this.cartProducts.set([]);
        this.isLoading.set(false);
      },
    });
  }

  increment(productId: string): void {
    this.cartProducts.update((list) =>
      list.map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  }

  decrement(productId: string): void {
    this.cartProducts.update((list) =>
      list
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  removeProduct(productId: string): void {
    this.cartProducts.update((list) => list.filter((item) => item.productId !== productId));
  }

  clearCart(): void {
    this.cartProducts.set([]);
  }

  onCheckout(): void {
    if (this.isEmpty()) return;

    if (!this.isAuthenticated()) {
      void this.router.navigate(['/auth/login']);
      return;
    }

    this.cartProducts.set([]);
    this.orderConfirmed.set(true);
  }
}
