import { Component, input } from '@angular/core';

import { Breadcrumb as BreadcrumbItem } from '@shared/models/breadcrumb.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink],
  templateUrl: './breadcrumb.html',
})
export class Breadcrumb {
  items = input.required<BreadcrumbItem[]>();
  currentLabel = input.required<string>();

  reference = input<string | null>(null);
  ariaLabel = input<string>("Fil d'Ariane");
}
