import { Component, computed, effect, input, output, signal } from '@angular/core';

import { AddToCart } from '@features/cart/model/add-to-cart.model';
import { Button } from '@shared/ui/button/button/button';
import { CurrencyPipe } from '@angular/common';
import { Product } from '@features/product/models/product.model';
import { ProductHighlight } from '@features/product/models/product-highlight.model';
import { RouterLink } from '@angular/router';

const DEFAULT_HIGHLIGHTS: ProductHighlight[] = [
  { icon: 'eco', title: 'Agriculture bio', subtitle: 'Sans traitement' },
  { icon: 'wb_sunny', title: 'Récolte à point', subtitle: 'Maturité naturelle' },
  { icon: 'local_shipping', title: 'Expédition 24h', subtitle: 'Circuits courts' },
];

@Component({
  selector: 'app-product-details-section',
  imports: [CurrencyPipe, Button, RouterLink],
  templateUrl: './product-details-section.html',
})
export class ProductDetailsSection {
  product = input.required<Product>();
  categoryLabel = input<string | null>(null);
  highlights = input<ProductHighlight[]>(DEFAULT_HIGHLIGHTS);
  isInCart = input<boolean>(false);
  isSubmitting = input<boolean>(false);
  addedSuccess = input<boolean>(false);
  showAddToCartButton = input<boolean>(false);

  addToCart = output<AddToCart>();
  removeFromCart = output<Product>();

  quantity = signal<number>(1);

  constructor() {
    effect(() => {
      this.product();
      this.quantity.set(1);
    });
  }

  maxSelectable = computed(() => Math.max(0, this.product().stock));

  subtotal = computed(() => this.product().price * this.quantity());

  formattedCategory = computed(() => {
    const customLabel = this.categoryLabel()?.trim();
    if (customLabel) {
      return customLabel;
    }

    const cat = this.product().category;
    const labels: Record<string, string> = {
      fruits: 'Fruits',
      legumes: 'Légumes',
      epices: 'Épices',
      'produits-artisanaux': 'Produits artisanaux',
    };
    return labels[cat.toLowerCase()] ?? cat;
  });

  stockBadge = computed(() => {
    const p = this.product();
    if (p.stock <= 0 || p.stockStatus === 'out-of-stock') {
      return {
        label: 'Rupture de stock',
        classes: 'bg-light-error-container text-light-on-error-container',
        componentId: 'badge-status-error',
        variant: 'error',
      };
    }
    if (p.stock <= 5 || p.stockStatus === 'low-stock') {
      return {
        label: `Stock limité (${p.stock})`,
        classes: 'bg-warning-container text-on-warning-container',
        componentId: 'badge-status-warning',
        variant: 'warning',
      };
    }
    return {
      label: `En stock (${p.stock} disponibles)`,
      classes: 'bg-success-container text-on-success-container',
      componentId: 'badge-status-success',
      variant: 'success',
    };
  });

  decrementQty(): void {
    this.quantity.update((q) => Math.max(1, q - 1));
  }

  incrementQty(): void {
    const max = this.maxSelectable();
    if (max === 0) return;
    this.quantity.update((q) => Math.min(max, q + 1));
  }

  onCartAction(): void {
    const currentProduct = this.product();
    if (this.isSubmitting()) return;

    if (this.isInCart()) {
      this.removeFromCart.emit(currentProduct);
      return;
    }

    const qty = this.quantity();
    if (this.maxSelectable() === 0 || qty < 1) return;

    this.addToCart.emit({
      product: currentProduct,
      quantity: qty,
    });
  }
}
