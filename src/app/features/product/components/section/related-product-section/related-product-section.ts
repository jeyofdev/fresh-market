import { Component, computed, input, output } from '@angular/core';

import { Product } from '@features/product/models/product.model';
import { ProductCard } from '@features/product/components/card/product-card/product-card';
import { RelatedProductBadge } from '@features/product/models/related-product-badge.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-related-product-section',
  imports: [RouterLink, ProductCard],
  templateUrl: './related-product-section.html',
})
export class RelatedProductSection {
  products = input.required<Product[]>();
  currentProductId = input<string | null>(null);
  showBadge = input<boolean>(false);
  showAddToCartButton = input<boolean>(false);

  maxItems = input<number>(3);
  heading = input<string>('À associer avec votre panier');
  catalogueLink = input<string | any[]>(['/']);

  addToCart = output<Product>();

  displayedProducts = computed(() => {
    const currentId = this.currentProductId();
    const limit = Math.max(1, this.maxItems());

    return this.products()
      .filter((item) => item.id !== currentId)
      .slice(0, limit);
  });

  getStockBadge(item: Product): RelatedProductBadge {
    if (item.stock <= 0 || item.stockStatus === 'out-of-stock') {
      return {
        text: 'Rupture de stock',
        classes: 'bg-light-error-container text-light-on-error-container',
        componentId: 'badge-status-error',
        variant: 'error',
      };
    }

    if (item.stock <= 5 || item.stockStatus === 'low-stock') {
      return {
        text: `Stock limité (${item.stock})`,
        classes: 'bg-warning-container text-on-warning-container',
        componentId: 'badge-status-warning',
        variant: 'warning',
      };
    }

    return {
      text: `En stock (${item.stock})`,
      classes: 'bg-success-container text-on-success-container',
      componentId: 'badge-status-success',
      variant: 'success',
    };
  }

  onAddClick(event: Event, item: Product): void {
    event.preventDefault();
    event.stopPropagation();

    if (item.stock <= 0 || item.stockStatus === 'out-of-stock') {
      return;
    }

    this.addToCart.emit(item);
  }
}
