export interface Product {
  id: string;
  name: string;
  category: 'Fruits' | 'Légumes' | 'Épices';
  price: number;
  unit: string;
  origin: string;
  imageSrc: string;
  imageAlt: string;
}
