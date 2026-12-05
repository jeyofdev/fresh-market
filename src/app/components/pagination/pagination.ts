import { Component, computed, input, output } from '@angular/core';

import { Button } from '../ui/button/button/button';

@Component({
  selector: 'app-pagination',
  imports: [Button],
  templateUrl: './pagination.html',
})
export class ProductPagination {
  currentPage = input<number>(1);
  totalPages = input<number>(1);

  pageChange = output<number>();

  pages = computed(() => {
    const total = Math.max(1, this.totalPages());
    return Array.from({ length: total }, (_, index) => index + 1);
  });

  goToPage(page: number): void {
    const total = this.totalPages();
    if (page >= 1 && page <= total && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }

  prevPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }
}
