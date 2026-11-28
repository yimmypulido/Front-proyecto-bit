/**
 * Modelo de producto — refleja el esquema de Mongoose del backend
 * (Backend/src/models/products.models.js).
 *
 * El backend expone: { ok, message, data } en sus respuestas.
 * Aquí modelamos tanto el item como el envoltorio de la respuesta.
 */

// Categorías usadas por los filtros del diseño (data-category en el HTML original)
export type ProductCategory = 'salado' | 'dulce' | 'especialidad';

export interface Product {
  /** ObjectId de MongoDB (solo en registros existentes) */
  _id?: string;
  name: string;
  price: number;
  description: string;
  image: string;

  // ---- Campos de presentación (opcionales en el esquema del backend) ----
  // El modelo actual solo garantiza name/price/description/image, así que
  // estos campos se tratan como opcionales y el front tiene valores por defecto.
  category?: ProductCategory;
  /** Etiqueta destacada tipo "Favorito" o "★ Star" */
  badge?: string;
  /** Ingredientes / tags cortos */
  tags?: string[];
  /** Precio especial para domicilio (en Suba) */
  homePrice?: number;
}

/** Envoltorio estándar de las respuestas del backend Express */
export interface ApiResponse<T> {
  ok: boolean;
  message: string;
  data: T;
}
