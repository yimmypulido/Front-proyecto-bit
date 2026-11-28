import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe de dinero en formato colombiano.
 *
 * El diseño original muestra precios como "$3.000" (punto de miles, sin
 * decimales). Angular currency pipe no genera ese formato, así que usamos
 * Intl.NumberFormat('es-CO').
 *
 * Uso: {{ 3000 | money }}  →  $3.000
 */
@Pipe({ name: 'money', standalone: true })
export class MoneyPipe implements PipeTransform {
  transform(value: number | null | undefined, withSymbol = true): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return withSymbol ? '$0' : '0';
    }
    const formatted = new Intl.NumberFormat('es-CO', {
      maximumFractionDigits: 0,
    }).format(value);
    return withSymbol ? `$${formatted}` : formatted;
  }
}
