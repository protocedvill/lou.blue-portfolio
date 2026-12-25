import { Component, PLATFORM_ID, ViewChild, ElementRef, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
  Scroll,
} from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { routeAnimations } from './route-animations';

const pathOf = (url: string) => url.split(/[?#]/)[0];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],

  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  animations: [routeAnimations]
})
export class AppComponent {
  @ViewChild('main') private mainRef?: ElementRef<HTMLElement>;

  /** With <base href="/">, a bare "#main-content" would point at the home page. */
  skipHref = '#main-content';

  private readonly platformId = inject(PLATFORM_ID);
  private readonly reducedMotion =
    isPlatformBrowser(this.platformId) && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    let currentPath: string | null = null;

    inject(Router).events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        // Smooth scrolling is for in-page links; a new page starts at the top.
        if (currentPath !== null && pathOf(event.url) !== currentPath) {
          root.style.scrollBehavior = 'auto';
        }
      } else if (event instanceof NavigationEnd) {
        const path = pathOf(event.urlAfterRedirects);
        this.skipHref = path + '#main-content';
        // A route change replaces the page without a load, so move focus to
        // the new content; otherwise it stays on a link in the old page.
        if (currentPath !== null && path !== currentPath) {
          this.mainRef?.nativeElement.focus({ preventScroll: true });
        }
        currentPath = path;
      } else if (event instanceof Scroll) {
        // The router's own scroll happens in this same event; restore after it.
        setTimeout(() => root.style.removeProperty('scroll-behavior'));
      } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
        root.style.removeProperty('scroll-behavior');
      }
    });
  }

  skipToContent(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  }

  getAnimationData(outlet: RouterOutlet): string | undefined {
    // Returning undefined on every navigation means the trigger never sees a
    // state change, so no transition ever fires for reduced-motion users.
    if (this.reducedMotion) {
      return undefined;
    }
    return outlet?.activatedRouteData?.['animation'];
  }
}
