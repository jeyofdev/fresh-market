import { Component, computed, input, signal } from '@angular/core';

import { CurrencyPipe } from '@angular/common';

export interface ProductPreviewData {
  name?: string;
  category?: string;
  shortDescription?: string;
  description?: string;
  price?: number;
  unit?: string;
  stock?: number;
  image?: string;
}

const DEFAULT_PREVIEW_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBATKBGZMIoRJmTOa49S-QU2mTaRgp25cbXtel6_9k4O0lA1aSM-uZyGJNigLm2vvluA8dDA5j8IwOD9M0j91tmxgYx_4vqQjRlsCGCPyVpdSgYb8G9OJg14QQL7l9ZbbsyEHbQZqKxR2oMDnEpg7tVotnzxtxLg5soOmkyjSM8aN7jRk8GjzET_WhD1Ara-Sw_sX_G_Wr934RbXMkGK3NIjYc7EMk_byqmakbJEpzVgvRwjqm5VCqioOV2oQ';

@Component({
  selector: 'app-product-preview',
  imports: [CurrencyPipe],
  templateUrl: './product-preview.html',
})
export class ProductPreview {
  product = input<ProductPreviewData | undefined>(undefined);

  readonly displayName = computed(() => {
    const clean = this.product()?.name?.trim();
    return clean ? clean : 'Mangues Kent Bio';
  });

  readonly displayCategory = computed(() => {
    const clean = this.product()?.category?.trim();
    return clean ? clean : 'Fruits';
  });

  readonly displayDescription = computed(() => {
    const data = this.product();
    const clean = data?.shortDescription?.trim() || data?.description?.trim();
    return clean
      ? clean
      : 'Chair dorée sans fibres, parfumée et juteuse, récoltée à pleine maturité.';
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

  readonly displayImage = computed(() => {
    const clean = this.product()?.image?.trim();
    console.log(clean);
    return clean ? clean : DEFAULT_PREVIEW_IMAGE;
  });

  readonly stockBadge = computed(() => {
    const stock = this.displayStock();
    if (stock <= 0) {
      return {
        text: 'Rupture (0)',
        classes: 'bg-error-container text-on-error-container',
      };
    }
    if (stock <= 5) {
      return {
        text: `Faible (${stock})`,
        classes: 'bg-warning-container text-on-warning-container',
      };
    }
    return {
      text: `En stock (${stock})`,
      classes: 'bg-success-container text-on-success-container',
    };
  });

  readonly imageLoadFailed = signal(false);

  readonly activeImage = computed(() => {
    const src = this.displayImage();
    return this.imageLoadFailed() ? DEFAULT_PREVIEW_IMAGE : src;
  });

  onImageError(): void {
    this.imageLoadFailed.set(true);
  }
}
