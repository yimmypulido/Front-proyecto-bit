import { Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../../../core/models/product.model';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { ProductService } from '../../../services/product-service';
import { ProductForm } from './product-form';

@Component({
  selector: 'app-create-product',
  standalone: true,
  imports: [ProductForm, MoneyPipe],
  templateUrl: './create-product.html',
  styleUrl: './create-product.css',
})
export class CreateProduct {
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogVersion = signal(0);

  readonly products = rxResource({
    params: this.catalogVersion,
    stream: () => this.productService.getProducts(),
    defaultValue: [],
  });
  readonly deletingId = signal<string | null>(null);
  readonly catalogFeedback = signal<{ ok: boolean; text: string } | null>(null);
  readonly editingProduct = signal<Product | null>(null);
  readonly editorForm = viewChild<ProductForm>('editorForm');

  openEditor(product: Product, dialog: HTMLDialogElement): void {
    if (!product._id || this.deletingId() || this.editingProduct()) return;
    this.editingProduct.set(product);
    dialog.showModal();
  }

  refreshCatalog(): void {
    this.catalogFeedback.set(null);
    this.catalogVersion.update((version) => version + 1);
  }

  onProductUpdated(product: Product, dialog: HTMLDialogElement): void {
    dialog.close();
    this.refreshCatalog();
    this.catalogFeedback.set({ ok: true, text: `Se actualizó «${product.name}» en el catálogo.` });
  }

  deleteProduct(product: Product): void {
    if (!product._id || this.deletingId()) return;
    if (!window.confirm(`¿Eliminar «${product.name}» del catálogo? Esta acción es permanente.`)) return;
    this.deletingId.set(product._id);
    this.catalogFeedback.set(null);
    this.productService.deleteProduct(product._id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((ok) => {
      this.deletingId.set(null);
      this.catalogFeedback.set({
        ok, text: ok ? `Se eliminó «${product.name}» del catálogo.` : `No se pudo eliminar «${product.name}».`,
      });
      if (ok) this.catalogVersion.update((version) => version + 1);
    });
  }
}
