import { DOCUMENT } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { SeoTitleStrategy } from './seo-title-strategy';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let doc: Document;

  const go = async (url: string) => {
    await fixture.ngZone!.run(() => TestBed.inject(Router).navigateByUrl(url));
    fixture.detectChanges();
  };
  const attr = (selector: string, name: string) => doc.head.querySelector(selector)?.getAttribute(name);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        { provide: TitleStrategy, useExisting: SeoTitleStrategy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    doc = TestBed.inject(DOCUMENT);
    doc.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  it('gives each page its own title, description and canonical URL', async () => {
    await go('/contact');
    expect(doc.title).toBe('Contact · Louison Savarese');
    expect(attr('meta[name="description"]', 'content')).toContain('How to reach');
    expect(attr('link[rel="canonical"]', 'href')).toBe('https://lou.blue/contact/');

    await go('/home');
    expect(attr('link[rel="canonical"]', 'href')).toBe('https://lou.blue/');
  });

  it('marks unknown pages noindex, with no canonical URL, and clears that afterwards', async () => {
    await go('/no-such-page');
    expect(attr('meta[name="robots"]', 'content')).toBe('noindex');
    expect(doc.head.querySelector('link[rel="canonical"]')).toBeNull();

    await go('/privacy');
    expect(doc.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('moves focus to the main content on a route change, not on first load', async () => {
    const main = fixture.nativeElement.querySelector('main');
    await go('/');
    expect(doc.activeElement).not.toBe(main);
    await go('/privacy');
    expect(doc.activeElement).toBe(main);
  });

  it('points the skip link at the current page', async () => {
    await go('/privacy');
    expect(fixture.nativeElement.querySelector('.skip-link').getAttribute('href')).toBe('/privacy#main-content');
  });
});
