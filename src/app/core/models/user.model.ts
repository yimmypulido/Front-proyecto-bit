/**
 * Modelo de usuario — refleja el esquema de Mongoose del backend
 * (Backend/src/models/users.models.js): name, email, password y role.
 *
 * El backend responde { ok, msg, data } en sus rutas de usuarios
 * (Backend/src/routes/users.routes.js).
 */

/** Roles permitidos por el enum del esquema del backend */
export type UserRole = 'users' | 'admin';

export interface User {
  /** ObjectId de MongoDB (solo en registros existentes) */
  _id?: string;
  name: string;
  email: string;
  /** Solo se envía al crear/actualizar; el backend nunca la devuelve */
  password?: string;
  role?: UserRole;
}

/** Payload de inicio de sesión (POST /login) */
export interface LoginPayload {
  email: string;
  password: string;
}

/** Envoltorio de las respuestas del backend de usuarios */
export interface UserResponse<T> {
  ok: boolean;
  msg?: string;
  data?: T;
}

/** Respuesta normalizada del login (la sesión vive en una cookie httpOnly) */
export interface AuthResult {
  ok: boolean;
  msg?: string;
}
