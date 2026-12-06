import { ActivatedRoute, Router } from '@angular/router';
import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import { catchError, of, switchMap, tap } from 'rxjs';

import { AddToCart } from '@features/cart/model/add-to-cart.model';
import { AuthService } from '@core/services/auth/auth.service';
import { Breadcrumb } from '@shared/ui/breadcrumb/breadcrumb';
import { Breadcrumb as BreadcrumbItem } from '@shared/models/breadcrumb.model';
import { CartService } from '@features/cart/services/cart.service';
import { Category } from '@features/category/models/category.model';
import { CategoryService } from '@features/category/services/category.service';
import { Product } from '@features/product/models/product.model';
import { ProductDetailsSection } from '@features/product/components/section/product-details-section/product-details-section';
import { ProductService } from '@features/product/services/product.service';
import { RelatedProductSection } from '@features/product/components/section/related-product-section/related-product-section';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-product-details',
  imports: [Breadcrumb, ProductDetailsSection, RelatedProductSection],
  templateUrl: './product-details.html',
})
export class ProductDetails {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  product: WritableSignal<Product | null> = signal<Product | null>(null);
  relatedProducts = signal<Product[]>([]);
  category: WritableSignal<Category | null> = signal<Category | null>(null);
  categoryLabel: WritableSignal<string> = signal<string>('');
  isLoading: WritableSignal<boolean> = signal<boolean>(true);
  notFound: WritableSignal<boolean> = signal<boolean>(false);

  readonly connectedUser = this.authService.currentUser();

  readonly isAddingToCart = signal(false);
  readonly addedToCart = signal(false);

  readonly isInCart = computed(() => {
    const currentId = this.product()?.id;
    if (currentId === undefined || currentId === null) return false;
    return this.cartService.cartProductIds().includes(String(currentId).trim());
  });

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

    this.route.paramMap
      .pipe(
        tap((params) =>
          console.log('[ProductDetails] paramMap:', params.keys, params.get('productId')),
        ),
        switchMap((params) => {
          const productId = params.get('productId');
          if (!productId) {
            this.isLoading.set(false);
            this.notFound.set(true);
            return of(null);
          }

          this.isLoading.set(true);
          this.notFound.set(false);

          return this.productService.findById(productId).pipe(
            tap((product) => console.log('[ProductDetails] product ->', product)),
            catchError((err) => {
              console.error('[ProductDetails] erreur product:', err);
              this.notFound.set(true);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((product) => {
        this.product.set(product);
        this.isLoading.set(false);

        if (!product) {
          this.relatedProducts.set([]);
          return;
        }

        this.categoryLabel.set(product.category);

        this.categoryService
          .findById(product.category)
          .pipe(
            catchError(() => of(null)),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((category) => {
            console.log('[ProductDetails] category ->', category);
            this.category.set(category);
            if (category?.title) {
              this.categoryLabel.set(category.title);
            }
          });

        this.productService
          .findRelated(product.id, 3)
          .pipe(
            catchError(() => of([])),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((related) => {
            console.log('[ProductDetails] related ->', related);
            this.relatedProducts.set(related);
          });
      });
  }

  breadcrumbItems = computed<BreadcrumbItem[]>(() => {
    const currentCategory = this.product()?.category ?? null;
    const label = this.categoryLabel() || currentCategory || '';

    const items: BreadcrumbItem[] = [
      {
        label: 'Retour au catalogue',
        routerLink: ['/'],
        icon: 'arrow_back',
      },
    ];

    if (label) {
      items.push({
        label,
        routerLink: ['/'],
        queryParams: currentCategory ? { category: currentCategory } : null,
      });
    }

    return items;
  });

  onAddToCart(event: AddToCart): void {
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/auth/login']);
      return;
    }

    if (this.isAddingToCart()) return;

    this.isAddingToCart.set(true);
    this.addedToCart.set(false);

    this.cartService.addProductIdToCart(String(event.product.id), event.quantity).subscribe({
      next: () => {
        this.isAddingToCart.set(false);
        this.addedToCart.set(true);
        setTimeout(() => this.addedToCart.set(false), 1800);
      },
      error: (err) => {
        console.error('[ProductDetail] Erreur lors de l’ajout au panier :', err);
        this.isAddingToCart.set(false);
      },
    });
  }

  onRemoveFromCart(product: Product): void {
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/auth/login']);
      return;
    }

    if (this.isAddingToCart()) return;

    this.isAddingToCart.set(true);
    this.addedToCart.set(false);

    this.cartService.removeProductIdFromCart(String(product.id)).subscribe({
      next: () => {
        this.isAddingToCart.set(false);
      },
      error: (err) => {
        console.error('[ProductDetail] Erreur lors du retrait du panier :', err);
        this.isAddingToCart.set(false);
      },
    });
  }
}
