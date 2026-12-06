import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { SaveCategory, UpdateCategory } from '@features/dashboard/models/save-category.model';

import { Category } from '@features/category/models/category.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private httpClient: HttpClient = inject(HttpClient);
  private BASE_URL = environment.apiUrl;

  findAll(): Observable<Category[]> {
    return this.httpClient
      .get<Category[]>(`${this.BASE_URL}/categories`)
      .pipe(map((categories) => categories));
  }

  findById(categoryId: string): Observable<Category> {
    return this.httpClient
      .get<Category>(`${this.BASE_URL}/categories/${categoryId}`)
      .pipe(map((category) => category));
  }

  save(formValue: SaveCategory): Observable<Category> {
    return this.httpClient
      .post<Category>(`${this.BASE_URL}/categories`, formValue)
      .pipe(map((category) => category));
  }

  update(categoryId: string, formValue: UpdateCategory): Observable<Category> {
    return this.httpClient
      .put<Category>(`${this.BASE_URL}/categories/${categoryId}`, formValue)
      .pipe(map((category) => category));
  }

  delete(categoryId: string): Observable<Category> {
    return this.httpClient
      .delete<Category>(`${this.BASE_URL}/categories/${categoryId}`)
      .pipe(map((categories) => categories));
  }
}
