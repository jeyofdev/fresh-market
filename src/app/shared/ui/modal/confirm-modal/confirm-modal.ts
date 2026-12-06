import { Component, HostListener, computed, input, output } from '@angular/core';

import { Button } from '../../button/button/button';
import { ConfirmModalVariant } from '@shared/types/type';

@Component({
  selector: 'app-confirm-modal',
  imports: [Button],
  templateUrl: './confirm-modal.html',
})
export class ConfirmModal {
  title = input.required<string>();
  description = input.required<string>();
  confirmLabel = input<string>('Confirmer');
  submittingLabel = input<string>('Traitement...');
  cancelLabel = input<string>('Annuler');
  icon = input<string>('warning');
  variant = input<ConfirmModalVariant>('danger');
  submitting = input<boolean>(false);
  dialogId = input<string>('confirm-modal');

  confirm = output<void>();
  cancel = output<void>();

  readonly isDanger = computed(() => this.variant() === 'danger');

  readonly titleId = computed(() => `${this.dialogId()}-title`);

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (!this.submitting()) {
      this.onCancel();
    }
  }

  onCancel(): void {
    if (this.submitting()) {
      return;
    }
    this.cancel.emit();
  }

  onConfirm(): void {
    if (this.submitting()) {
      return;
    }
    this.confirm.emit();
  }
}
