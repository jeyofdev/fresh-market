import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  imports: [],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  value = input<string>('');
  placeholder = input<string>('Rechercher un fruit, légume ou épice...');
  srLabel = input<string>('Rechercher par mot-clé');
  inputId = input<string>('search-input');

  searchChange = output<string>();

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchChange.emit(target.value);
  }
}
