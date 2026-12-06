import { UserRole } from '@shared/types/type';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}
