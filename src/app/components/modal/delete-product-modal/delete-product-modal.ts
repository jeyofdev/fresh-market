import { Component, computed, input, output } from '@angular/core';

import { ConfirmModal } from '@app/components/ui/modal/confirm-modal/confirm-modal';
import { CurrencyPipe } from '@angular/common';

export interface DeleteProductModalItem {
  id?: string | number;
  reference?: string;
  name?: string;
  title?: string;
  category?: string;
  price?: number;
  unit?: string;
  stock?: number;
  image?: string;
}

const DEFAULT_DELETE_PRODUCT_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrB15lEu03w0eiMMjGA9Ig9ClbD2HJHVlqeUrwq3mPU3Y8vUgdGxk-uF8UpzuCRZ2y9m2YBayVcr76B7UixSfdHKHgPBDqNc3SUcQSc2cltW5P6t33Rr0YnHkG85rPsr3iz13IgJYu0UySZ2GSEc9UU8CBx6CPyGks6t7Hhvx9ChXfp01knvpQI_eWSt0Qgq805MGIMv6egb6md7TZy6u3VLN_mjXPvXKeQ9OzyLQFAs8lPtNyNRNXHu2XgqiA';

@Component({
  selector: 'app-delete-product-modal',
  imports: [CurrencyPipe, ConfirmModal],
  templateUrl: './delete-product-modal.html',
})
export class DeleteModal {
  product = input<DeleteProductModalItem | null | undefined>(undefined);
  submitting = input<boolean>(false);

  confirmDelete = output<DeleteProductModalItem>();
  cancel = output<void>();

  readonly displayName = computed(() => {
    const clean = (this.product()?.name ?? this.product()?.title)?.trim();
    return clean ? clean : 'Mangues Kent Bio';
  });

  readonly displayReference = computed(() => {
    const p = this.product();
    const clean = (p?.reference ?? String(p?.id ?? '')).trim();
    return clean ? clean : 'FM-101';
  });

  readonly displayCategory = computed(() => {
    const clean = this.product()?.category?.trim();
    return clean ? clean : 'Fruits';
  });

  readonly displayPrice = computed(() => {
    const price = this.product()?.price;
    return typeof price === 'number' && !Number.isNaN(price) ? price : 4.9;
  });

  readonly displayUnit = computed(() => {
    const clean = this.product()?.unit?.trim();
    return clean ? clean : 'kg';
  });

  readonly displayStock = computed(() => {
    const stock = this.product()?.stock;
    return typeof stock === 'number' && !Number.isNaN(stock) ? Math.max(0, stock) : 24;
  });

  readonly stockSummary = computed(() => {
    const stock = this.displayStock();
    if (stock <= 0) return 'Rupture (0)';
    if (stock <= 5) return `Stock faible (${stock})`;
    return `En stock (${stock})`;
  });

  readonly displayImage = computed(() => {
    const clean = this.product()?.image?.trim();
    return clean ? clean : DEFAULT_DELETE_PRODUCT_IMAGE;
  });

  onConfirm(): void {
    if (this.submitting()) return;
    this.confirmDelete.emit(this.product() ?? {});
  }
}
