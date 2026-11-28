import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../../core/directives/reveal.directive';
import { MoneyPipe } from '../../../core/pipes/money.pipe';
import { FALLBACK_HIGHLIGHTS } from '../../../core/data/catalog.data';
import { Product } from '../../../core/models/product.model';

/**
 * Página de inicio — replicada de Backend/index.html + Backend/css/home.css.
 *
 * Incluye el scrollytelling de la empanada: la sección .scrolly calcula un
 * progreso continuo (0→1) según el scroll y lo publica como la variable CSS
 * --p sobre .scrolly__figure. El CSS (migrado) hace todo el movimiento de las
 * capas del SVG. Esto reemplaza a initScrolly() de Backend/js/script.js.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RevealDirective, MoneyPipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements AfterViewInit, OnDestroy {
  @ViewChild('scrolly', { static: false }) scrollyRef?: ElementRef<HTMLElement>;
  @ViewChild('scrollyFigure', { static: false }) figureRef?: ElementRef<HTMLElement>;
  @ViewChild('scrollySteps', { static: false }) stepsRef?: ElementRef<HTMLElement>;

  readonly highlights: Product[] = FALLBACK_HIGHLIGHTS;

  private observer?: IntersectionObserver;
  private ticking = false;
  private reduceMotion = false;
  private readonly steps: HTMLElement[] = [];

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;

    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stepsWrap = this.stepsRef?.nativeElement;
    const scrolly = this.scrollyRef?.nativeElement;

    if (!stepsWrap || !scrolly) return;

    this.steps.push(...Array.from(stepsWrap.querySelectorAll<HTMLElement>('.scrolly__step')));

    if (this.reduceMotion) {
      // Sin movimiento: fija un progreso representativo y marca todos los pasos
      this.applyProgress(0.75);
      this.steps.forEach((s) => s.classList.add('is-active'));
      return;
    }

    this.onScroll();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.steps.forEach((s) => s.classList.toggle('is-active', s === entry.target));
          }
        }
      },
      { threshold: 0.5, rootMargin: '-20% 0px -20% 0px' }
    );
    this.steps.forEach((s) => this.observer?.observe(s));
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    this.observer?.disconnect();
  }

  private readonly onScroll = (): void => {
    if (this.ticking) return;
    this.ticking = true;
    window.requestAnimationFrame(() => {
      this.ticking = false;
      const p = this.readProgress();
      this.applyProgress(p);
    });
  };

  /** Progreso continuo: 0 cuando los pasos entran, 1 cuando salen por debajo. */
  private readProgress(): number {
    const stepsWrap = this.stepsRef?.nativeElement;
    if (!stepsWrap) return 0;
    const rect = stepsWrap.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.85;
    const total = rect.height + vh * 0.75;
    return Math.min(1, Math.max(0, (start - rect.top) / total));
  }

  private applyProgress(progress: number): void {
    const scrolly = this.scrollyRef?.nativeElement;
    const figure = this.figureRef?.nativeElement;

    if (figure) figure.style.setProperty('--p', progress.toFixed(4));
    if (!scrolly) return;

    if (progress > 0.02) scrolly.setAttribute('data-active', 'true');

    // Las etiquetas de ingredientes se revelan por tramos
    const step = Math.min(this.steps.length, Math.floor(progress * (this.steps.length + 1)));
    scrolly.setAttribute('data-step', String(step));
  }
}
