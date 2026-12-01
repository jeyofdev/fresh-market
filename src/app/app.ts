import { Component, signal } from '@angular/core';

import { HlmButtonImports } from '@app/components/ui/button/src';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HlmButtonImports],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('fresh-market');
}
