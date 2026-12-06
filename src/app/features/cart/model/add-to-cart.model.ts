import { Product } from '@features/product/models/product.model';

export interface AddToCart {
  product: Product;
  quantity: number;
}
