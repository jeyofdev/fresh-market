import { UserRole } from '@app/types/type';

export interface AuthUser {
  fullName: string;
  email: string;
  role: UserRole;
}
