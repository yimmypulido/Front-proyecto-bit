import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { UserService } from '../../../services/user-service';

/**
 * Página de Registro — POST /users del backend.
 *
 * La contraseña debe cumplir la expresión regular del esquema de Mongoose:
 * mínimo 8 caracteres con al menos una mayúscula, una minúscula y un número.
 */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RevealDirective],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);

  /** Misma regla que Backend/src/models/users.models.js */
  private static readonly PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.pattern(Register.PASSWORD_PATTERN)]],
    confirmPassword: ['', [Validators.required]],
  });

  readonly status = signal<'idle' | 'ok' | 'error'>('idle');
  readonly statusMsg = signal('');
  readonly submitted = signal(false);
  readonly sending = signal(false);

  showError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  /** Las contraseñas no coinciden (se revisa al enviar o al tocar el campo) */
  showMismatch(): boolean {
    const confirm = this.form.get('confirmPassword');
    const invalid = this.form.value.password !== this.form.value.confirmPassword;
    return !!confirm && invalid && (confirm.touched || this.submitted());
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid || this.showMismatch()) {
      this.status.set('error');
      this.statusMsg.set('Revisa los campos marcados.');
      for (const key of Object.keys(this.form.controls)) {
        const control = this.form.get(key);
        if (control?.invalid) {
          (document.querySelector(`[name="${key}"]`) as HTMLElement | null)?.focus();
          break;
        }
      }
      return;
    }

    const { name, email, password } = this.form.value;
    this.sending.set(true);

    this.userService.createUser({ name, email, password }).subscribe({
      next: (user) => {
        this.sending.set(false);
        if (user?._id) {
          this.status.set('ok');
          this.statusMsg.set('Cuenta creada. Ya puedes ingresar.');
          this.form.reset();
          setTimeout(() => this.router.navigateByUrl('/login'), 800);
        } else {
          this.status.set('error');
          this.statusMsg.set('No pudimos crear la cuenta. Intenta de nuevo.');
        }
      },
      error: (err) => {
        this.sending.set(false);
        this.status.set('error');
        this.statusMsg.set(err?.error?.msg ?? 'No pudimos conectar con el servidor.');
      },
    });
  }
}
