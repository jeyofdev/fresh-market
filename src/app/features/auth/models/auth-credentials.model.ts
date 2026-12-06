export interface RegisterCredentials {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginCredentials extends Omit<RegisterCredentials, 'fullName'> {}
