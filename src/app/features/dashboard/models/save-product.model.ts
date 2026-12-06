import { Product } from '@features/product/models/product.model';

export interface SaveProduct extends Omit<Product, 'id'> {}
