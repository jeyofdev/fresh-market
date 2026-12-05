import { Component, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm, ValidationErrors } from '@angular/forms';
import {
  PRODUCT_FORM_VALIDATIONS,
  getProductFieldErrorMessage,
} from '@app/validations/product-form.validation';
import { ProductCategory, ProductFormField, ProductFormMode, StockStatus } from '@app/types/type';
import { SelectField, SelectOption } from '../../ui/form/select-field/select-field';

import { Button } from '@app/components/ui/button/button/button';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { CheckboxField } from '@app/components/ui/form/checkbox-field/checkbox-field';
import { FormResetButton } from '@app/components/button/form-reset-button/form-reset-button';
import { FormSubmitButton } from '@app/components/button/form-submit-button/form-submit-button';
import { Product } from '@app/model/product.model';
import { SaveProduct } from '@app/model/save-product.model';
import { TextField } from '../../ui/form/text-field/text-field';
import { TextareaField } from '@app/components/ui/form/textarea-field/textarea-field';

export interface ProductFormValues {
  reference: string;
  slug: string;
  name: string;
  category: string;
  price: number | null;
  unit: string;
  stock: number | null;
  stockStatus: string;
  image: string;
  images: string;
  shortDescription: string;
  description: string;
  origin: string;
  conservation: string;
  packaging: string;
  tags: string;
  isOrganic: boolean;
  isFeatured: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-product-form',
  imports: [
    FormsModule,
    TextField,
    TextareaField,
    SelectField,
    CheckboxField,
    FormSubmitButton,
    Button,
  ],
  templateUrl: './product-form.html',
})
export class ProductForm {
  mode = input<ProductFormMode>('create');
  categories = input<CategoryShowcaseItem[]>([]);
  initialProduct = input<Product | null | undefined>(undefined);

  save = output<SaveProduct>();
  cancel = output<void>();
  valuesChange = output<Record<string, unknown>>();

  readonly formRef = viewChild<NgForm>('productForm');
  readonly formValues = signal<Record<string, unknown>>({});
  readonly submitted = signal<boolean>(false);

  private lastHydratedKey: string | number | symbol | null | undefined = undefined;

  readonly categoryOptions = computed<SelectOption[]>(() =>
    this.categories().map((item) => ({
      value: item.id,
      label: item.title,
    })),
  );

  constructor() {
    effect(() => {
      const product = this.initialProduct();
      const form = this.formRef();

      if (!product) {
        if (this.lastHydratedKey !== null) {
          this.lastHydratedKey = null;
          this.submitted.set(false);
          this.emitValues({});
          form?.resetForm({});
        }
        return;
      }

      const key = product.id ?? product.slug ?? product.reference ?? product.name;
      if (form && this.lastHydratedKey !== key) {
        this.lastHydratedKey = key;
        this.submitted.set(false);
        const values = this.toFormValues(product);
        this.emitValues({ ...values });
        queueMicrotask(() => {
          form.resetForm(values);
        });
      }
    });
  }

  readonly submitLabel = computed(() =>
    this.mode() === 'edit' ? 'Enregistrer les modifications' : 'Créer le produit',
  );

  readonly validations = PRODUCT_FORM_VALIDATIONS;

  setFieldValue(field: keyof ProductFormValues, nextValue: unknown): void {
    const updated: Record<string, unknown> = {
      ...this.formValues(),
      [field]: nextValue,
    };
    this.emitValues(updated);
  }

  onFormInput(): void {
    const form = this.formRef();
    if (form) {
      this.emitValues({
        ...this.formValues(),
        ...form.value,
      });
    }
  }

  private emitValues(values: Record<string, unknown>): void {
    this.formValues.set(values);
    this.valuesChange.emit(values);
  }

  onSubmit(form: NgForm): void {
    this.submitted.set(true);

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const v = {
      ...this.formValues(),
      ...(form.value as Record<string, unknown>),
    };

    const payload: SaveProduct = {
      reference: String(v['reference'] ?? '').trim(),
      slug: String(v['slug'] ?? '').trim(),
      name: String(v['name'] ?? '').trim(),
      category: String(v['category'] ?? '').trim() as ProductCategory,
      description: String(v['description'] ?? '').trim(),
      shortDescription: String(v['shortDescription'] ?? '').trim(),
      price: Number(v['price']),
      unit: String(v['unit'] ?? '').trim(),
      stock: Number(v['stock']),
      stockStatus: String(v['stockStatus'] ?? '').trim() as StockStatus,
      image: String(v['image'] ?? '').trim(),
      images: this.parseMultiline(v['images']),
      isOrganic: Boolean(v['isOrganic']),
      isFeatured: Boolean(v['isFeatured']),
      origin: String(v['origin'] ?? '').trim(),
      conservation: String(v['conservation'] ?? '').trim(),
      packaging: String(v['packaging'] ?? '').trim(),
      tags: this.parseCommaSeparated(v['tags']),
      createdAt: String(v['createdAt'] ?? ''),
    };

    this.save.emit(payload);
  }

  private toFormValues(product: Product): ProductFormValues {
    const p = product as unknown as Record<string, unknown>;
    const rawImages = Array.isArray(p['images'])
      ? p['images'].join('\n')
      : String(p['images'] ?? '');
    const rawTags = Array.isArray(p['tags']) ? p['tags'].join(', ') : String(p['tags'] ?? '');
    const rawDate = String(p['createdAt'] ?? '');

    const rawPrice = p['price'];
    const parsedPrice =
      typeof rawPrice === 'number'
        ? rawPrice
        : rawPrice !== undefined && rawPrice !== null && rawPrice !== ''
          ? Number(rawPrice)
          : null;

    const rawStock = p['stock'];
    const parsedStock =
      typeof rawStock === 'number'
        ? rawStock
        : rawStock !== undefined && rawStock !== null && rawStock !== ''
          ? Number(rawStock)
          : null;

    return {
      reference: String(p['reference'] ?? ''),
      slug: String(p['slug'] ?? ''),
      name: String(p['name'] ?? ''),
      category: String(p['category'] ?? ''),
      price: parsedPrice !== null && !Number.isNaN(parsedPrice) ? parsedPrice : null,
      unit: String(p['unit'] ?? ''),
      stock: parsedStock !== null && !Number.isNaN(parsedStock) ? parsedStock : null,
      stockStatus: String(p['stockStatus'] ?? ''),
      image: String(p['image'] ?? ''),
      images: rawImages,
      shortDescription: String(p['shortDescription'] ?? ''),
      description: String(p['description'] ?? ''),
      origin: String(p['origin'] ?? ''),
      conservation: String(p['conservation'] ?? ''),
      packaging: String(p['packaging'] ?? ''),
      tags: rawTags,
      isOrganic: Boolean(p['isOrganic']),
      isFeatured: Boolean(p['isFeatured']),
      createdAt: rawDate.length >= 16 ? rawDate.slice(0, 16) : rawDate,
    };
  }

  onCancel(): void {
    this.submitted.set(false);
    this.cancel.emit();
  }

  getErrorMessage(field: ProductFormField, errors: ValidationErrors | null | undefined): string {
    return getProductFieldErrorMessage(field, errors);
  }

  private parseMultiline(value: unknown): string[] {
    if (Array.isArray(value)) return value.map(String).filter(Boolean);
    if (typeof value !== 'string') return [];
    return value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }

  private parseCommaSeparated(value: unknown): string[] {
    if (Array.isArray(value)) return value.map(String).filter(Boolean);
    if (typeof value !== 'string') return [];
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
}
