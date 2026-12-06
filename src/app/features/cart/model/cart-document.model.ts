import { CartServerItem } from '@features/cart/model/cart-item-model';
import { CartStatus } from '@shared/types/type';

export interface CartDocument {
  id: string;
  userId: string;
  items: CartServerItem[];
  status: CartStatus;
  createdAt: string;
  updatedAt: string;
}
