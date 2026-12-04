import { ValidationErrors } from '@angular/forms';

export interface FieldValidationRule {
  messages: Record<string, string>;
  fallbackMessage?: string;
}

export function getFieldErrorMessage<TField extends string, TRule extends FieldValidationRule>(
  validations: Record<TField, TRule>,
  field: TField,
  errors: ValidationErrors | null | undefined,
): string {
  if (!errors) {
    return '';
  }

  const config = validations[field];
  const errorKeys = Object.keys(errors);

  if (!config || errorKeys.length === 0) {
    return '';
  }

  for (const key of errorKeys) {
    if (config.messages[key]) {
      return config.messages[key];
    }
  }

  return config.fallbackMessage ?? '';
}
