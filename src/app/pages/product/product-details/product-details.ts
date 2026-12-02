import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import { catchError, of, switchMap, tap } from 'rxjs';

import { ActivatedRoute } from '@angular/router';
import { Breadcrumb } from '@app/components/breadcrumb/breadcrumb';
import { Breadcrumb as BreadcrumbItem } from '@app/model/breadcrumb.model';
import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { Product } from '@app/model/product.model';
import { ProductService } from '@app/services/product.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-product-details',
  imports: [Breadcrumb],
  templateUrl: './product-details.html',
})
export class ProductDetails {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private destroyRef = inject(DestroyRef);

  product: WritableSignal<Product | null> = signal<Product | null>(null);
  category: WritableSignal<CategoryShowcaseItem | null> = signal<CategoryShowcaseItem | null>(null);
  categoryLabel: WritableSignal<string> = signal<string>('');
  isLoading: WritableSignal<boolean> = signal<boolean>(true);
  notFound: WritableSignal<boolean> = signal<boolean>(false);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const productId = params.get('productId');
          if (!productId) {
            this.isLoading.set(false);
            this.notFound.set(true);
            return of(null);
          }

          this.isLoading.set(true);
          this.notFound.set(false);

          return this.productService.findById(productId).pipe(
            catchError(() => {
              this.notFound.set(true);
              return of(null);
            }),
          );
        }),
        switchMap((product) => {
          this.product.set(product);

          if (!product) {
            this.isLoading.set(false);
            return of(null);
          }

          // Libelle immédiat depuis le produit pour éviter d'attendre la catégorie
          this.categoryLabel.set(product.category);

          return this.categoryService.findById(product.category).pipe(
            catchError(() => of(null)),
            tap((category) => {
              this.category.set(category);
              if (category?.title) {
                this.categoryLabel.set(category.title);
              }
              this.isLoading.set(false);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  breadcrumbItems = computed<BreadcrumbItem[]>(() => {
    const currentCategory = this.product()?.category ?? null;
    const label = this.categoryLabel() || currentCategory || '';

    const items: BreadcrumbItem[] = [
      {
        label: 'Retour au catalogue',
        routerLink: ['/'],
        icon: 'arrow_back',
      },
    ];

    if (label) {
      items.push({
        label,
        routerLink: ['/'],
        queryParams: currentCategory ? { category: currentCategory } : null,
      });
    }

    return items;
  });
}
