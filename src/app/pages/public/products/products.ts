import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { ProductService } from '../../../services/product-service';
import { CartService } from '../../../services/cart-service';
import {
  FALLBACK_PRODUCTS,
  DELIVERY_PRICES,
} from '../../../core/data/catalog.data';
import { Product, ProductCategory } from '../../../core/models/product.model';

type FilterKey = 'todos' | ProductCategory;

interface FilterOption {
  key: FilterKey;
  label: string;
}

/**
 * Página de Manjares — replicada de Backend/html/productos.html.
 *
 * Carga los productos desde la API del backend (/products) y, si la API está
 * vacía o no responde, usa el catálogo de respaldo para mantener el diseño.
 * Los filtros reemplazan al módulo initFilters() de Backend/js/script.js.
 */
@Component({
  selector: 'app-products',
  standalone: true,
  imports: [RouterLink, RevealDirective, MoneyPipe],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private readonly productsService = inject(ProductService);
  readonly cart = inject(CartService);

  readonly loading = signal(true);
  readonly allProducts = signal<Product[]>([]);
  readonly activeFilter = signal<FilterKey>('todos');
  /** Id del producto recién agregado al carrito (feedback visual) */
  private readonly justAdded = signal<string | null>(null);

  readonly filters: FilterOption[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'salado', label: 'Salados' },
    { key: 'dulce', label: 'Dulces' },
    { key: 'especialidad', label: 'Especialidades' },
  ];

  readonly deliveryPrices = DELIVERY_PRICES;

  /** Productos visibles según el filtro activo. */
  readonly visibleProducts = computed(() => {
    const list = this.allProducts();
    const filter = this.activeFilter();
    if (filter === 'todos') return list;
    return list.filter((p) => p.category === filter);
  });

  ngOnInit(): void {
    this.productsService.getProducts().subscribe((data) => {
      // Si la BD está vacía, mostramos el catálogo de respaldo (mismo diseño)
      this.allProducts.set(data.length ? data : FALLBACK_PRODUCTS);
      this.loading.set(false);
    });
  }

  setFilter(key: FilterKey): void {
    this.activeFilter.set(key);
  }

  /** Agrega el producto al carrito (CartService) y muestra un feedback breve */
  addToCart(product: Product): void {
    this.cart.add(product);
    const id = product._id ?? product.name;
    this.justAdded.set(id);
    setTimeout(() => {
      if (this.justAdded() === id) this.justAdded.set(null);
    }, 1600);
  }

  /** true mientras el producto recién se agregó al carrito */
  isAdded(product: Product): boolean {
    return this.justAdded() === (product._id ?? product.name);
  }

  isActive(key: FilterKey): boolean {
    return this.activeFilter() === key;
  }

  /** Enlace de WhatsApp pre-cargado con el nombre del producto. */
  waLink(name: string): string {
    const text = `Hola, quiero pedir: ${name}`;
    return `https://wa.me/573209394803?text=${encodeURIComponent(text)}`;
  }
}
