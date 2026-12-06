export interface JsonServerUser {
  id?: string | number;
  fullName: string;
  email: string;
  password: string;
  role: 'USER' | 'ADMIN';
}
