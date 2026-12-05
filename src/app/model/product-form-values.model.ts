export interface ProductFormValues {
  reference: string;
  slug: string;
  name: string;
  category: string;
  price: number | null;
  unit: string;
  stock: number | null;
  stockStatus: string;
  image: string;
  images: string;
  shortDescription: string;
  description: string;
  origin: string;
  conservation: string;
  packaging: string;
  tags: string;
  isOrganic: boolean;
  isFeatured: boolean;
  createdAt: string;
}
