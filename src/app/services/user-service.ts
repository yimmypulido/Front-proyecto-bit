import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { AuthResult, User, UserResponse } from '../core/models/user.model';
import { environment } from '../../environments/environment';

/**
 * Servicio de usuarios — conecta el front Angular con la API de Express.
 *
 * Rutas del backend (Backend/src/routes/users.routes.js):
 *   GET    /users       → lista
 *   GET    /users/:id   → uno
 *   POST   /users       → crear (registro)
 *   PATCH  /users/:id   → actualizar (requiere sesión de admin)
 *   DELETE /users/:id   → eliminar  (requiere sesión de admin)
 *   POST   /login       → inicia sesión (cookie httpOnly "token")
 *   POST   /loggedOut   → cierra sesión
 *
 * En desarrollo, `ng serve` proxya /users y /login hacia http://localhost:3000
 * (ver proxy.conf.json), por eso la URL base es relativa.
 */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBase; // '' en dev → usa proxy

  /** Todos los usuarios; si la API falla o no hay registros, devuelve []. */
  getUsers(): Observable<User[]> {
    return this.http.get<UserResponse<User[]>>(`${this.base}/users`).pipe(
      map((res) => (Array.isArray(res?.data) ? res.data : [])),
      catchError(() => of([] as User[]))
    );
  }

  /** Usuario por id; null si la API falla o el id no existe. */
  getUser(id: string): Observable<User | null> {
    return this.http.get<UserResponse<User>>(`${this.base}/users/${id}`).pipe(
      map((res) => res?.data ?? null),
      catchError(() => of(null))
    );
  }

  /**
   * Registro de usuario (POST /users).
   * Devuelve la respuesta cruda para que la página pueda mostrar el `msg`
   * del backend (validaciones de email/contraseña) en caso de error.
   */
  createUser(payload: User): Observable<User> {
    return this.http.post<UserResponse<User>>(`${this.base}/users`, payload).pipe(
      map((res) => res?.data ?? ({} as User))
    );
  }

  /** Actualiza un usuario (requiere sesión de admin en el backend). */
  updateUser(id: string, payload: Partial<User>): Observable<User | null> {
    return this.http.patch<UserResponse<User>>(`${this.base}/users/${id}`, payload).pipe(
      map((res) => res?.data ?? null),
      catchError(() => of(null))
    );
  }

  /** Elimina un usuario (requiere sesión de admin en el backend). */
  deleteUser(id: string): Observable<boolean> {
    return this.http.delete<UserResponse<unknown>>(`${this.base}/users/${id}`).pipe(
      map((res) => !!res?.ok),
      catchError(() => of(false))
    );
  }

  /**
   * Inicio de sesión (POST /login).
   * `withCredentials` envía/recibe la cookie httpOnly "token" que usa el
   * middleware de autenticación del backend.
   * Los errores (API caída, credenciales inválidas) se normalizan a { ok:false }.
   */
  login(email: string, password: string): Observable<AuthResult> {
    return this.http
      .post<UserResponse<never>>(`${this.base}/login`, { email, password }, { withCredentials: true })
      .pipe(
        map((res) => ({ ok: !!res?.ok, msg: res?.msg })),
        catchError((err) => of({ ok: false, msg: err?.error?.msg ?? 'No pudimos iniciar sesión. Intenta de nuevo.' }))
      );
  }

  /** Cierre de sesión (POST /loggedOut) — limpia la cookie del token. */
  logout(): Observable<AuthResult> {
    return this.http.post<UserResponse<never>>(`${this.base}/loggedOut`, {}, { withCredentials: true }).pipe(
      map((res) => ({ ok: !!res?.ok, msg: res?.msg })),
      catchError(() => of({ ok: false, msg: 'No pudimos cerrar la sesión.' }))
    );
  }
}
