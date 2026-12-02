import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { ProductService } from '../../../services/product-service';
import { UserService } from '../../../services/user-service';

/**
 * Página privada del panel — resumen y accesos rápidos.
 *
 * Contadores reales desde la API (/products y /users). Las acciones de
 * escritura del backend exigen sesión de admin (middlewares/auth.middlewares.js).
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, RevealDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly userService = inject(UserService);

  readonly loading = signal(true);
  readonly productCount = signal(0);
  readonly userCount = signal(0);
  readonly today = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  ngOnInit(): void {
    this.productService.getProducts().pipe(catchError(() => of([]))).subscribe((products) => {
      this.productCount.set(products.length);
      this.loading.set(false);
    });

    this.userService.getUsers().pipe(catchError(() => of([]))).subscribe((users) => {
      this.userCount.set(users.length);
    });
  }
}
