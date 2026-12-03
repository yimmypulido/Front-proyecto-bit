import { Component } from '@angular/core';

@Component({
  selector: 'app-potato-animation',
  template: `
    <div class="potato__half potato__half--left"></div>
    <div class="potato__half potato__half--right"></div>
  `,
  styleUrl: './potato-animation.css',
})
export class PotatoAnimation {}
