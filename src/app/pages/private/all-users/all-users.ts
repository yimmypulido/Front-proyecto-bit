import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { User } from '../../../core/models/user.model';
import { UserService } from '../../../services/user-service';

/**
 * Página privada — listado de usuarios (GET /users).
 *
 * El backend responde 404 cuando no hay usuarios; UserService lo normaliza a
 * [], así que el estado vacío se muestra como una invitación a registrarse.
 */
@Component({
  selector: 'app-all-users',
  standalone: true,
  imports: [RouterLink, RevealDirective],
  templateUrl: './all-users.html',
  styleUrl: './all-users.css',
})
export class AllUsers implements OnInit {
  private readonly userService = inject(UserService);

  readonly users = signal<User[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
      this.loading.set(false);
    });
  }

  /** Etiqueta del rol para mostrar en la fila */
  roleLabel(user: User): string {
    return user.role === 'admin' ? 'Administrador' : 'Usuario';
  }
}
