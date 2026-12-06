import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize, tap } from 'rxjs';

import { AdminCategoryRow } from '@features/dashboard/models/admin-category-row.model';
import { AdminProductRow } from '@features/dashboard/models/admin-product-row.model';
import { CategoryService } from '@features/category/services/category.service';
import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { DashboardHeader } from '@features/dashboard/components/section/dashboard-header-section/dashboard-header-section';
import { DashboardProductStatsSection } from '@features/dashboard/components/section/dashboard-product-stats-section/dashboard-product-stats-section';
import { DashboardProductsSection } from '@features/dashboard/components/section/dashboard-products-section/dashboard-products-section';
import { DeleteModal } from '@features/dashboard/components/modal/delete-product-modal/delete-product-modal';
import { DeleteProductModalItem } from '@features/dashboard/models/delete-product-modal-item.model';
import { Product } from '@features/product/models/product.model';
import { ProductService } from '@features/product/services/product.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-dashboard-home',
  imports: [
    DashboardHeader,
    DashboardProductStatsSection,
    DashboardProductsSection,
    RouterLink,
    DeleteModal,
  ],
  templateUrl: './dashboard-home.html',
})
export class DashboardHome {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);
  router: Router = inject(Router);

  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);
  products: WritableSignal<Product[]> = signal<Product[]>([]);

  readonly productToDelete = signal<Product | null>(null);
  readonly isDeleting = signal<boolean>(false);

  readonly totalProducts = computed(() => this.products().length);

  readonly activeCategories = computed(() => this.categories().length);

  readonly alertCount = computed(() => this.products().filter((p) => p.stock <= 5).length);

  readonly adminProductRows = computed<AdminProductRow[]>(() => {
    const categoryTitleById = new Map<string, string>();

    for (const cat of this.categories()) {
      if (cat.id !== undefined) {
        categoryTitleById.set(String(cat.id).trim().toLowerCase(), cat.title);
      }
    }

    return this.products().map((product) => {
      const catIdKey = (product.category ?? '').trim().toLowerCase();
      return {
        id: product.id,
        title: product.name,
        category: categoryTitleById.get(catIdKey) ?? product.category,
        price: product.price,
        stock: product.stock,
        unit: product.unit,
      };
    });
  });

  readonly adminCategoryRows = computed<AdminCategoryRow[]>(() =>
    this.categories().map((item, index) => ({
      id: item.id ?? index,
      title: item.title,
    })),
  );

  ngOnInit(): void {
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.productService
      .findAll()
      .pipe(
        tap((products) => this.products.set(products)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.categoryService
      .findAll()
      .pipe(
        tap((categories) => this.categories.set(categories)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  onEditProduct(row: AdminProductRow): void {
    const target = this.products().find((p) => p.id === row.id);
    this.router.navigateByUrl(`/dashboard/product/edit/${target?.id}`);
  }

  onDeleteProduct(row: AdminProductRow): void {
    const target = this.products().find((p) => String(p.id) === String(row.id));
    if (target) {
      this.productToDelete.set(target);
    }
  }

  cancelDeleteProduct(): void {
    if (this.isDeleting()) {
      return;
    }
    this.productToDelete.set(null);
  }

  confirmDeleteProduct(item?: DeleteProductModalItem | Product | null): void {
    const target = item ?? this.productToDelete();
    const id = target?.id ?? this.productToDelete()?.id;

    if (id === undefined || id === null || id === '') {
      return;
    }

    this.isDeleting.set(true);

    this.productService
      .delete(String(id))
      .pipe(
        finalize(() => this.isDeleting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.products.update((list) => list.filter((p) => String(p.id) !== String(id)));
          this.productToDelete.set(null);
        },
        error: (error) => {
          console.error('Erreur lors de la suppression du produit :', error);
        },
      });
  }

  onSaveCategory(event: { name: string; editingId?: string | number }): void {
    if (event.editingId !== undefined) {
      this.categories.update((list) =>
        list.map((cat) =>
          cat.id === event.editingId ? { ...cat, title: event.name, imageAlt: event.name } : cat,
        ),
      );
      return;
    }

    const slug = event.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newCategory: CategoryShowcaseItem = {
      id: slug || crypto.randomUUID(),
      title: event.name,
      subtitle: '',
      imageSrc: '',
      imageAlt: event.name,
      stitchSrc: '',
    };

    this.categories.update((list) => [...list, newCategory]);
  }

  onDeleteCategory(row: AdminCategoryRow): void {
    const catId = row.id !== undefined ? String(row.id).trim().toLowerCase() : '';
    const hasProducts =
      catId !== '' &&
      this.products().some((p) => (p.category ?? '').trim().toLowerCase() === catId);

    if (hasProducts) {
      console.warn(
        `Impossible de supprimer la catégorie "${row.title}" : des produits y sont associés.`,
      );
      return;
    }

    this.categories.update((list) =>
      list.filter(
        (cat) =>
          String(cat.id ?? '')
            .trim()
            .toLowerCase() !== catId,
      ),
    );
  }
}
