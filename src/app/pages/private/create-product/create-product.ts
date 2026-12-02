import { Component, DestroyRef, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { Product, PRODUCT_CATEGORIES } from '../../../core/models/product.model';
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogVersion = signal(0);

  readonly products = rxResource({
    params: this.catalogVersion,
    stream: () => this.productService.getProducts(),
    defaultValue: [],
  });
  readonly deletingId = signal<string | null>(null);
  readonly deleteFeedback = signal<{ ok: boolean; text: string } | null>(null);

  readonly categories = PRODUCT_CATEGORIES;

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
    if (this.sending()) return;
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
          this.catalogVersion.update((version) => version + 1);
          this.deleteFeedback.set(null);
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
        this.statusMsg.set(err?.error?.message ?? err?.error?.msg ?? 'No pudimos conectar con el servidor.');
      },
    });
  }

  deleteProduct(product: Product): void {
    if (!product._id || this.deletingId()) return;
    if (!window.confirm(`¿Eliminar «${product.name}» del catálogo? Esta acción es permanente.`)) return;
    this.deletingId.set(product._id);
    this.deleteFeedback.set(null);
    this.productService.deleteProduct(product._id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((ok) => {
      this.deletingId.set(null);
      this.deleteFeedback.set({
        ok, text: ok ? `Se eliminó «${product.name}» del catálogo.` : `No se pudo eliminar «${product.name}».`,
      });
      if (ok) this.catalogVersion.update((version) => version + 1);
    });
  }
}
