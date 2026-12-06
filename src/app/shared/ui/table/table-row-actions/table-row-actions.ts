import { Component, input, output } from '@angular/core';

import { Button } from '../../button/button/button';

@Component({
  selector: 'app-table-row-actions',
  imports: [Button],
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
