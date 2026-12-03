import { Component, DestroyRef, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { Product, PRODUCT_CATEGORIES, ProductCategory } from '../../../core/models/product.model';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink, RevealDirective, MoneyPipe],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  readonly product = input<Product>();
  readonly saved = output<Product>();
  readonly fieldPrefix = computed(() => this.product() ? 'edit-' : '');
  readonly categories = PRODUCT_CATEGORIES;
  readonly sending = signal(false);
  readonly feedback = signal<{ ok: boolean; text: string } | null>(null);
  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    price: this.fb.control<number | null>(null, [Validators.required, Validators.min(100)]),
    homePrice: this.fb.control<number | null>(null, Validators.min(0)),
    category: this.fb.control<ProductCategory | null>('salado', Validators.required),
    badge: [''],
    image: ['', [Validators.required, Validators.pattern(/^\/|^https?:\/\//)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    tags: [''],
  });

  ngOnInit(): void {
    const product = this.product();
    if (product) {
      this.form.reset({
        ...product,
        category: product.category ?? null,
        homePrice: product.homePrice ?? null,
        badge: product.badge ?? '',
        tags: product.tags?.join(', ') ?? '',
      });
    }
  }

  showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  onSubmit(element: HTMLFormElement): void {
    if (this.sending()) return;
    const { name, price, homePrice, category, image, description, badge, tags } = this.form.getRawValue();
    if (this.form.invalid || price === null || category === null) {
      this.form.markAllAsTouched();
      this.feedback.set({ ok: false, text: 'Revisa los campos marcados.' });
      element.querySelector<HTMLElement>('[formControlName].ng-invalid')?.focus();
      return;
    }

    const id = this.product()?._id;
    const fields = {
      name: name.trim(),
      price,
      category,
      image: image.trim(),
      description: description.trim(),
    };
    const ingredients = tags.split(',').map((tag) => tag.trim()).filter(Boolean);
    const request = id
      ? this.productService.updateProduct(id, { ...fields, homePrice, badge: badge.trim(), tags: ingredients })
      : this.productService.createProduct({
          ...fields,
          homePrice: homePrice ?? undefined,
          badge: badge.trim() || undefined,
          tags: ingredients.length ? ingredients : undefined,
        });

    this.sending.set(true);
    this.feedback.set(null);
    this.form.disable();
    request.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.form.enable();
        this.sending.set(false);
      }),
    ).subscribe({
      next: (product) => {
        if (!product?._id) {
          this.feedback.set({ ok: false, text: 'No pudimos guardar el producto. Intenta de nuevo.' });
          return;
        }
        if (!id) {
          this.form.reset();
          this.feedback.set({ ok: true, text: `"${product.name}" quedó en el catálogo.` });
        }
        this.saved.emit(product);
      },
      error: (err) => {
        this.feedback.set({
          ok: false,
          text: err?.error?.message ?? err?.error?.msg ?? 'No pudimos conectar con el servidor.',
        });
      },
    });
  }
}
