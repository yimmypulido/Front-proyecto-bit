import { Directive, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';

/**
 * Directiva scroll-reveal.
 *
 * Equivalente angular del módulo initReveal() de Backend/js/script.js:
 * observa los elementos con [data-reveal] y les agrega .is-visible cuando
 * entran al viewport (usa IntersectionObserver).
 *
 * Uso: <article data-reveal appReveal>...</article>
 */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements AfterViewInit, OnDestroy {
  private observer?: IntersectionObserver;

  constructor(private readonly el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const target = this.el.nativeElement;

    // Sin soporte de IntersectionObserver → mostrar de inmediato
    if (typeof IntersectionObserver === 'undefined') {
      target.classList.add('is-visible');
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            target.classList.add('is-visible');
            this.observer?.unobserve(target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    this.observer.observe(target);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
