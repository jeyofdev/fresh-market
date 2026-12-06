import { ActionButtonVariant, ButtonColor, ButtonSpacing, IconPosition } from '@shared/types/type';
import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  imports: [],
  templateUrl: './button.html',
})
export class Button {
  buttonId = input<string | undefined>(undefined);
  label = input.required<string>();
  icon = input<string | undefined>(undefined);
  iconPosition = input<IconPosition>('left');
  variant = input<ActionButtonVariant>('default');
  spacing = input<ButtonSpacing>('default');
  color = input<ButtonColor>('default');
  type = input<'button' | 'submit' | 'reset'>('button');
  disabled = input<boolean>(false);
  fullWidth = input<boolean>(false);

  colorClasses = input<string>(
    'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container hover:text-light-on-secondary-container',
  );

  clicked = output<Event>();

  readonly isLarge = computed(() => this.spacing() === 'large');
  readonly isWithIcon = computed(() => this.variant() === 'cta');
  readonly isPagination = computed(() => this.variant() === 'pagination');
  readonly isCartAdd = computed(() => this.variant() === 'cart-add');
  readonly isCartRemove = computed(() => this.variant() === 'cart-remove');
  readonly isCart = computed(() => this.isCartAdd() || this.isCartRemove());
  readonly isCancel = computed(() => this.variant() === 'cancel');
  readonly isDelete = computed(() => this.variant() === 'delete');

  readonly iconSizeClass = computed(() =>
    this.isCart() && this.isLarge() ? 'text-title-lg' : 'text-title-md',
  );

  readonly computedClass = computed(() => {
    if (this.isWithIcon()) {
      return 'justify-center px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container duration-state-change shrink-0';
    }

    if (this.isPagination()) {
      return 'px-gutter-md py-gutter-xs border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low';
    }

    if (this.isCart()) {
      const baseCart = this.isLarge()
        ? 'justify-center gap-gutter-sm px-gutter-xl py-gutter-md duration-state-change ease-state-change'
        : 'px-gutter-md py-gutter-xs font-label text-label-md duration-state-change';

      const palette = this.isCartAdd()
        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
        : 'bg-success-container text-on-success-container hover:opacity-90';

      return `${baseCart} ${palette}`;
    }

    if (this.isCancel()) {
      return 'justify-center px-gutter-lg py-gutter-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low duration-state-change';
    }

    if (this.isDelete()) {
      return 'justify-center px-gutter-xl py-gutter-sm bg-light-error text-light-on-error hover:opacity-90 duration-state-change';
    }

    const colors: Record<ButtonColor, string> = {
      default: this.colorClasses(),
      primary:
        'border-transparent bg-light-primary text-light-on-primary hover:bg-light-primary-container',
      danger: 'border-transparent bg-light-error text-white hover:bg-red-700',
      success: 'border-transparent bg-success-container text-on-success-container hover:opacity-90',
      warning: 'border-transparent bg-amber-500 text-white hover:bg-amber-600',
    };

    return `px-gutter-md py-gutter-xs border ${colors[this.color()]}`;
  });
}
