import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Delivery } from './delivery';

describe('Precios de contrata', () => {
  it('muestra el precio de contrata actualizado y retira los productos que dejan de tenerlo', async () => {
    TestBed.configureTestingModule({
      imports: [Delivery],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Delivery);
    const http = TestBed.inject(HttpTestingController);
    const page: HTMLElement = fixture.nativeElement;
    const prices = () => Array.from(page.querySelectorAll('.price-table__value'), (cell) => cell.textContent.trim());
    const pastel = { _id: 'pastel', name: 'Pastel de yuca', price: 5000, homePrice: 2700 };
    const empanada = { _id: 'empanada', name: 'Empanada', price: 3000, homePrice: 0 };
    const arepa = { _id: 'arepa', name: 'Arepa', price: 2500 };

    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: '/api/products' }).flush({ data: [pastel, empanada, arepa] });
    await fixture.whenStable();
    expect(prices()).toEqual(['$2.700', '$0']);

    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: '/api/products' }).flush({
      data: [{ ...pastel, homePrice: 3400 }, { ...empanada, homePrice: null }, arepa],
    });
    await fixture.whenStable();
    expect(prices()).toEqual(['$3.400']);
    expect(page.querySelector('.price-table__name')?.textContent.trim()).toBe('Pastel de yuca');
    http.verify();
  });
});
