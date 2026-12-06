import { ActivatedRoute, Router } from '@angular/router';
import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import { EMPTY, map, switchMap, tap } from 'rxjs';

import { CategoryService } from '@features/category/services/category.service';
import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { DashboardBreadcrumb } from '@features/dashboard/components/dashboard/dashboard-breadcrumb/dashboard-breadcrumb';
import { DashboardHeader } from '@features/dashboard/components/section/dashboard-header-section/dashboard-header-section';
import { Product } from '@features/product/models/product.model';
import { ProductForm } from '@features/dashboard/components/form/product-form/product-form';
import { ProductPreview } from '@features/dashboard/components/card/product-preview/product-preview';
import { ProductPreviewData } from '@features/dashboard/models/product-preview-data.model';
import { ProductService } from '@features/product/services/product.service';
import { SaveProduct } from '@features/dashboard/models/save-product.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-dashboard-product-edit',
  imports: [DashboardBreadcrumb, DashboardHeader, ProductForm, ProductPreview],
  templateUrl: './dashboard-product-edit.html',
})
export class DashboardProductEdit {
  private productService: ProductService = inject(ProductService);
  private categoryService = inject(CategoryService);

  readonly router = inject(Router);
  private route = inject(ActivatedRoute);

  private readonly destroyRef = inject(DestroyRef);

  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);
  productId: WritableSignal<string> = signal<string>('');
  product = signal<Product | null>(null);
  formValues = signal<Record<string, unknown>>({});

  readonly previewProduct = computed<ProductPreviewData>(() => {
    const v = this.formValues();
    const selectedCategoryId = String(v['category'] ?? '')
      .trim()
      .toLowerCase();
    const matchedCategory = this.categories().find(
      (c) =>
        String(c.id ?? '')
          .trim()
          .toLowerCase() === selectedCategoryId,
    );

    const rawPrice = Number(v['price']);
    const rawStock = Number(v['stock']);

    const hasPrice =
      v['price'] !== '' &&
      v['price'] !== null &&
      v['price'] !== undefined &&
      !Number.isNaN(rawPrice);
    const hasStock =
      v['stock'] !== '' &&
      v['stock'] !== null &&
      v['stock'] !== undefined &&
      !Number.isNaN(rawStock);

    return {
      name: typeof v['name'] === 'string' ? v['name'] : undefined,
      category:
        matchedCategory?.title ?? (typeof v['category'] === 'string' ? v['category'] : undefined),
      shortDescription:
        typeof v['shortDescription'] === 'string' ? v['shortDescription'] : undefined,
      description: typeof v['description'] === 'string' ? v['description'] : undefined,
      price: hasPrice ? rawPrice : undefined,
      unit: typeof v['unit'] === 'string' ? v['unit'] : undefined,
      stock: hasStock ? rawStock : undefined,
      image: typeof v['image'] === 'string' ? v['image'] : undefined,
    };
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const productId = params.get('productId') ?? params.get('id') ?? '';
          this.productId.set(productId);

          if (!productId) {
            this.product.set(null);
            return EMPTY;
          }

          return this.productService.findById(productId);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (product) => {
          this.product.set(product);
          if (product) {
            this.formValues.set({ ...(product as unknown as Record<string, unknown>) });
          }
        },
        error: (error) => console.error('Erreur lors du chargement du produit', error),
      });

    this.categoryService
      .findAll()
      .pipe(
        tap((categories) => this.categories.set(categories)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  onSave(payload: SaveProduct): void {
    this.formValues.set({ ...payload });

    this.productService.update(this.productId(), payload).subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard');
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde du produit :', error);
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard']);
  }
}
