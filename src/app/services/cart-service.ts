import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../core/models/product.model';

/** Línea del carrito (versión mínima del producto para persistir) */
export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

const STORAGE_KEY = 'pasteles-carrito-v1';

/**
 * Servicio de carrito — estado reactivo (signals) persistido en localStorage.
 *
 * No consume el backend: el pedido final se confirma por WhatsApp desde la
 * página del carrito (mismo flujo que el formulario de domicilios).
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>(CartService.readStorage());

  /** Líneas del carrito */
  readonly items = this._items.asReadonly();
  /** Total de unidades */
  readonly count = computed(() => this._items().reduce((n, item) => n + item.qty, 0));
  /** Total a pagar */
  readonly total = computed(() => this._items().reduce((sum, item) => sum + item.qty * item.price, 0));

  /** Agrega un producto (o suma 1 unidad si ya existe) */
  add(product: Product, qty = 1): void {
    const id = product._id ?? product.name;
    this._items.update((items) => {
      const index = items.findIndex((item) => item.id === id);
      if (index >= 0) {
        const next = [...items];
        next[index] = { ...next[index], qty: next[index].qty + qty };
        return next;
      }
      return [...items, { id, name: product.name, price: product.price, image: product.image, qty }];
    });
    this.persist();
  }

  /** Cambia la cantidad; si baja de 1, elimina la línea */
  setQty(id: string, qty: number): void {
    if (qty < 1) {
      this.remove(id);
      return;
    }
    this._items.update((items) => items.map((item) => (item.id === id ? { ...item, qty } : item)));
    this.persist();
  }

  /** Suma delta a la cantidad de una línea (-1 / +1) */
  changeQty(id: string, delta: number): void {
    const current = this._items().find((item) => item.id === id);
    if (current) this.setQty(id, current.qty + delta);
  }

  /** Elimina una línea */
  remove(id: string): void {
    this._items.update((items) => items.filter((item) => item.id !== id));
    this.persist();
  }

  /** Vacía el carrito */
  clear(): void {
    this._items.set([]);
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items()));
    } catch {
      // localStorage no disponible (modo privado / tests): el estado sigue en memoria
    }
  }

  /** Lee el carrito guardado validando la forma de los datos */
  private static readStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is CartItem =>
          !!item &&
          typeof item === 'object' &&
          typeof (item as CartItem).name === 'string' &&
          typeof (item as CartItem).price === 'number' &&
          typeof (item as CartItem).qty === 'number'
      );
    } catch {
      return [];
    }
  }
}
