import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { SaveCategory, UpdateCategory } from '@features/dashboard/models/save-category.model';

import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private httpClient: HttpClient = inject(HttpClient);
  private BASE_URL = 'http://localhost:3000';

  findAll(): Observable<CategoryShowcaseItem[]> {
    return this.httpClient
      .get<CategoryShowcaseItem[]>(`${this.BASE_URL}/categories`)
      .pipe(map((categories) => categories));
  }

  findById(categoryId: string): Observable<CategoryShowcaseItem> {
    return this.httpClient
      .get<CategoryShowcaseItem>(`${this.BASE_URL}/categories/${categoryId}`)
      .pipe(map((category) => category));
  }

  save(formValue: SaveCategory): Observable<CategoryShowcaseItem> {
    return this.httpClient
      .post<CategoryShowcaseItem>(`${this.BASE_URL}/categories`, formValue)
      .pipe(map((category) => category));
  }

  update(categoryId: string, formValue: UpdateCategory): Observable<CategoryShowcaseItem> {
    return this.httpClient
      .put<CategoryShowcaseItem>(`${this.BASE_URL}/categories/${categoryId}`, formValue)
      .pipe(map((category) => category));
  }

  delete(categoryId: string): Observable<CategoryShowcaseItem> {
    return this.httpClient
      .delete<CategoryShowcaseItem>(`${this.BASE_URL}/categories/${categoryId}`)
      .pipe(map((categories) => categories));
  }
}
