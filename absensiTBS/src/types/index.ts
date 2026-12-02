// 1. Export UserRole
export type UserRole = 'ADMIN' | 'MANAGER' | 'TECHNICIAN' | 'SUPERADMIN';

// 2. Export User Interface
export interface User {
  id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  nip?: string;
  role: UserRole;
  phone_number?: string | null;
  manager?: number | null;
}

// 3. Export LoginResponse
export interface LoginResponse {
  message?: string;
  user: User;
  token?: string;
}