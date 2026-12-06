import { ProductCategory, StockStatus } from '@shared/types/type';

export interface Product {
  id: string;
  reference: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  shortDescription: string;
  price: number;
  unit: string;
  stock: number;
  stockStatus: StockStatus;
  image: string;
  images: string[];
  isOrganic: boolean;
  isFeatured: boolean;
  origin: string;
  conservation: string;
  packaging: string;
  tags: string[];
  createdAt: string;
}
