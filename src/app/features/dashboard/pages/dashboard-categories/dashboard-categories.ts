import {
  Component,
  DestroyRef,
  WritableSignal,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { finalize, tap } from 'rxjs';

import { CategoryForm } from '@features/dashboard/components/form/category-form/category-form';
import { CategoryRowLike } from '@features/dashboard/models/category-row-like.model';
import { CategoryService } from '@features/category/services/category.service';
import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { CategoryTable } from '@features/dashboard/components/table/category-table/category-table';
import { DashboardHeader } from '@features/dashboard/components/section/dashboard-header-section/dashboard-header-section';
import { DeleteCategoryModal } from '@features/dashboard/components/modal/delete-category-modal/delete-category-modal';
import { LegacyCategoryFormEvent } from '@features/dashboard/models/legacy-category-form-event.model';
import { Product } from '@features/product/models/product.model';
import { ProductService } from '@features/product/services/product.service';
import { SaveCategory } from '@features/dashboard/models/save-category.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-dashboard-categories',
  imports: [DashboardHeader, CategoryForm, CategoryTable, DeleteCategoryModal],
  templateUrl: './dashboard-categories.html',
})
export class DashboardCategories {
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  categories = input<CategoryShowcaseItem[]>([]);
  products = input<Product[]>([]);
  activeTab = input<'products' | 'categories'>('categories');

  categoriesChange = output<CategoryShowcaseItem[]>();
  saveCategory = output<SaveCategory>();
  deleteCategory = output<CategoryShowcaseItem>();

  readonly categoriesState: WritableSignal<CategoryShowcaseItem[]> = signal([]);
  readonly productsState: WritableSignal<Product[]> = signal([]);
  readonly editingCategory: WritableSignal<CategoryShowcaseItem | null> = signal(null);
  readonly categoryToDelete: WritableSignal<CategoryShowcaseItem | null> = signal(null);
  readonly isDeletingCategory: WritableSignal<boolean> = signal(false);
  readonly errorMessage: WritableSignal<string | null> = signal(null);

  private prefillCounter = 0;

  readonly displayedCategories = computed(() => {
    const external = this.categories();
    return external.length > 0 ? external : this.categoriesState();
  });

  readonly displayedProducts = computed(() => {
    const external = this.products();
    return external.length > 0 ? external : this.productsState();
  });

  readonly isEditing = computed(() => {
    const id = String(this.editingCategory()?.id ?? '');
    return Boolean(id) && !id.startsWith('prefill-cat-');
  });

  readonly formTitle = computed(() =>
    this.isEditing() ? 'Modifier la catégorie' : 'Nouvelle catégorie',
  );

  readonly modeBadge = computed(() => (this.isEditing() ? 'Édition' : 'Ajout'));

