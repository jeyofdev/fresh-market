import { Component, WritableSignal, inject, input, output, signal } from '@angular/core';

import { CategoryService } from '@features/category/services/category.service';
import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';

@Component({
  selector: 'app-category-showcase-section',
  imports: [],
  templateUrl: './category-showcase-section.html',
})
export class CategoryShowcaseSection {
  private categoryService = inject(CategoryService);

  ariaLabel = input<string>('Explorer par univers');
  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);

  categorySelect = output<string>();

  ngOnInit(): void {
    this.categoryService.findAll().subscribe({
      next: (categories: CategoryShowcaseItem[]) => this.categories.set(categories),
      error: (error) => console.error('Erreur de récupération :', error),
    });
  }

  onSelect(category: string): void {
    this.categorySelect.emit(category);
  }
}
