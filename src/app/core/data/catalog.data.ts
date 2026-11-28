import { Product } from '../models/product.model';

/**
 * Catálogo de respaldo.
 *
 * El backend expone /products desde MongoDB, pero si la BD está vacía o no
 * responde, el front usa este catálogo local para mantener el diseño completo.
 * Los datos replican el HTML original del backend (html/productos.html).
 */
export const FALLBACK_PRODUCTS: Product[] = [
  {
    _id: 'local-pastel-yuca',
    name: 'Pastel de yuca',
    price: 3000,
    homePrice: 2700,
    category: 'dulce',
    badge: 'Favorito',
    image: '/img/pasteles.png',
    description:
      'Yuca fresca, carne molida, arroz y medio huevo incluido. El más vendido de la casa.',
    tags: ['Yuca', 'Carne', 'Huevo'],
  },
  {
    _id: 'local-papa-rellena',
    name: 'Papa rellena',
    price: 4500,
    homePrice: 3000,
    category: 'salado',
    image: '/img/papa rellena2.png',
    description:
      'Papa con huevo entero, carne molida y arroz. Relleno generoso, ideal para el almuerzo.',
    tags: ['Papa', 'Carne', 'Arroz'],
  },
  {
    _id: 'local-arepa-huevo',
    name: 'Arepa de huevo',
    price: 3500,
    homePrice: 3000,
    category: 'especialidad',
    badge: 'De la casa',
    image: '/img/arepa de huevo2.jpg',
    description:
      'Arepa con huevo entero y carne desmechada. Crujiente al morder, suave por dentro.',
    tags: ['Arepa', 'Huevo', 'Desmechada'],
  },
  {
    _id: 'local-empanada',
    name: 'Empanada',
    price: 3000,
    homePrice: 2700,
    category: 'especialidad',
    badge: '★ Star',
    image: '/img/empandas3.png',
    description:
      'Masa de trigo con arroz, huevo y carne. También tenemos mixta con pollo y carne, o solo pollo con arroz y huevo sin carne.',
    tags: ['Carne', 'Mixta', 'Pollo'],
  },
];

/**
 * Los más pedidos de la home (destacados).
 * El HTML original usa: pasteles, papa rellena, arepa de huevo, empanada.
 */
export const FALLBACK_HIGHLIGHTS: Product[] = [
  {
    name: 'Pastel de yuca',
    price: 3000,
    image: '/img/pasteles.png',
    description: 'Yuca, carne molida, arroz y medio huevo incluido.',
  },
  {
    name: 'Papa rellena',
    price: 4500,
    image: '/img/papa rellena2.png',
    description: 'Papa con huevo entero, carne molida y arroz.',
  },
  {
    name: 'Arepa de huevo',
    price: 3500,
    image: '/img/arepa de huevo2.jpg',
    description: 'Arepa con huevo entero y carne desmechada.',
  },
  {
    name: 'Empanada',
    price: 3000,
    image: '/img/empandas3.png',
    description: 'Carne, mixta o solo pollo. Con arroz y huevo.',
  },
];

/**
 * Lista de precios de domicilio (solo Suba).
 * Reproduce la tabla del HTML original (html/domicilios.html).
 */
export const DELIVERY_PRICES: { name: string; homePrice: number }[] = [
  { name: 'Pastel de yuca', homePrice: 2700 },
  { name: 'Papa rellena', homePrice: 3000 },
  { name: 'Empanada', homePrice: 2700 },
  { name: 'Arepa de huevo', homePrice: 3000 },
];
