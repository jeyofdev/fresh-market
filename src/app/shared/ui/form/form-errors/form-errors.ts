import { Component, computed, input } from '@angular/core';

import { FieldErrorMessages } from '@shared/types/type';
import { ValidationErrors } from '@angular/forms';

@Component({
  selector: 'app-form-errors',
  imports: [],
  templateUrl: './form-errors.html',
})
export class FormErrors {
  errors = input<ValidationErrors | null | undefined>(null);
  messages = input<FieldErrorMessages>({});
  show = input<boolean>(false);
  fallbackMessage = input<string>('Champ invalide.');
  fieldLabel = input<string>('');
  id = input<string | undefined>(undefined);

  readonly activeMessage = computed<string | null>(() => {
    if (!this.show()) {
      return null;
    }

    const validationErrors = this.errors();
    if (!validationErrors) {
      return null;
    }

    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length === 0) {
      return null;
    }

    const customMessages = this.messages();

    for (const key of errorKeys) {
      if (customMessages[key]) {
        return customMessages[key];
      }
    }

    return this.buildDefaultMessage(errorKeys[0], validationErrors[errorKeys[0]]);
  });

  private buildDefaultMessage(errorKey: string, errorValue: unknown): string {
    const label = this.fieldLabel().trim();
    const subject = label ? `« ${label} »` : 'Ce champ';

    switch (errorKey) {
      case 'required':
        return `${subject} est requis.`;
      case 'minlength': {
        const reqLen = (errorValue as { requiredLength?: number } | undefined)?.requiredLength;
        return reqLen
          ? `${subject} doit contenir au moins ${reqLen} caractères.`
          : `${subject} est trop court.`;
      }
      case 'maxlength': {
        const reqLen = (errorValue as { requiredLength?: number } | undefined)?.requiredLength;
        return reqLen
          ? `${subject} ne peut pas dépasser ${reqLen} caractères.`
          : `${subject} est trop long.`;
      }
      case 'min': {
        const minVal = (errorValue as { min?: number | string } | undefined)?.min;
        return minVal !== undefined
          ? `${subject} doit être supérieur ou égal à ${minVal}.`
          : `${subject} est inférieur au minimum autorisé.`;
      }
      case 'max': {
        const maxVal = (errorValue as { max?: number | string } | undefined)?.max;
        return maxVal !== undefined
          ? `${subject} doit être inférieur ou égal à ${maxVal}.`
          : `${subject} dépasse le maximum autorisé.`;
      }
      case 'pattern':
        return `${subject} ne respecte pas le format attendu.`;
      case 'email':
        return 'Veuillez saisir une adresse e-mail valide.';
      default:
        return this.fallbackMessage();
    }
  }
}
