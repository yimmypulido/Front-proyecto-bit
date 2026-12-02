import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of, throwError } from 'rxjs';
import { ApiResponse, normalizeCategory, Product } from '../core/models/product.model';
import { environment } from '../../environments/environment';

/**
 * Servicio de productos — conecta el front Angular con la API de Express.
 *
 * Rutas del backend (Backend/src/routes/products.routes.js):
 *   GET    /products       → lista
 *   GET    /products/:id   → uno
 *   POST   /products       → crear
 *   PATCH  /products/:id   → actualizar
 *   DELETE /products/:id   → eliminar
 *
 * En desarrollo, el proxy envía /api/products a Express.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBase;

  /** Devuelve el catálogo con las categorías de registros antiguos normalizadas. */
  getProducts(): Observable<Product[]> {
    return this.http.get<ApiResponse<Product[]>>(`${this.base}/products`).pipe(
      map((res) => {
        if (!Array.isArray(res?.data)) return [];
        return res.data.map((product) => ({ ...product, category: normalizeCategory(product.category) }));
      }),
      catchError((err) => err.status === 404 ? of([] as Product[]) : throwError(() => err))
    );
  }

  getProduct(id: string): Observable<Product | null> {
    return this.http.get<ApiResponse<Product>>(`${this.base}/products/${id}`).pipe(
      map((res) => res?.data ?? null),
      catchError(() => of(null))
    );
  }

  /**
   * Crea un producto (POST /products).
   * Devuelve la respuesta cruda (sin catchError) para que la página pueda
   * mostrar el mensaje de validación del backend cuando algo sale mal.
   */
  createProduct(payload: Product): Observable<Product> {
    return this.http.post<ApiResponse<Product>>(`${this.base}/products`, payload, { withCredentials: true }).pipe(
      map((res) => res?.data ?? ({} as Product))
    );
  }

  updateProduct(id: string, payload: Partial<Product>): Observable<Product | null> {
    return this.http.patch<ApiResponse<Product>>(`${this.base}/products/${id}`, payload, { withCredentials: true }).pipe(
      map((res) => res?.data ?? null),
      catchError(() => of(null))
    );
  }

  deleteProduct(id: string): Observable<boolean> {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/products/${id}`, { withCredentials: true }).pipe(
      map((res) => !!res?.ok),
      catchError(() => of(false))
    );
  }
}
