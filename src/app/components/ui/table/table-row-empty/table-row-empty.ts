import { Component, input } from '@angular/core';

@Component({
  selector: 'app-table-row-empty',
  imports: [],
  templateUrl: './table-row-empty.html',
})
export class TableRowEmpty {
  label = input.required<string>();
}
