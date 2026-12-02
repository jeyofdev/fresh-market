import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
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
}
