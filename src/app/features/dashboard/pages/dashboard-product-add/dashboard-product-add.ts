import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';

import { CategoryService } from '@features/category/services/category.service';
import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { DashboardBreadcrumb } from '@features/dashboard/components/dashboard/dashboard-breadcrumb/dashboard-breadcrumb';
import { DashboardHeader } from '@features/dashboard/components/section/dashboard-header-section/dashboard-header-section';
import { FormsModule } from '@angular/forms';
import { Product } from '@features/product/models/product.model';
import { ProductForm } from '@features/dashboard/components/form/product-form/product-form';
import { ProductPreview } from '@features/dashboard/components/card/product-preview/product-preview';
import { ProductPreviewData } from '@features/dashboard/models/product-preview-data.model';
import { ProductService } from '@features/product/services/product.service';
import { Router } from '@angular/router';
import { SaveProduct } from '@features/dashboard/models/save-product.model';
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
  readonly prefillProduct = signal<Partial<Product> | null | undefined>(undefined);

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

  onPrefillSample(): void {
    const defaultCategory = String(this.categories()[0]?.id ?? 'fruits');

    this.prefillProduct.set({
      id: `prefill-${Date.now()}`,
      reference: 'FM-204',
      slug: 'tomates-anciennes-de-plein-champ',
      name: 'Tomates anciennes de plein champ',
      category: defaultCategory as Product['category'],
      shortDescription: 'Tomates savoureuses cueillies à maturité.',
      description:
        'Variétés anciennes cultivées sans pesticides de synthèse, idéales en salade ou en coulis maison.',
      price: 4.5,
      unit: 'kg',
      stock: 25,
      stockStatus: 'IN_STOCK' as Product['stockStatus'],
      image:
        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      ],
      origin: 'Nouvelle-Aquitaine, France',
      conservation: 'À conserver à température ambiante, hors réfrigérateur.',
      packaging: 'Barquette kraft 1 kg',
      tags: ['bio', 'saison', 'local'],
      isOrganic: true,
      isFeatured: false,
      createdAt: new Date().toISOString().slice(0, 16),
    });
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
    this.router.navigate(['/dashboard']);
  }
}
