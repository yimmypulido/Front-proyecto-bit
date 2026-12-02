import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../services/cart-service';
import { UserService } from '../../services/user-service';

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
  private readonly users = inject(UserService);
  private readonly router = inject(Router);
  readonly role = this.users.role;
  readonly signingOut = signal(false);
  readonly logoutError = signal('');
  readonly menuOpen = signal(false);

  logout(): void {
    if (this.signingOut()) return;
    this.signingOut.set(true);
    this.logoutError.set('');
    this.users.logout().subscribe((res) => {
      this.signingOut.set(false);
      if (res.ok) {
        this.close();
        void this.router.navigateByUrl('/login', { replaceUrl: true });
      } else {
        this.logoutError.set(res.msg ?? 'No pudimos cerrar la sesión. Intenta de nuevo.');
      }
    });
  }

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
