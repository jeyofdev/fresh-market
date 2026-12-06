import {
  Component,
  DestroyRef,
  WritableSignal,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '@core/services/auth/auth.service';
import { CartService } from '@features/cart/services/cart.service';
import { CategoryShowcaseSection } from '@features/category/components/section/category-showcase-section/category-showcase-section';
import { PriceRange } from '@shared/models/price-range.model';
import { Product } from '@features/product/models/product.model';
import { ProductCard } from '@features/product/components/card/product-card/product-card';
import { ProductHeroSection } from '@features/product/components/section/hero-section/product-hero-section/product-hero-section';
import { ProductListSection } from '@features/product/components/section/product-list-section/product-list-section';
import { ProductService } from '@features/product/services/product.service';
import { Router } from '@angular/router';
import { SortOption } from '@shared/types/type';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-home',
  imports: [ProductHeroSection, CategoryShowcaseSection, ProductListSection, ProductCard],
  templateUrl: './home.html',
})
export class Home {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly pageSize = 6;

  products: WritableSignal<Product[]> = signal<Product[]>([]);
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('all');
  priceMin = signal<number | null>(null);
  priceMax = signal<number | null>(null);
  sortBy = signal<SortOption>('default');
  currentPage = signal<number>(1);
  cartItemAdded = signal<Product | null>(null);
  readonly submittingProductId = signal<string | null>(null);

  readonly cartProductIds = this.cartService.cartProductIds;

  readonly connectedUser = this.authService.currentUser();

  filteredProducts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const category = this.selectedCategory();
    const min = this.priceMin();
    const max = this.priceMax();
    const sort = this.sortBy();

    const list = this.products().filter((item) => {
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
    const userId = this.authService.currentUser()?.id;

    if (
      userId !== undefined &&
      userId !== null &&
      String(userId).trim() !== '' &&
      !this.cartService.activeCart()
    ) {
      this.cartService
        .findById(String(userId))
        .pipe(
          catchError(() => of(undefined)),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe();
    }

    this.productService.findAll().subscribe({
      next: (students: Product[]) => this.products.set(students),
      error: (error) => console.error('Erreur de récupération :', error),
    });
  }

  isProductInCart(productId: string | number): boolean {
    return this.cartProductIds().includes(String(productId).trim());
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
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/auth/login']);
      return;
    }

    const id = String(product.id).trim();
    if (this.submittingProductId() === id) return;

    this.submittingProductId.set(id);
    this.cartItemAdded.set(product);

    this.cartService.addProductIdToCart(id, 1).subscribe({
      next: () => {
        this.submittingProductId.set(null);
      },
      error: (err) => {
        console.error('[Home] Erreur ajout au panier :', err);
        this.submittingProductId.set(null);
      },
    });
  }

  onRemoveFromCart(product: Product): void {
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/auth/login']);
      return;
    }

    const id = String(product.id).trim();
    if (this.submittingProductId() === id) return;

    this.submittingProductId.set(id);

    this.cartService.removeProductIdFromCart(id).subscribe({
      next: () => {
        this.submittingProductId.set(null);
      },
      error: (err) => {
        console.error('[Home] Erreur retrait du panier :', err);
        this.submittingProductId.set(null);
      },
    });
  }
}
