import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { CartService } from '../../../services/cart-service';

const WHATSAPP_NUMBER = '573209394803';

/**
 * Página del Carrito.
 *
 * Usa el estado reactivo de CartService (persistido en localStorage) y arma
 * el mensaje del pedido para confirmarlo por WhatsApp, igual que el flujo de
 * la página de domicilios.
 */
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, MoneyPipe, RevealDirective],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  readonly cart = inject(CartService);

  increase(id: string): void {
    this.cart.changeQty(id, 1);
  }

  decrease(id: string): void {
    this.cart.changeQty(id, -1);
  }

  remove(id: string): void {
    this.cart.remove(id);
  }

  clear(): void {
    this.cart.clear();
  }

  /** Mensaje de WhatsApp con el pedido completo */
  waLink(): string {
    const lines = [
      'Hola Pasteles de la Abuela 👋',
      'Quiero confirmar este pedido:',
      '',
      ...this.cart.items().map((item) => `• ${item.qty} × ${item.name} — $${this.money(item.qty * item.price)}`),
      '',
      `*Total:* $${this.money(this.cart.total())}`,
      '',
      '¿Me confirmas disponibilidad y domicilio?',
    ];

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    return url;
  }

  private money(value: number): string {
    return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(value);
  }
}
