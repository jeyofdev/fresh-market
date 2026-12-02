import { Component, WritableSignal, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { CategoryService } from '@app/services/category.service';
import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { DashboardHeader } from '@app/components/sections/dashboard-header-section/dashboard-header-section';
import { DashbordBreadcrump } from '@app/components/breadcrumb/dashboard-breadcrump/dashboard-breadcrump';
import { ProductService } from '@app/services/product.service';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

@Component({
  selector: 'app-dashboard-product-add',
  imports: [DashboardHeader, DashbordBreadcrump, FormsModule],
  templateUrl: './dashboard-product-add.html',
})
export class DashboardProductAdd {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  router: Router = inject(Router);

  categories: WritableSignal<CategoryShowcaseItem[]> = signal([]);

  ngOnInit(): void {
    this.categoryService
      .findAll()
      .pipe(tap((categories) => this.categories.set(categories)))
      .subscribe();
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.productService.save(form.value).subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard');
      },
      error: (error) => {
        console.error('Erreur lors de la création du produit :', error);
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/products']);
  }
}
