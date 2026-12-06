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

export interface CartItemView extends Omit<CartItem, 'id' | 'productId' | 'price'> {
  id: string;
  productId: string;
  name?: string;
  price?: number;
  unitPrice: number;
}

export interface CartServerItem extends Pick<
  CartItemView,
  'id' | 'productId' | 'quantity' | 'unitPrice'
> {}
