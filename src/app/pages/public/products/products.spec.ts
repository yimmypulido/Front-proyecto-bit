import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Products } from './products';

describe('Filtros de Manjares', () => {
  it('filtra el catálogo recibido de la API y conserva los productos sin categoría en Todos', () => {
    TestBed.configureTestingModule({
      imports: [Products],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Products);
    fixture.detectChanges();
    const items = [
      { name: 'Empanada', category: 'salado' },
      { name: 'Pastel de guayaba', category: ' Dulces ' },
      { name: 'Arepa de la casa', category: 'especialidad' },
      { name: 'Producto anterior' },
    ];
    TestBed.inject(HttpTestingController).expectOne('/api/products').flush({
      ok: true, data: items.map((item) => ({ ...item, price: 3000, image: '/img/pasteles.png' })),
    });
    fixture.detectChanges();

    const page: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(page.querySelectorAll<HTMLButtonElement>('.filter'));
    const checkFilter = (label: string, expected: string[]) => {
      const button = buttons.find((element) => element.textContent.trim() === label)!;
      button.click();
      fixture.detectChanges();
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(Array.from(page.querySelectorAll('.card__title'), (title) => title.textContent.trim()))
        .toEqual(expected);
    };

    checkFilter('Salados', ['Empanada']);
    checkFilter('Dulces', ['Pastel de guayaba']);
    checkFilter('Especialidades', ['Arepa de la casa']);
    checkFilter('Todos', items.map((item) => item.name));
  });
});
