import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';

export type SaveCategory = Omit<CategoryShowcaseItem, 'id'>;
export type UpdateCategory = Omit<CategoryShowcaseItem, 'id'>;
