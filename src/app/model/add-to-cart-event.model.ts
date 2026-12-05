import { Product } from '@app/model/product.model';

export interface AddToCartEvent {
  product: Product;
  quantity: number;
}
