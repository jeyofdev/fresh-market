import { Component, WritableSignal, inject, input, output, signal } from '@angular/core';

import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';

@Component({
  selector: 'app-category-showcase-section',
  imports: [],
  templateUrl: './category-showcase-section.html',
  styleUrl: './category-showcase-section.css',
})
export class CategoryShowcaseSection {
  private categoryService = inject(CategoryService);

  ariaLabel = input<string>('Explorer par univers');
  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);

  categorySelect = output<string>();

  ngOnInit(): void {
    this.categoryService.findAll().subscribe({
      next: (students: CategoryShowcaseItem[]) => this.categories.set(students),
      error: (error) => console.error('Erreur de récupération :', error),
    });
  }

  onSelect(category: string): void {
    this.categorySelect.emit(category);
  }
}
