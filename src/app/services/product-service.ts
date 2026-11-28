import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { ApiResponse, Product } from '../core/models/product.model';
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
 * En desarrollo, `ng serve` proxya /products hacia http://localhost:3000
 * (ver proxy.conf.json), por eso la URL base es relativa.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBase; // '' en dev → usa proxy

  /** Devuelve todos los productos; si la API falla o está vacía, usa el catálogo de respaldo. */
  getProducts(): Observable<Product[]> {
    return this.http.get<ApiResponse<Product[]>>(`${this.base}/products`).pipe(
      map((res) => (Array.isArray(res?.data) ? res.data : [])),
      catchError(() => of([] as Product[]))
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
    return this.http.post<ApiResponse<Product>>(`${this.base}/products`, payload).pipe(
      map((res) => res?.data ?? ({} as Product))
    );
  }

  updateProduct(id: string, payload: Partial<Product>): Observable<Product | null> {
    return this.http.patch<ApiResponse<Product>>(`${this.base}/products/${id}`, payload).pipe(
      map((res) => res?.data ?? null),
      catchError(() => of(null))
    );
  }

  deleteProduct(id: string): Observable<boolean> {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/products/${id}`).pipe(
      map((res) => !!res?.ok),
      catchError(() => of(false))
    );
  }
}
