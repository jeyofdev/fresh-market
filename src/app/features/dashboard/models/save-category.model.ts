import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';

export type SaveCategory = Omit<CategoryShowcaseItem, 'id'>;
export type UpdateCategory = Omit<CategoryShowcaseItem, 'id'>;
