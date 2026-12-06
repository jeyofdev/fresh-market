import { Component, computed, input } from '@angular/core';

import { FormSubmitButtonVariant } from '@shared/types/type';

@Component({
  selector: 'app-form-submit-button',
  imports: [],
  templateUrl: './form-submit-button.html',
})
export class FormSubmitButton {
  variant = input<FormSubmitButtonVariant>('default');
  label = input.required<string>();
  icon = input<string>('login');
  loading = input<boolean>(false);
  disabled = input<boolean>(false);

  readonly isCompact = computed(() => this.variant() === 'with-icon');

  readonly componentId = computed(() => (this.isCompact() ? 'button-with-icon' : 'button-primary'));

  readonly componentVariant = computed(() => (this.isCompact() ? 'with-icon' : 'primary'));

  readonly buttonClasses = computed(() =>
    this.isCompact()
      ? 'flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 disabled:pointer-events-none cursor-pointer'
      : 'mt-gutter-sm w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change disabled:opacity-60 disabled:pointer-events-none cursor-pointer',
  );
}
