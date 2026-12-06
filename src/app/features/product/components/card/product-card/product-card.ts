import { Component, computed, input, output } from '@angular/core';

import { Button } from '@shared/ui/button/button/button';
import { CurrencyPipe } from '@angular/common';
import { Product } from '@features/product/models/product.model';
import { RelatedProductBadge } from '@features/product/models/related-product-badge.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink, Button],
  templateUrl: './product-card.html',
})
export class ProductCard {
  showAddToCartButton = input<boolean>();
  product = input.required<Product>();

  showBadge = input<boolean>(false);
  badge = input<RelatedProductBadge | null>(null);
  isInCart = input<boolean>(false);
  isSubmitting = input<boolean>(false);

  addToCart = output<Product>();
  removeFromCart = output<Product>();

  resolvedBadge = computed<RelatedProductBadge | null>(() => {
    if (!this.showBadge()) {
      return null;
    }

    const customBadge = this.badge();
    if (customBadge) {
      return customBadge;
    }

    const p = this.product();
    if (p.stock <= 0 || p.stockStatus === 'out-of-stock') {
      return {
        text: 'Rupture de stock',
        classes: 'bg-light-error-container text-light-on-error-container',
        componentId: 'badge-status-error',
        variant: 'error',
      };
    }

    if (p.stock <= 5 || p.stockStatus === 'low-stock') {
      return {
        text: `Stock limité (${p.stock})`,
        classes: 'bg-warning-container text-on-warning-container',
        componentId: 'badge-status-warning',
        variant: 'warning',
      };
    }

    return {
      text: `En stock (${p.stock})`,
      classes: 'bg-success-container text-on-success-container',
      componentId: 'badge-status-success',
      variant: 'success',
    };
  });

  onCartClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.isSubmitting()) {
      return;
    }

    const p = this.product();
    if (this.isInCart()) {
      this.removeFromCart.emit(p);
      return;
    }

    if (p.stock <= 0 || p.stockStatus === 'out-of-stock') {
      return;
    }

    this.addToCart.emit(p);
  }
}
