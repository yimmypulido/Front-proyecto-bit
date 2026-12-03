/**
 * Modelo de producto — refleja el esquema de Mongoose del backend
 * (Backend/src/models/products.models.js).
 *
 * El backend expone: { ok, message, data } en sus respuestas.
 * Aquí modelamos tanto el item como el envoltorio de la respuesta.
 */

export const PRODUCT_CATEGORIES = [
  { key: 'salado', label: 'Salados' },
  { key: 'dulce', label: 'Dulces' },
  { key: 'especialidad', label: 'Especialidades' },
] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number]['key'];

export function normalizeCategory(value: unknown): ProductCategory | undefined {
  if (typeof value !== 'string') return undefined;
  const category = value.trim().toLowerCase();
  return PRODUCT_CATEGORIES.find(({ key, label }) =>
    category === key || category === label.toLowerCase()
  )?.key;
}

export interface Product {
  /** ObjectId de MongoDB (solo en registros existentes) */
  _id?: string;
  name: string;
  price: number;
  description: string;
  image: string;

  /** Los productos anteriores a la clasificación pueden carecer de categoría. */
  category?: ProductCategory;
  /** Etiqueta destacada tipo "Favorito" o "★ Star" */
  badge?: string;
  /** Ingredientes / tags cortos */
  tags?: string[];
  /** Precio especial para domicilio (en Suba) */
  homePrice?: number | null;
}

/** Envoltorio estándar de las respuestas del backend Express */
export interface ApiResponse<T> {
  ok: boolean;
  message: string;
  data: T;
}
