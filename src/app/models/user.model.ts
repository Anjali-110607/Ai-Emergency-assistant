export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
}

