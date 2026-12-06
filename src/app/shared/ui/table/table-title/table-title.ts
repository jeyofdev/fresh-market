import { Component, input } from '@angular/core';

@Component({
  selector: 'app-table-title',
  imports: [],
  templateUrl: './table-title.html',
})
export class TableTitle {
  label = input.required<string>();
}
