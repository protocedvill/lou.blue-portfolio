import { Component, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { routeAnimations } from './route-animations';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],

  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  animations: [routeAnimations]
})
export class AppComponent {
  title = 'portfolio';

  private readonly platformId = inject(PLATFORM_ID);
  private readonly reducedMotion =
    isPlatformBrowser(this.platformId) && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  getAnimationData(outlet: RouterOutlet): string | undefined {
    // Returning undefined on every navigation means the trigger never sees a
    // state change, so no transition ever fires for reduced-motion users.
    if (this.reducedMotion) {
      return undefined;
    }
    return outlet?.activatedRouteData?.['animation'];
  }
}
