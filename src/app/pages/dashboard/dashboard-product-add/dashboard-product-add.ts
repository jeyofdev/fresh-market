import { Component, DestroyRef, WritableSignal, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ProductPreview, ProductPreviewData } from '@app/components/card/product-preview/product-preview';

import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { DashboardHeader } from '@app/components/sections/dashboard-header-section/dashboard-header-section';
import { DashbordBreadcrump } from '@app/components/breadcrumb/dashboard-breadcrump/dashboard-breadcrump';
import { ProductService } from '@app/services/product.service';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';

@Component({
  selector: 'app-dashboard-product-add',
  imports: [DashboardHeader, DashbordBreadcrump, FormsModule, ProductPreview],
  templateUrl: './dashboard-product-add.html',
})
export class DashboardProductAdd {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);
  readonly router = inject(Router);

  readonly formRef = viewChild<NgForm>('productForm');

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

    return {
      name: typeof v['name'] === 'string' ? v['name'] : undefined,
      category:
        matchedCategory?.title ?? (typeof v['category'] === 'string' ? v['category'] : undefined),
      shortDescription:
        typeof v['shortDescription'] === 'string' ? v['shortDescription'] : undefined,
      description: typeof v['description'] === 'string' ? v['description'] : undefined,
      price:
        v['price'] !== '' &&
        v['price'] !== null &&
        v['price'] !== undefined &&
        !Number.isNaN(rawPrice)
          ? rawPrice
          : undefined,
      unit: typeof v['unit'] === 'string' ? v['unit'] : undefined,
      stock:
        v['stock'] !== '' &&
        v['stock'] !== null &&
        v['stock'] !== undefined &&
        !Number.isNaN(rawStock)
          ? rawStock
          : undefined,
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

  onFormInput(): void {
    const form = this.formRef();
    if (form) {
      this.formValues.set({ ...form.value });
    }
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.productService.save(form.value).subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard');
      },
      error: (error) => {
        console.error('Erreur lors de la création du produit :', error);
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/products']);
  }
}