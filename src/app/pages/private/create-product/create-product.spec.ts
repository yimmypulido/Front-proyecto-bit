import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CreateProduct } from './create-product';

describe('Edición de productos del catálogo', () => {
  const product = {
    _id: 'pastel', name: 'Pastel de yuca', price: 3000, homePrice: 2700, category: 'salado',
    badge: 'Favorito', image: '/img/pasteles.png', description: 'Pastel de yuca con carne',
    tags: ['Yuca', 'Carne'],
  };
  let fixture: ComponentFixture<CreateProduct>;
  let http: HttpTestingController;
  let page: HTMLElement;
  let dialog: HTMLDialogElement;

  function edit(): void {
    page.querySelector<HTMLButtonElement>('[aria-label="Modificar producto Pastel de yuca"]')!.click();
    fixture.detectChanges();
  }

  function changeInput(id: string, value: string): void {
    const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  beforeEach(async () => {
    
    TestBed.configureTestingModule({
      imports: [CreateProduct],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(CreateProduct);
    page = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/products').flush({
      ok: true, data: [
        { ...product, _id: 'empanada', name: 'Empanada' }, product,
      ]
    });
    await fixture.whenStable();
    dialog = page.querySelector('dialog')!;
    // jsdom no implementa los métodos nativos del diálogo.
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => {
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => http.verify());

  it('precarga la fila elegida, actualiza por PATCH y refresca la tabla', async () => {
    changeInput('name', 'Borrador');
    edit();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector<HTMLInputElement>('#edit-name')!.value).toBe(product.name);
    expect(dialog.querySelector<HTMLInputElement>('#edit-tags')!.value).toBe('Yuca, Carne');
    changeInput('edit-name', 'Pastel especial');
    changeInput('edit-homePrice', '');
    changeInput('edit-badge', '');
    changeInput('edit-tags', '');
    dialog.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    const patch = http.expectOne({ method: 'PATCH', url: '/api/products/pastel' });
    expect(patch.request.withCredentials).toBe(true);
    expect(patch.request.body).toEqual({
      name: 'Pastel especial', price: 3000, category: 'salado', description: product.description,
      image: product.image, homePrice: null, badge: '', tags: [],
    });
    const updated = { ...patch.request.body, _id: product._id };
    patch.flush({ ok: true, data: updated });
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: '/api/products' }).flush({ ok: true, data: [updated] });
    await fixture.whenStable();
    expect(dialog.open).toBe(false);
    expect(page.querySelector('tbody')!.textContent).toContain('Pastel especial');
    expect(page.querySelector<HTMLInputElement>('#name')!.value).toBe('Borrador');
  });

  it('conserva la edición tras un error y permite cancelarla sin afectar el borrador', () => {
    changeInput('name', 'Producto en preparación');
    edit();
    changeInput('edit-price', '3500');
    dialog.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    http.expectOne({ method: 'PATCH', url: '/api/products/pastel' })
      .flush({}, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('[role=status]')!.textContent).toContain('No pudimos guardar');
    expect(dialog.querySelector<HTMLInputElement>('#edit-price')!.value).toBe('3500');
    dialog.querySelector<HTMLButtonElement>('button[type=button]')!.click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(page.querySelector<HTMLInputElement>('#name')!.value).toBe('Producto en preparación');
    edit();
    expect(dialog.querySelector<HTMLInputElement>('#edit-price')!.value).toBe('3000');
  });

  it('valida los cambios y permite crear por POST después de cancelar la edición', async () => {
    changeInput('name', 'Arepa dulce');
    changeInput('price', '2000');
    changeInput('description', 'Arepa de la casa');
    changeInput('image', '/img/arepa.png');
    edit();
    changeInput('edit-price', '50');
    dialog.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    fixture.detectChanges();
    expect(dialog.querySelector('.field__error')!.textContent).toContain('mínimo 100');
    http.expectNone((req) => req.method === 'PATCH');
    dialog.querySelector<HTMLButtonElement>('button[type=button]')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('form button[type=submit]')!.click();
    const post = http.expectOne({ method: 'POST', url: '/api/products' });
    expect(JSON.parse(post.request.serializeBody() as string)).toEqual({
      name: 'Arepa dulce', price: 2000, category: 'salado', description: 'Arepa de la casa', image: '/img/arepa.png',
    });
    const created = { ...post.request.body, _id: 'arepa' };
    post.flush({ ok: true, data: created });
    fixture.detectChanges();
    http.expectOne('/api/products').flush({ ok: true, data: [created] });
    await fixture.whenStable();
    expect(page.querySelector<HTMLInputElement>('#name')!.value).toBe('');
    expect(page.querySelector('tbody')!.textContent).toContain('Arepa dulce');
  });
});
