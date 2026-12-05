import {
  CATEGORY_FORM_VALIDATIONS,
  getCategoryFieldErrorMessage,
} from '@app/validations/category-form.validation';
import { Component, computed, effect, input, output, signal } from '@angular/core';
import { FormsModule, NgForm, ValidationErrors } from '@angular/forms';

import { Button } from '@app/components/ui/button/button/button';
import { CategoryFormField } from '@app/types/type';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { FormResetButton } from '@app/components/button/form-reset-button/form-reset-button';
import { FormSubmitButton } from '@app/components/button/form-submit-button/form-submit-button';
import { SaveCategory } from '@app/model/save-category';
import { TextField } from '@app/components/ui/form/text-field/text-field';

@Component({
  selector: 'app-category-form',
  imports: [FormsModule, TextField, FormResetButton, FormSubmitButton, Button],
  templateUrl: './category-form.html',
})
export class CategoryForm {
  editingCategory = input<CategoryShowcaseItem | null | undefined>(undefined);

  saveCategory = output<SaveCategory>();
  cancelEdit = output<void>();

  readonly title = signal<string>('');
  readonly subtitle = signal<string>('');
  readonly imageSrc = signal<string>('');
  readonly imageAlt = signal<string>('');
  readonly stitchSrc = signal<string>('');
  readonly submitted = signal<boolean>(false);

  private lastEditingId: string | null = null;

  constructor() {
    effect(() => {
      const target = this.editingCategory();
      const targetId = target?.id ?? null;

      if (targetId !== this.lastEditingId) {
        this.lastEditingId = targetId;
        this.title.set(target?.title ?? '');
        this.subtitle.set(target?.subtitle ?? '');
        this.imageSrc.set(target?.imageSrc ?? '');
        this.imageAlt.set(target?.imageAlt ?? '');
        this.stitchSrc.set(target?.stitchSrc ?? '');
        this.submitted.set(false);
      }
    });
  }

  readonly isEditing = computed(() => {
    const id = this.editingCategory()?.id;
    return typeof id === 'string' && id.trim().length > 0 && !id.startsWith('prefill-cat-');
  });

  readonly formTitle = computed(() =>
    this.isEditing() ? 'Modifier la catégorie' : 'Nouvelle catégorie',
  );

  readonly modeBadge = computed(() => (this.isEditing() ? 'Édition' : 'Ajout'));

  readonly submitLabel = computed(() => (this.isEditing() ? 'Enregistrer' : 'Ajouter'));

  readonly submitIcon = computed(() => (this.isEditing() ? 'check' : 'add'));

  readonly validations = CATEGORY_FORM_VALIDATIONS;

  onSubmit(form: NgForm): void {
    this.submitted.set(true);
    form.control.markAllAsTouched();

    const trimmedTitle = this.title().trim();
    const trimmedSubtitle = this.subtitle().trim();
    const trimmedImageSrc = this.imageSrc().trim();
    const trimmedImageAlt = this.imageAlt().trim() || trimmedTitle;
    const trimmedStitchSrc = this.stitchSrc().trim();

    if (form.invalid || !trimmedTitle) {
      return;
    }

    const payload: SaveCategory = {
      title: trimmedTitle,
      subtitle: trimmedSubtitle,
      imageSrc: trimmedImageSrc,
      imageAlt: trimmedImageAlt,
      ...(trimmedStitchSrc ? { stitchSrc: trimmedStitchSrc } : {}),
    };

    this.saveCategory.emit(payload);

    if (!this.isEditing()) {
      this.resetFields(form);
    }
  }

  onCancel(): void {
    this.title.set('');
    this.subtitle.set('');
    this.imageSrc.set('');
    this.imageAlt.set('');
    this.stitchSrc.set('');
    this.submitted.set(false);
    this.lastEditingId = null;
    this.cancelEdit.emit();
  }

  private resetFields(form: NgForm): void {
    this.title.set('');
    this.subtitle.set('');
    this.imageSrc.set('');
    this.imageAlt.set('');
    this.stitchSrc.set('');
    this.submitted.set(false);
    form.resetForm({
      title: '',
      subtitle: '',
      imageSrc: '',
      imageAlt: '',
      stitchSrc: '',
    });
  }

  getErrorMessage(field: CategoryFormField, errors: ValidationErrors | null | undefined): string {
    return getCategoryFieldErrorMessage(field, errors);
  }
}
