import { ProductFieldValidation } from '@features/dashboard/models/product-field-validation.model';
import { ProductFormField } from '@shared/types/type';
import { ValidationErrors } from '@angular/forms';
import { getFieldErrorMessage } from '@shared/validations/form-validation';

export const PRODUCT_FORM_VALIDATIONS: Record<ProductFormField, ProductFieldValidation> = {
  reference: {
    required: true,
    messages: {
      required: 'La référence est requise.',
    },
  },
  name: {
    required: true,
    minLength: 2,
    messages: {
      required: 'Le nom du produit est requis.',
      minlength: 'Le nom du produit doit contenir au moins 2 caractères.',
    },
  },
  category: {
    required: true,
    messages: {
      required: 'La catégorie est requise.',
    },
  },
  price: {
    required: true,
    min: 0.1,
    step: 0.1,
    messages: {
      required: 'Le prix est requis.',
      min: 'Le prix doit être supérieur ou égal à 0,1 €.',
    },
    fallbackMessage: 'Prix invalide.',
  },
  unit: {
    required: true,
    messages: {
      required: 'Une unité est requise.',
    },
  },
  stock: {
    required: true,
    min: 0,
    step: 1,
    messages: {
      required: 'La quantité en stock est requise.',
      min: 'Le stock doit être supérieur ou égal à 0.',
    },
    fallbackMessage: 'Quantité invalide.',
  },
  image: {
    required: true,
    pattern: 'https?://.+',
    messages: {
      required: 'L’URL de l’image est requise.',
      pattern: 'Veuillez saisir une URL valide commençant par http:// ou https://.',
    },
  },
  shortDescription: {
    required: true,
    maxLength: 160,
    messages: {
      required: 'La description courte est requise.',
      maxlength: 'La description courte ne peut pas dépasser 160 caractères.',
    },
  },
  description: {
    required: true,
    minLength: 10,
    messages: {
      required: 'La description est requise.',
      minlength: 'La description doit contenir au moins 10 caractères.',
    },
  },
  origin: {
    required: true,
    messages: {
      required: 'L’origine est requise.',
    },
  },
  conservation: {
    required: true,
    messages: {
      required: 'La conservation est requise.',
    },
  },
  packaging: {
    required: true,
    messages: {
      required: 'Le conditionnement est requis.',
    },
  },
  tags: {
    messages: {},
  },
  createdAt: {
    required: true,
    messages: {
      required: 'La date de création est requise.',
    },
  },
};

export function getProductFieldErrorMessage(
  field: ProductFormField,
  errors: ValidationErrors | null | undefined,
): string {
  return getFieldErrorMessage(PRODUCT_FORM_VALIDATIONS, field, errors);
}
