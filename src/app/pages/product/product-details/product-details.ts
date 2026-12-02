import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, of, switchMap, tap } from 'rxjs';

import { ActivatedRoute } from '@angular/router';
import { Breadcrumb } from '@app/components/breadcrumb/breadcrumb';
import { Breadcrumb as BreadcrumbItem } from '@app/model/breadcrumb.model';
import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { Product } from '@app/model/product.model';
import { ProductDetailsSection } from '@app/components/sections/product-details-section/product-details-section';
import { ProductService } from '@app/services/product.service';
import { RelatedProductSection } from '@app/components/sections/related-product-section/related-product-section';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-product-details',
  imports: [Breadcrumb, ProductDetailsSection, RelatedProductSection],
  templateUrl: './product-details.html',
})
export class ProductDetails {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private destroyRef = inject(DestroyRef);

  product: WritableSignal<Product | null> = signal<Product | null>(null);
  relatedProducts = signal<Product[]>([]);
  category: WritableSignal<CategoryShowcaseItem | null> = signal<CategoryShowcaseItem | null>(null);
  categoryLabel: WritableSignal<string> = signal<string>('');
  isLoading: WritableSignal<boolean> = signal<boolean>(true);
  notFound: WritableSignal<boolean> = signal<boolean>(false);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap((params) =>
          console.log('[ProductDetails] paramMap:', params.keys, params.get('productId')),
        ),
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
            tap((product) => console.log('[ProductDetails] product ->', product)),
            catchError((err) => {
              console.error('[ProductDetails] erreur product:', err);
              this.notFound.set(true);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((product) => {
        this.product.set(product);
        this.isLoading.set(false);

        if (!product) {
          this.relatedProducts.set([]);
          return;
        }

        this.categoryLabel.set(product.category);

        this.categoryService
          .findById(product.category)
          .pipe(
            catchError(() => of(null)),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((category) => {
            console.log('[ProductDetails] category ->', category);
            this.category.set(category);
            if (category?.title) {
              this.categoryLabel.set(category.title);
            }
          });

        this.productService
          .findRelated(product.id, 3)
          .pipe(
            catchError(() => of([])),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((related) => {
            console.log('[ProductDetails] related ->', related);
            this.relatedProducts.set(related);
          });
      });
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
