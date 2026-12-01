import { CategoryShowcaseSection } from '@app/components/sections/category-showcase-section/category-showcase-section';
import { Component, signal } from '@angular/core';
import { ProductHeroSection } from '@app/components/sections/hero/product-hero-section/product-hero-section';

@Component({
  selector: 'app-home',
  imports: [ProductHeroSection, CategoryShowcaseSection],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  selectedCategory = signal<string>('all');

  onCategorySelected(category: string): void {
    this.selectedCategory.set(category);
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  }
}