  constructor() {
    effect(() => {
      const externalCategories = this.categories();
      if (externalCategories.length > 0) {
        this.categoriesState.set(externalCategories);
      }
    });

    effect(() => {
      const externalProducts = this.products();
      if (externalProducts.length > 0) {
        this.productsState.set(externalProducts);
      }
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService
      .findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          const list = Array.isArray(items) ? items : [];
          this.categoriesState.set(list);
          this.categoriesChange.emit(list);
        },
        error: (error) => {
          console.error('Erreur lors du chargement des catégories :', error);
          this.errorMessage.set('Impossible de charger les catégories.');
        },
      });
  }

  loadProducts(): void {
    this.productService
      .findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          this.productsState.set(Array.isArray(items) ? items : []);
        },
        error: (error) => {
          console.error('Erreur lors du chargement des produits :', error);
        },
      });
  }

  onPrefillCategory(): void {
    this.errorMessage.set(null);
    this.prefillCounter += 1;

    const samples: Array<Omit<CategoryShowcaseItem, 'id'>> = [
      {
        title: 'Légumes du potager',
        subtitle: 'Légumes frais cueillis en circuit court.',
        imageSrc:
          'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
        imageAlt: 'Panier de légumes frais du potager',
      },
      {
        title: 'Produits du terroir',
        subtitle: 'Spécialités artisanales et récoltes locales.',
        imageSrc:
          'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
        imageAlt: 'Étal de produits frais du terroir',
      },
    ];

    const base = samples[(this.prefillCounter - 1) % samples.length];

    this.editingCategory.set({
      ...base,
      id: `prefill-cat-${Date.now()}-${this.prefillCounter}`,
    });
  }

  onEditCategoryRow(row: unknown): void {
    this.errorMessage.set(null);
    const record = row && typeof row === 'object' ? (row as Record<string, unknown>) : undefined;

    const match = this.findShowcaseCategory({
      id: record?.['id'] as string | number | undefined,
      title:
        typeof record?.['title'] === 'string'
          ? record['title']
          : typeof record?.['name'] === 'string'
            ? record['name']
            : undefined,
    });

    this.editingCategory.set(match ?? null);
  }

  onCancelEdit(): void {
    this.errorMessage.set(null);
    this.editingCategory.set(null);
  }

  onFormSave(event: LegacyCategoryFormEvent | SaveCategory): void {
    this.errorMessage.set(null);

    if ('title' in event) {
      this.persistSaveCategory(event, this.editingCategory()?.id);
      return;
    }

    const targetId = event.editingId ?? this.editingCategory()?.id;
    const existing =
      targetId !== undefined
        ? this.displayedCategories().find((cat) => String(cat.id) === String(targetId))
        : undefined;

    const trimmedName = event.name.trim();
    const payload: SaveCategory = {
      title: trimmedName,
      subtitle: existing?.subtitle ?? '',
      imageSrc: existing?.imageSrc ?? '',
      imageAlt: existing?.imageAlt || trimmedName,
      ...(existing?.stitchSrc ? { stitchSrc: existing.stitchSrc } : {}),
    };

    this.persistSaveCategory(payload, targetId !== undefined ? String(targetId) : undefined);
  }

  onDeleteCategoryRow(row: CategoryRowLike): void {
    this.errorMessage.set(null);

    const fallbackTitle = String(row.title ?? '').trim();
    const category = this.findShowcaseCategory(row) ?? {
      id: String(row.id ?? ''),
      title: fallbackTitle,
      subtitle: '',
      imageSrc: '',
      imageAlt: fallbackTitle,
    };

    if (!category.id) {
      return;
    }

    this.categoryToDelete.set(category);
  }

  cancelDeleteCategory(): void {
    if (this.isDeletingCategory()) {
      return;
    }
    this.categoryToDelete.set(null);
  }

  getAssociatedProductCount(category: CategoryShowcaseItem): number {
    const catId = String(category.id ?? '')
      .trim()
      .toLowerCase();
    const catTitle = String(category.title ?? '')
      .trim()
      .toLowerCase();

    return this.displayedProducts().filter((product) => {
      const prodCat = String(product.category ?? '')
        .trim()
        .toLowerCase();
      return (catId !== '' && prodCat === catId) || (catTitle !== '' && prodCat === catTitle);
    }).length;
  }

  confirmDeleteCategory(category?: CategoryShowcaseItem | null): void {
    const target = category ?? this.categoryToDelete();
    if (!target?.id || this.isDeletingCategory()) {
      return;
    }

    this.errorMessage.set(null);
    const catId = String(target.id).trim().toLowerCase();
    const hasProducts = this.getAssociatedProductCount(target) > 0;

    if (hasProducts) {
      this.categoryToDelete.set(null);
      this.errorMessage.set(
        `Impossible de supprimer la catégorie "${target.title}" : des produits y sont associés.`,
      );
      return;
    }

    this.isDeletingCategory.set(true);

    this.categoryService
      .delete(target.id)
      .pipe(
        finalize(() => this.isDeletingCategory.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          if (this.editingCategory()?.id === target.id) {
            this.editingCategory.set(null);
          }
          const nextList = this.displayedCategories().filter(
            (cat) =>
              String(cat.id ?? '')
                .trim()
                .toLowerCase() !== catId,
          );
          this.categoriesState.set(nextList);
          this.categoriesChange.emit(nextList);
          this.categoryToDelete.set(null);
          this.deleteCategory.emit(target);
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de la catégorie :', error);
          this.errorMessage.set('Impossible de supprimer la catégorie.');
        },
      });
  }

  private persistSaveCategory(payload: SaveCategory, editingId?: string): void {
    const isExisting =
      Boolean(editingId) &&
      !String(editingId).startsWith('prefill-cat-') &&
      this.displayedCategories().some((cat) => String(cat.id) === String(editingId));

    if (isExisting && editingId) {
      const currentEditing = this.displayedCategories().find(
        (cat) => String(cat.id) === String(editingId),
      );
      const updatedItem: CategoryShowcaseItem = {
        ...(currentEditing ?? {
          id: editingId,
          title: payload.title,
          subtitle: payload.subtitle,
          imageSrc: payload.imageSrc,
          imageAlt: payload.imageAlt,
        }),
        ...payload,
        id: editingId,
      };

      this.categoryService
        .update(editingId, updatedItem)
        .pipe(
          tap(() => this.editingCategory.set(null)),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe({
          next: () => {
            const nextList = this.displayedCategories().map((cat) =>
              String(cat.id) === String(editingId) ? updatedItem : cat,
            );
            this.categoriesState.set(nextList);
            this.categoriesChange.emit(nextList);
            this.saveCategory.emit(payload);
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour de la catégorie :', error);
            this.errorMessage.set('Impossible de mettre à jour la catégorie.');
          },
        });

      return;
    }

    const slug = this.toSlug(payload.title);
    const itemToCreate: CategoryShowcaseItem = {
      id: slug || crypto.randomUUID(),
      ...payload,
    };

    this.categoryService
      .save(itemToCreate)
      .pipe(
        tap(() => this.editingCategory.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (created) => {
          const finalItem = created ?? itemToCreate;
          const nextList = [...this.displayedCategories(), finalItem];
          this.categoriesState.set(nextList);
          this.categoriesChange.emit(nextList);
          this.saveCategory.emit(payload);
        },
        error: (error) => {
          console.error('Erreur lors de la création de la catégorie :', error);
          this.errorMessage.set('Impossible de créer la catégorie.');
        },
      });
  }

  private findShowcaseCategory(target: CategoryRowLike): CategoryShowcaseItem | undefined {
    const idKey = String(target.id ?? '')
      .trim()
      .toLowerCase();
    const titleKey = String(target.title ?? '')
      .trim()
      .toLowerCase();

    return this.displayedCategories().find(
      (cat) =>
        (idKey !== '' &&
          String(cat.id ?? '')
            .trim()
            .toLowerCase() === idKey) ||
        (titleKey !== '' &&
          String(cat.title ?? '')
            .trim()
            .toLowerCase() === titleKey),
    );
  }

  private toSlug(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
