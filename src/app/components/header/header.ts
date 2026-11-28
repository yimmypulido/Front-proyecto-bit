import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../services/cart-service';

/**
 * Header compartido — replicado de Backend/index.html.
 * La navegación usa RouterLink en lugar de href a archivos .html.
 * Incluye el toggle del menú móvil (antes en initNav() de script.js)
 * y el contador de unidades del carrito (CartService).
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly cart = inject(CartService);
  readonly menuOpen = signal(false);

  toggle(): void {
    this.menuOpen.update((v) => !v);
  }

  close(): void {
    this.menuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) {
      this.close();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 1000 && this.menuOpen()) {
      this.close();
    }
  }
}
