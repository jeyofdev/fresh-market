import { UserRole } from '@app/types/type';

export interface AuthUser {
  email: string;
  role: UserRole;
}
