import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  SimulatedCardPayment,
  SimulatedPaymentResult,
} from '@app/components/simulated-card-payment/simulated-card-payment';
import { map, switchMap, tap } from 'rxjs';

import { AuthService } from '@app/services/auth.service';
import { CartItemView } from '@app/model/cartItem';
import { CartService } from '@app/services/cart.service';
import { CurrencyPipe } from '@angular/common';
import { OrderService } from '@app/services/orders.service';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink, SimulatedCardPayment],
  templateUrl: './cart.html',
})
export class Cart {
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly currentUser = this.authService.currentUser;

  readonly cartProducts = signal<CartItemView[]>([]);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly showPaymentForm = signal(false);
  readonly orderConfirmed = signal(false);
  readonly paymentSummary = signal<{ brand: string; last4: string } | null>(null);
  readonly checkoutError = signal<string | null>(null);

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

  private buildItemsFromProducts(products: CartItemView[]): string[] {
    const result: string[] = [];
    for (const item of products) {
      const qty = Math.max(0, Math.floor(item.quantity));
      for (let i = 0; i < qty; i++) {
        result.push(String(item.productId));
      }
    }
    return result;
  }

  private persistProducts(nextProducts: CartItemView[]): void {
    const previousProducts = this.cartProducts();
    this.cartProducts.set(nextProducts);
    this.isSaving.set(true);

    this.cartService.updateCartItems(this.buildItemsFromProducts(nextProducts)).subscribe({
      next: () => {
        this.isSaving.set(false);
      },
      error: (err) => {
        console.error('[Cart] Erreur sauvegarde panier :', err);
        this.cartProducts.set(previousProducts);
        this.isSaving.set(false);
      },
    });
  }

  increment(productId: string): void {
    if (this.isSaving()) return;
    const next = this.cartProducts().map((item) =>
      item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
    );
    this.persistProducts(next);
  }

  decrement(productId: string): void {
    if (this.isSaving()) return;
    const next = this.cartProducts()
      .map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item,
      )
      .filter((item) => item.quantity > 0);
    this.persistProducts(next);
  }

  removeProduct(productId: string): void {
    if (this.isSaving()) return;
    const next = this.cartProducts().filter((item) => item.productId !== productId);
    this.persistProducts(next);
  }

  clearCart(): void {
    if (this.isSaving()) return;
    this.showPaymentForm.set(false);
    this.checkoutError.set(null);
    this.persistProducts([]);
  }

  onCheckout(): void {
    if (this.isEmpty() || this.isSaving()) return;

    if (!this.isAuthenticated()) {
      void this.router.navigate(['/auth/login']);
      return;
    }

    this.checkoutError.set(null);
    this.showPaymentForm.set(true);
  }

  onPaymentCompleted(result: SimulatedPaymentResult): void {
    if (!result.success || this.isSaving()) return;

    const user = this.currentUser();
    if (!user) return;

    this.checkoutError.set(null);
    this.isSaving.set(true);

    this.orderService
      .createOrder({
        userId: user.id,
        userEmail: user.email,
        items: this.cartProducts().map((item) => ({
          productId: item.productId,
          title: item.title,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        subtotal: this.subtotal(),
        deliveryFee: this.deliveryFee(),
        total: this.total(),
        payment: {
          provider: 'stripe-simulated',
          paymentMethodId: result.paymentMethodId ?? null,
          brand: result.brand,
          last4: result.last4,
          status: 'SUCCEEDED_TEST',
        },
        createdAt: new Date().toISOString(),
      })
      .pipe(switchMap(() => this.cartService.updateCartItems([])))
      .subscribe({
        next: () => {
          this.cartProducts.set([]);
          this.showPaymentForm.set(false);
          this.paymentSummary.set({ brand: result.brand, last4: result.last4 });
          this.isSaving.set(false);
          this.orderConfirmed.set(true);
        },
        error: (err) => {
          console.error('[Cart] Erreur finalisation commande :', err);
          this.checkoutError.set('Impossible de finaliser la commande. Veuillez réessayer.');
          this.isSaving.set(false);
        },
      });
  }
}
