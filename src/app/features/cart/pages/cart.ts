import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';

import { AuthService } from '@core/services/auth/auth.service';
import { CartEmptyCard } from '@features/cart/components/cards/cart-empty-card/cart-empty-card';
import { CartItemView } from '@features/cart/model/cart-item-model';
import { CartProductCard } from '@features/cart/components/cards/cart-product-card/cart-product-card';
import { CartService } from '@features/cart/services/cart.service';
import { CartSummaryCard } from '@features/cart/components/cards/cart-summary-card/cart-summary-card';
import { OrderConfirmedCard } from '@features/cart/components/cards/order-confirmed-card/order-confirmed-card';
import { OrderService } from '@features/order/services/orders.service';
import { PaymentService } from '@features/payment/services/payment.service';
import { SimulatedCardPayment } from '@features/cart/components/cards/simulated-card-payment/simulated-card-payment';
import { SimulatedPaymentResult } from '@features/order/models/simulated-payment-result.model';

@Component({
  selector: 'app-cart',
  imports: [
    RouterLink,
    SimulatedCardPayment,
    CartProductCard,
    CartSummaryCard,
    CartEmptyCard,
    OrderConfirmedCard,
  ],
  templateUrl: './cart.html',
})
export class Cart {
  private readonly cartService = inject(CartService);
  private readonly paymentService = inject(PaymentService);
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
    const subtotal = this.subtotal();

    if (subtotal === 0) return 0;

    return subtotal >= 35 ? 0 : 4.9;
  });

  readonly total = computed(() => this.subtotal() + this.deliveryFee());

  readonly missingForFreeDelivery = computed(() => Math.max(0, 35 - this.subtotal()));

  ngOnInit(): void {
    const userId = this.currentUser()?.id;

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
      const quantity = Math.max(0, Math.floor(item.quantity));

      for (let i = 0; i < quantity; i++) {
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
      next: () => this.isSaving.set(false),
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
      .pipe(
        switchMap((order) => {
          const paymentIntentId = result.paymentIntentId;

          if (!paymentIntentId) {
            throw new Error('PaymentIntent ID introuvable.');
          }

          return this.paymentService
            .updatePaymentDescription(result.paymentIntentId!, `Commande FreshMarket - ${order.id}`)
            .pipe(
              switchMap(() => this.cartService.updateCartItems([])),
              // On conserve l'objet commande pour la suite.
              map(() => order),
            );
        }),
      )
      .subscribe({
        next: () => {
          this.cartProducts.set([]);
          this.showPaymentForm.set(false);
          this.paymentSummary.set({
            brand: result.brand,
            last4: result.last4,
          });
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
