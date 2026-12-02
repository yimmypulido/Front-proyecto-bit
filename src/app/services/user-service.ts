import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of, tap, throwError } from 'rxjs';
import { AuthResult, User, UserResponse, UserRole } from '../core/models/user.model';
import { environment } from '../../environments/environment';

type SessionResponse = UserResponse<{ role: UserRole | 'users' }>;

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
 *   GET    /session     → rol vigente de la cuenta autenticada
 */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBase;
  private readonly sessionRole = signal<UserRole | null>(null);
  readonly role = this.sessionRole.asReadonly();

  private readRole(res: SessionResponse): UserRole | null {
    if (!res?.ok) return null;
    const role = res?.data?.role;
    if (role === 'users') return 'user';
    return role === 'admin' || role === 'user' ? role : null;
  }

  refreshSession(): Observable<UserRole | null> {
    return this.http.get<SessionResponse>(`${this.base}/session`, {
      withCredentials: true, timeout: 5000,
    }).pipe(
      map((res) => this.readRole(res)),
      catchError(() => of(null)),
      tap((role) => this.sessionRole.set(role))
    );
  }

  /** El backend devuelve 404 cuando la colección está vacía. */
  getUsers(): Observable<User[]> {
    return this.http.get<UserResponse<User[]>>(`${this.base}/users`, { withCredentials: true }).pipe(
      map((res) => (Array.isArray(res?.data) ? res.data : [])),
      catchError((err) => err.status === 404 ? of([] as User[]) : throwError(() => err))
    );
  }

  /** Usuario por id; null si la API falla o el id no existe. */
  getUser(id: string): Observable<User | null> {
    return this.http.get<UserResponse<User>>(`${this.base}/users/${id}`, { withCredentials: true }).pipe(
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
    return this.http.patch<UserResponse<User>>(`${this.base}/users/${id}`, payload, { withCredentials: true }).pipe(
      map((res) => res?.ok ? res.data ?? null : null),
      catchError(() => of(null))
    );
  }

  /** Elimina un usuario (requiere sesión de admin en el backend). */
  deleteUser(id: string): Observable<boolean> {
    return this.http.delete<UserResponse<unknown>>(`${this.base}/users/${id}`, { withCredentials: true }).pipe(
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
      .post<SessionResponse>(`${this.base}/login`, { email, password }, { withCredentials: true })
      .pipe(
        map((res) => {
          const role = this.readRole(res);
          this.sessionRole.set(role);
          if (res.ok && !role) return { ok: false, msg: 'No pudimos verificar el rol de tu cuenta.' };
          return { ok: !!role, msg: res.msg };
        }),
        catchError((err) => of({ ok: false, msg: err?.error?.msg ?? 'No pudimos iniciar sesión. Intenta de nuevo.' }))
      );
  }

  /** Cierre de sesión (POST /loggedOut) — limpia la cookie del token. */
  logout(): Observable<AuthResult> {
    return this.http.post<UserResponse<never>>(`${this.base}/loggedOut`, {}, { withCredentials: true }).pipe(
      tap((res) => { if (res?.ok) this.sessionRole.set(null); }),
      map((res) => ({ ok: !!res?.ok, msg: res?.msg })),
      catchError(() => of({ ok: false, msg: 'No pudimos cerrar la sesión.' }))
    );
  }
}
