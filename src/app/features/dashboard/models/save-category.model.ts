import { Category } from '@features/category/models/category.model';

export interface SaveCategory extends Omit<Category, 'id'> {}
export interface UpdateCategory extends Omit<Category, 'id'> {}
