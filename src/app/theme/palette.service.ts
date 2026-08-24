import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Palette = 'prussian' | 'blueprint' | 'delft' | 'peacock';

export const PALETTES: { value: Palette; label: string }[] = [
  { value: 'prussian', label: 'Prussian Ledger' },
  { value: 'blueprint', label: 'Cyanotype Blueprint' },
  { value: 'delft', label: 'Delft Porcelain' },
  { value: 'peacock', label: 'Peacock Velvet' },
];

const STORAGE_KEY = 'palette';
const DEFAULT_PALETTE: Palette = 'prussian';

@Injectable({ providedIn: 'root' })
export class PaletteService {
  private readonly platformId = inject(PLATFORM_ID);

  getPalette(): Palette {
    if (!isPlatformBrowser(this.platformId)) {
      return DEFAULT_PALETTE;
    }
    const current = document.documentElement.getAttribute('data-palette') as Palette | null;
    return current && PALETTES.some((p) => p.value === current) ? current : DEFAULT_PALETTE;
  }

  setPalette(palette: Palette): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    document.documentElement.setAttribute('data-palette', palette);
    try {
      localStorage.setItem(STORAGE_KEY, palette);
    } catch {
      // localStorage may be unavailable (e.g. private browsing) — palette still applies for this session.
    }
  }
}
