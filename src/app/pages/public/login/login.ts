import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { UserService } from '../../../services/user-service';

/**
 * Página de Ingreso — POST /login del backend.
 *
 * El backend devuelve una cookie httpOnly con el token (UserService.login usa
 * withCredentials). El rol de la cuenta determina la página de destino.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RevealDirective],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);

  readonly form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly status = signal<'idle' | 'ok' | 'error'>('idle');
  readonly statusMsg = signal('');
  readonly submitted = signal(false);
  readonly sending = signal(false);

  showError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  onSubmit(): void {
    if (this.sending()) return;
    this.submitted.set(true);

    if (this.form.invalid) {
      this.status.set('error');
      this.statusMsg.set('Revisa los campos marcados.');
      return;
    }

    const { email, password } = this.form.value;
    this.sending.set(true);

    this.userService.login(email, password).subscribe({
      next: (res) => {
        this.sending.set(false);
        if (res.ok) {
          this.status.set('ok');
          this.statusMsg.set(res.msg ?? 'Inicio exitoso. Bienvenido.');
          this.form.reset();
          const destination = this.userService.role() === 'admin' ? '/dashboard' : '/manjares';
          void this.router.navigateByUrl(destination, { replaceUrl: true });
        } else {
          this.status.set('error');
          this.statusMsg.set(res.msg ?? 'Credenciales incorrectas.');
        }
      },
      error: () => {
        this.sending.set(false);
        this.status.set('error');
        this.statusMsg.set('No pudimos conectar con el servidor.');
      },
    });
  }
}
