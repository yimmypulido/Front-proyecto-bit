import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/user-service';

/**
 * Footer compartido — replicado de Backend/index.html.
 * El año dinámico (antes initYear() de script.js) se calcula aquí.
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly role = inject(UserService).role;
  readonly year = new Date().getFullYear();
}
