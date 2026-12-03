import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { fromEvent, interval, map, merge } from 'rxjs';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { ProductService } from '../../../services/product-service';

interface Barrio {
  value: string;
  label: string;
}

interface OrderProduct {
  value: string;
  price: number;
}

const WHATSAPP_NUMBER = '573209394803';


@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [ReactiveFormsModule, RevealDirective, MoneyPipe],
  templateUrl: './delivery.html',
  styleUrl: './delivery.css',
})
export class Delivery implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);

  readonly contractPrices = rxResource({
    stream: () => this.productService.getProducts().pipe(
      map((products) => products.filter((product) => product.homePrice != null)),
    ),
    defaultValue: [],
  });

  readonly barrios: Barrio[] = [
    { value: 'Turingia', label: 'Turingia' },
    { value: 'El Prado', label: 'El Prado' },
    { value: 'Suba centro', label: 'Suba centro' },
    { value: 'Santa Rosa', label: 'Santa Rosa' },
    { value: 'Otro', label: 'Otro' },
  ];

  readonly orderProducts: OrderProduct[] = [
    { value: 'Empanada de carne', price: 2700 },
    { value: 'Empanada mixta', price: 2700 },
    { value: 'Pastel de yuca', price: 2700 },
    { value: 'Papa rellena', price: 3000 },
    { value: 'Arepa de huevo', price: 3000 },
  ];

  readonly form: FormGroup;
  readonly status = signal<'idle' | 'ok' | 'error'>('idle');
  readonly statusMsg = signal('');
  readonly submitted = signal(false);

  constructor() {
    merge(fromEvent(document, 'visibilitychange'), interval(30_000))
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!document.hidden) this.contractPrices.reload();
      });

    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9\s+-]{7,15}$/)]],
      direccion: ['', [Validators.required, Validators.minLength(6)]],
      barrio: ['Turingia', Validators.required],
      comentarios: [''],
    });
  }

  ngOnInit(): void {

    this.form.valueChanges.subscribe(() => {
      if (this.status() !== 'idle') this.status.set('idle');

    });
  }


  total = computed(() => {
    let sum = 0;
    for (const p of this.orderProducts) {
      if (this.selectedProducts().has(p.value)) sum += p.price;
    }
    return sum;
  });

  private readonly selected = signal<Set<string>>(new Set());
  readonly selectedProducts = this.selected.asReadonly();

  toggleProduct(value: string): void {
    this.selected.update((set) => {
      const next = new Set(set);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
    if (this.status() !== 'idle') this.status.set('idle');
  }

  isProductSelected(value: string): boolean {
    return this.selected().has(value);
  }


  showError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid) {
      this.status.set('error');
      this.statusMsg.set('Revisa los campos marcados.');
      // Enfoca el primer campo inválido
      for (const key of Object.keys(this.form.controls)) {
        const c = this.form.get(key);
        if (c?.invalid) {
          (document.querySelector(`[name="${key}"]`) as HTMLElement | null)?.focus();
          break;
        }
      }
      return;
    }

    if (this.selected().size === 0) {
      this.status.set('error');
      this.statusMsg.set('Elige al menos un producto.');
      return;
    }

    const { name, phone, direccion, barrio, comentarios } = this.form.value;

    const lines: string[] = [
      'Hola Pasteles de la Abuela 👋',
      'Quiero hacer este pedido:',
      '',
      ...this.orderProducts
        .filter((p) => this.selected().has(p.value))
        .map((p) => `• ${p.value} — ${this.money(p.price)}`),
      '',
      `*Total estimado:* ${this.money(this.total())}`,
      '',
      `*Nombre:* ${name}`,
      `*Teléfono:* ${phone}`,
      `*Dirección:* ${direccion}`,
      `*Barrio:* ${barrio}`,
    ];

    if (comentarios && comentarios.trim()) {
      lines.push(`*Notas:* ${comentarios.trim()}`);
    }

    this.status.set('ok');
    this.statusMsg.set('Abriendo WhatsApp…');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank');
  }

  private money(value: number): string {
    return `$${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(value)}`;
  }
}
