import { Component, WritableSignal, computed, inject, signal } from '@angular/core';

import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { DashboardHeader } from '@app/components/sections/dashboard-header-section/dashboard-header-section';
import { DashboardProductStatsSection } from '@app/components/sections/dashboard-product-stats-section/dashboard-product-stats-section';
import { Product } from '@app/model/product.model';
import { ProductService } from '@app/services/product.service';
import { tap } from 'rxjs';

@Component({
  selector: 'app-dashboard-home',
  imports: [DashboardHeader, DashboardProductStatsSection],
  templateUrl: './dashboard-home.html',
})
export class DashboardHome {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);
  products: WritableSignal<Product[]> = signal<Product[]>([]);

  readonly totalProducts = computed(() => this.products().length);

  readonly alertCount = computed(() => this.products().filter((p) => p.stock <= 5).length);

  ngOnInit() {
    this.productService
      .findAll()
      .pipe(tap((products) => this.products.set(products)))
      .subscribe();

    this.categoryService
      .findAll()
      .pipe(tap((categories) => this.categories.set(categories)))
      .subscribe();
  }

  openAddProductModal(): void {
    console.log('open');
  }
}
