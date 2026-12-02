import { Component, WritableSignal, computed, effect, inject, signal } from '@angular/core';

import { CategoryShowcaseSection } from '@app/components/sections/category-showcase-section/category-showcase-section';
import { PriceRange } from '@app/model/price-range.model';
import { Product } from '@app/model/product.model';
import { ProductCard } from '@app/components/card/product-card/product-card';
import { ProductHeroSection } from '@app/components/sections/hero/product-hero-section/product-hero-section';
import { ProductListSection } from '@app/components/sections/product-list-section/product-list-section';
import { ProductService } from '@app/services/product.service';
import { RouterLink } from '@angular/router';
import { SortOption } from '@app/types/type';

@Component({
  selector: 'app-home',
  imports: [ProductHeroSection, CategoryShowcaseSection, ProductListSection, ProductCard, RouterLink],
  templateUrl: './home.html',
})
export class Home {
  private productService = inject(ProductService);

  readonly pageSize = 6;

  products: WritableSignal<Product[]> = signal<Product[]>([]);
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('all');
  priceMin = signal<number | null>(null);
  priceMax = signal<number | null>(null);
  sortBy = signal<SortOption>('default');
  currentPage = signal<number>(1);
  cartItemAdded = signal<Product | null>(null);

  filteredProducts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const category = this.selectedCategory();
    const min = this.priceMin();
    const max = this.priceMax();
    const sort = this.sortBy();

    const list = this.products().filter((item) => {
      console.log(item.category, category);

      if (category !== 'all' && item.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (
        query &&
        !item.name.toLowerCase().includes(query) &&
        !item.origin.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (min !== null && item.price < min) {
        return false;
      }
      if (max !== null && item.price > max) {
        return false;
      }
      return true;
    });

    if (sort === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  });

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize)),
  );

  paginatedProducts = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });

  constructor() {
    effect(() => {
      // Réinitialise à la page 1 dès qu'un critère de filtre ou de tri change
      this.searchQuery();
      this.selectedCategory();
      this.priceMin();
      this.priceMax();
      this.sortBy();
      this.currentPage.set(1);
    });
  }

  ngOnInit(): void {
    this.productService.findAll().subscribe({
      next: (students: Product[]) => this.products.set(students),
      error: (error) => console.error('Erreur de récupération :', error),
    });
  }

  onCategorySelected(category: string): void {
    this.selectedCategory.set(category);
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  }

  onPriceRangeChange(range: PriceRange): void {
    this.priceMin.set(range.min);
    this.priceMax.set(range.max);
  }

  onResetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('all');
    this.priceMin.set(null);
    this.priceMax.set(null);
    this.sortBy.set('default');
    this.currentPage.set(1);
  }

  onAddToCart(product: Product): void {
    this.cartItemAdded.set(product);
  }
}
