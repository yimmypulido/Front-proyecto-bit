import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

const WHATSAPP_NUMBER = '573209394803';

/**
 * Página de Contacto.
 *
 * El formulario no consume un endpoint de correo (el backend no expone uno):
 * arma el mensaje y lo abre en WhatsApp, el mismo canal que usa el sitio
 * original. La validación sigue el patrón de la página de domicilios.
 */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private readonly fb = inject(FormBuilder);

  readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  readonly status = signal<'idle' | 'ok' | 'error'>('idle');
  readonly statusMsg = signal('');
  readonly submitted = signal(false);

  /** Muestra el error de un campo solo tras intentar enviar o tocarlo */
  showError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid) {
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

    const { name, email, message } = this.form.value;
    const lines = ['Hola Pasteles de la Abuela 👋', `Soy ${name} (${email})`, '', message];

    this.status.set('ok');
    this.statusMsg.set('Abriendo WhatsApp…');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank');
  }
}
