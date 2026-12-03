export interface CartItem {
  id?: string | number;
  productId?: string | number;
  title: string;
  category: string;
  price: number;
  quantity: number;
  unit?: string;
  imageSrc?: string;
}

export interface CartServerItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export type CartStatus = 'ACTIVE' | 'ORDERED';

export interface CartDocument {
  id: string;
  userId: string;
  items: CartServerItem[];
  status: CartStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemView {
  id: string;
  productId: string;
  title: string;
  name?: string;
  category: string;
  quantity: number;
  price?: number;
  unitPrice: number;
  unit?: string;
  imageSrc?: string;
}
