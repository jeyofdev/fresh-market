import { Component, computed, effect, input, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { SaveCategory } from '@app/model/save-category';

@Component({
  selector: 'app-category-form',
  imports: [FormsModule],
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
    return typeof id === 'string' && id.trim().length > 0;
  });

  readonly formTitle = computed(() =>
    this.isEditing() ? 'Modifier la catégorie' : 'Nouvelle catégorie',
  );

  readonly modeBadge = computed(() => (this.isEditing() ? 'Édition' : 'Ajout'));

  readonly submitLabel = computed(() => (this.isEditing() ? 'Enregistrer' : 'Ajouter'));

  readonly submitIcon = computed(() => (this.isEditing() ? 'check' : 'add'));

  readonly showTitleError = computed(() => this.submitted() && this.title().trim().length === 0);

  onSubmit(form: NgForm): void {
    this.submitted.set(true);

    const trimmedTitle = this.title().trim();
    const trimmedSubtitle = this.subtitle().trim();
    const trimmedImageSrc = this.imageSrc().trim();
    const trimmedImageAlt = this.imageAlt().trim() || trimmedTitle;
    const trimmedStitchSrc = this.stitchSrc().trim();

    if (!trimmedTitle || form.invalid) {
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
      this.resetForm(form);
    }
  }

  onCancel(): void {
    this.submitted.set(false);
    this.title.set('');
    this.subtitle.set('');
    this.imageSrc.set('');
    this.imageAlt.set('');
    this.stitchSrc.set('');
    this.lastEditingId = null;
    this.cancelEdit.emit();
  }

  private resetForm(form: NgForm): void {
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
}
