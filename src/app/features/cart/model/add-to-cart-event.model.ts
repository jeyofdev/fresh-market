import { Product } from '@features/product/models/product.model';

export interface AddToCartEvent {
  product: Product;
  quantity: number;
}
