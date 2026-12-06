import { Product } from '@features/product/models/product.model';

export interface ProductFormValues extends Omit<
  Product,
  'id' | 'category' | 'price' | 'stock' | 'stockStatus' | 'tags' | 'images'
> {
  category: string;
  price: number | null;
  stock: number | null;
  stockStatus: string;
  tags: string;
  images: string;
}
