import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-table-row-actions',
  imports: [],
  templateUrl: './table-row-actions.html',
})
export class TableRowActions {
  editLabel = input<string>('Modifier');
  deleteLabel = input<string>('Supprimer');
  editIcon = input<string>('edit');
  deleteIcon = input<string>('delete');
  disabled = input<boolean>(false);

  editClick = output<void>();
  deleteClick = output<void>();
}
