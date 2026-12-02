import { Params } from '@angular/router';

export interface Breadcrumb {
  label: string;
  routerLink?: string | any[];
  queryParams?: Params | null;
  icon?: string;
}
