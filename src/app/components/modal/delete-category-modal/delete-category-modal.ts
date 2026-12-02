import { Component, HostListener, computed, input, output } from '@angular/core';

import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';

@Component({
  selector: 'app-delete-category-modal',
  imports: [],
  templateUrl: './delete-category-modal.html',
})
export class DeleteCategoryModal {
  category = input.required<CategoryShowcaseItem>();
  productCount = input<number>(0);
  submitting = input<boolean>(false);

  confirmDelete = output<CategoryShowcaseItem>();
  cancel = output<void>();

  readonly associatedProductsText = computed(() => {
    const count = this.productCount();
    if (count <= 0) {
      return 'Aucun produit associé à cette catégorie.';
    }
    if (count === 1) {
      return '1 produit associé sera conservé sans catégorie.';
    }
    return `${count} produits associés seront conservés sans catégorie.`;
  });

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (!this.submitting()) {
      this.onCancel();
    }
  }

  onCancel(): void {
    if (this.submitting()) {
      return;
    }
    this.cancel.emit();
  }

  onConfirm(): void {
    if (this.submitting()) {
      return;
    }
    this.confirmDelete.emit(this.category());
  }
}
