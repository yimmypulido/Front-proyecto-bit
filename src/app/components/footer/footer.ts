import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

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
  readonly year = new Date().getFullYear();
}
