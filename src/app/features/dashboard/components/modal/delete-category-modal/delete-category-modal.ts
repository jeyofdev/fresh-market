import { Component, computed, input, output } from '@angular/core';

import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { ConfirmModal } from '@shared/ui/modal/confirm-modal/confirm-modal';

@Component({
  selector: 'app-delete-category-modal',
  imports: [ConfirmModal],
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
    if (count <= 0) return 'Aucun produit associé à cette catégorie.';
    if (count === 1) return '1 produit associé sera conservé sans catégorie.';

    return `${count} produits associés seront conservés sans catégorie.`;
  });

  onConfirm(): void {
    if (this.submitting()) return;
    this.confirmDelete.emit(this.category());
  }
}
