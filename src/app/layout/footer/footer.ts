import { Component, input } from '@angular/core';

import { FooterVariant } from '@shared/types/type';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
})
export class Footer {
  variant = input<FooterVariant>('default');
}
