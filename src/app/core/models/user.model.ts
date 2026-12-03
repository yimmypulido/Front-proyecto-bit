
export type UserRole = 'user' | 'admin';

export interface User {

  _id?: string;
  name: string;
  email: string;
  
  password?: string;
  role?: UserRole;
  
}


export interface LoginPayload {
  email: string;
  password: string;
}


export interface UserResponse<T> {
  ok: boolean;
  msg?: string;
  data?: T;
}


export interface AuthResult {
  ok: boolean;
  msg?: string;
}
