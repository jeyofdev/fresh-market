import { Component, input } from '@angular/core';

import { TableHeadAlign } from '@shared/types/type';

@Component({
  selector: 'th[appTableHead]',
  imports: [],
  templateUrl: './table-head.html',
})
export class TableHead {
  label = input.required<string>();
  align = input<TableHeadAlign>('left');
}
