import { CategoryFieldValidation } from '@features/dashboard/models/category-field-validation.model';
import { CategoryFormField } from '@shared/types/type';
import { ValidationErrors } from '@angular/forms';
import { getFieldErrorMessage } from '@shared/validations/form-validation';

export const CATEGORY_FORM_VALIDATIONS: Record<CategoryFormField, CategoryFieldValidation> = {
  title: {
    required: true,
    minLength: 2,
    maxLength: 80,
    messages: {
      required: 'Veuillez saisir un nom de catégorie.',
      minlength: 'Le nom doit contenir au moins 2 caractères.',
      maxlength: 'Le nom ne peut pas dépasser 80 caractères.',
    },
  },
  imageSrc: {
    pattern: 'https?://.+',
    messages: {
      pattern: 'Veuillez saisir une URL valide commençant par http:// ou https://.',
    },
  },
  imageAlt: {
    maxLength: 120,
    messages: {
      maxlength: 'Le texte alternatif ne peut pas dépasser 120 caractères.',
    },
  },
  stitchSrc: {
    maxLength: 200,
    messages: {
      maxlength: 'La source Stitch ne peut pas dépasser 200 caractères.',
    },
  },
};

export function getCategoryFieldErrorMessage(
  field: CategoryFormField,
  errors: ValidationErrors | null | undefined,
): string {
  return getFieldErrorMessage(CATEGORY_FORM_VALIDATIONS, field, errors);
}
