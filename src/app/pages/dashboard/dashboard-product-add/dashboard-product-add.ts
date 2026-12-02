import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import {
  ProductPreview,
  ProductPreviewData,
} from '@app/components/card/product-preview/product-preview';

import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { DashboardBreadcrumb } from '@app/components/breadcrumb/dashboard-breadcrumb/dashboard-breadcrumb';
import { DashboardHeader } from '@app/components/sections/dashboard-header-section/dashboard-header-section';
import { FormsModule } from '@angular/forms';
import { ProductForm } from '@app/components/form/product-form/product-form';
import { ProductService } from '@app/services/product.service';
import { Router } from '@angular/router';
import { SaveProduct } from '@app/model/save-product.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';

@Component({
  selector: 'app-dashboard-product-add',
  imports: [DashboardHeader, DashboardBreadcrumb, FormsModule, ProductPreview, ProductForm],
  templateUrl: './dashboard-product-add.html',
})
export class DashboardProductAdd {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);
  readonly router = inject(Router);

  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);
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

    this.productService.save(payload).subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard');
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde du produit :', error);
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/products']);
  }
}
