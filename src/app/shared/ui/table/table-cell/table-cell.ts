import { Component, computed, input } from '@angular/core';

import { TableCellVariant } from '@shared/types/type';

const VARIANT_CLASSES: Record<TableCellVariant, string> = {
  primary: 'px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface font-medium',
  secondary: 'px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface-variant',
  numeric: 'px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface tabular-nums',
  badge: 'px-gutter-md py-gutter-md font-label text-label-md tabular-nums',
  actions: 'px-gutter-lg py-gutter-md text-right',
};

@Component({
  selector: 'td[appTableCell]',
  imports: [],
  templateUrl: './table-cell.html',
  host: {
    '[class]': 'hostClass()',
  },
})
export class TableCell {
  variant = input<TableCellVariant>('secondary');

  readonly hostClass = computed(() => VARIANT_CLASSES[this.variant()]);
}
