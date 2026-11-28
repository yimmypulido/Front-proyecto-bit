import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { Product, ProductCategory } from '../../../core/models/product.model';
import { ProductService } from '../../../services/product-service';

/**
 * Página privada — creación de productos (POST /products).
 *
 * Los errores del backend (validaciones de Mongoose) se muestran tal cual en
 * el estado del formulario gracias a que ProductService.createProduct no
 * traga la respuesta de error.
 */
@Component({
  selector: 'app-create-product',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RevealDirective, MoneyPipe],
  templateUrl: './create-product.html',
  styleUrl: './create-product.css',
})
export class CreateProduct {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);

  readonly categories: { key: ProductCategory; label: string }[] = [
    { key: 'salado', label: 'Salado' },
    { key: 'dulce', label: 'Dulce' },
    { key: 'especialidad', label: 'Especialidad' },
  ];

  readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    price: [null, [Validators.required, Validators.min(100)]],
    homePrice: [null, [Validators.min(0)]],
    category: ['salado', Validators.required],
    badge: [''],
    image: ['', [Validators.required, Validators.pattern(/^\/|^https?:\/\//)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    tags: [''],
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

    const { name, price, homePrice, category, badge, image, description, tags } = this.form.value;

    const payload: Product = {
      name: String(name).trim(),
      price: Number(price),
      description: String(description).trim(),
      image: String(image).trim(),
      category,
      ...(homePrice ? { homePrice: Number(homePrice) } : {}),
      ...(String(badge ?? '').trim() ? { badge: String(badge).trim() } : {}),
      ...(String(tags ?? '').trim()
        ? { tags: String(tags)
            .split(',')
            .map((tag: string) => tag.trim())
            .filter(Boolean) }
        : {}),
    };

    this.sending.set(true);

    this.productService.createProduct(payload).subscribe({
      next: (product) => {
        this.sending.set(false);
        if (product?._id) {
          this.status.set('ok');
          this.statusMsg.set(`"${payload.name}" quedó en el catálogo.`);
          this.form.reset({ category: 'salado' });
          this.submitted.set(false);
        } else {
          this.status.set('error');
          this.statusMsg.set('No pudimos guardar el producto. Intenta de nuevo.');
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
