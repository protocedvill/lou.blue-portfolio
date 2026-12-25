import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioDataService, PortfolioItem } from './portfolio-data.service';

/**
 * A portfolio item plus its case number: its 1-based position in
 * portfolio-content.xml, which is the hand-curated order of prominence.
 * The number stays fixed however the list is filtered.
 */
export interface CaseFile {
  no: number;
  item: PortfolioItem;
  heading: string;
  metadata: string;
}

interface YearGroup {
  year: string;
  cases: CaseFile[];
}

const PREVIEW_IMAGES: Readonly<Record<string, string>> = {
  '/e-bike.jpg': '/home-scenes/e-bike.webp',
  '/ghana-tech-trek.jpg': '/home-scenes/ghana-workshop.webp',
  '/security-team.jpg': '/home-scenes/security-team.webp',
  '/b&gc.jpg': '/previews/b-gc.webp',
  '/cadennapp.png': '/previews/cadennapp.webp',
  '/luddy-intern.png': '/previews/luddy-intern.webp',
  '/Sticker.png': '/previews/sticker.webp',
  '/winter-celebration-llc.png': '/previews/winter-celebration-llc.webp',
};

@Component({
  selector: 'app-portfolio',
  imports: [CommonModule],
  templateUrl: './portfolio.component.html',
  styleUrls: ['./portfolio.component.css', './portfolio-entry.css', './portfolio-motion.css']
})
export class PortfolioComponent implements OnInit, OnDestroy {
  cases: CaseFile[] = [];
  groups: YearGroup[] = [];
  /** Visible cases in display order; the lightbox steps through these. */
  visibleCases: CaseFile[] = [];

  /** Case number of the open entry in the record, if any. */
  expandedNo: number | null = null;
  previewNo: number | null = null;

  /** Index into visibleCases whose image is shown full-screen. */
  lightboxIndex: number | null = null;
  private lightboxTrigger: HTMLElement | null = null;
  private previousOverflow = '';

  @ViewChild('lightboxDialog') lightboxDialog?: ElementRef<HTMLElement>;

  loading = true;
  loadError = false;

  activeTag: string | null = null;
  allTags: string[] = [];

  constructor(private portfolioData: PortfolioDataService) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    if (this.lightboxIndex !== null) {
      document.body.style.overflow = this.previousOverflow;
    }
  }

  load(): void {
    this.loading = true;
    this.loadError = false;
    this.portfolioData.loadItems().subscribe({
      next: (items) => {
        this.cases = items.map((item, i) => {
          const dateSuffix = /\s+\(([^()]*\b(?:19|20)\d{2}\b[^()]*)\)$/.exec(item.title);
          const period = dateSuffix?.[1];
          return {
            no: i + 1,
            item,
            heading: dateSuffix ? item.title.slice(0, dateSuffix.index) : item.title,
            metadata: [period === item.date.slice(0, 4) ? null : period, item.tags.join(' / ')]
              .filter(Boolean)
              .join(' · '),
          };
        });
        this.allTags = Array.from(new Set(items.flatMap((item) => item.tags))).sort();
        this.recompute();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load case files', err);
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  get lightboxCase(): CaseFile | null {
    return this.lightboxIndex === null ? null : this.visibleCases[this.lightboxIndex] ?? null;
  }

  get previewCase(): CaseFile | null {
    return this.visibleCases.find((file) => file.no === this.previewNo) ?? null;
  }

  year(file: CaseFile): string {
    return file.item.date.slice(0, 4) || 'Undated';
  }

  isPhoto(file: CaseFile): boolean {
    return /\.jpe?g$/i.test(file.item.image);
  }

  previewImage(file: CaseFile): string {
    return PREVIEW_IMAGES[file.item.image] ?? file.item.image;
  }

  selectPreview(no: number): void {
    this.previewNo = no;
  }

  toggle(no: number): void {
    this.selectPreview(no);
    this.expandedNo = this.expandedNo === no ? null : no;
  }

  collapse(no: number): void {
    if (this.expandedNo === no) {
      this.expandedNo = null;
      document.getElementById('case-toggle-' + no)?.focus({ preventScroll: true });
    }
  }

  /** Open the previewed case in the index and move focus to its row. */
  openCase(no: number): void {
    if (!this.visibleCases.some((c) => c.no === no)) {
      this.activeTag = null;
      this.recompute();
    }
    this.selectPreview(no);
    this.expandedNo = no;
    // Wait for the panel to render, then bring the entry into view and put
    // focus on its toggle so keyboard users continue from there.
    setTimeout(() => {
      const toggle = document.getElementById('case-toggle-' + no);
      toggle?.scrollIntoView({ block: 'start' });
      toggle?.focus({ preventScroll: true });
    }, 0);
  }

  openLightbox(no: number, trigger: HTMLElement): void {
    const index = this.visibleCases.findIndex((c) => c.no === no);
    if (index === -1) {
      return;
    }
    this.lightboxTrigger = trigger;
    this.previousOverflow = document.body.style.overflow;
    this.lightboxIndex = index;
    document.body.style.overflow = 'hidden';
    // Let the overlay render, then move focus into it so keyboard users land
    // on the dialog rather than the page behind it.
    setTimeout(() => this.lightboxDialog?.nativeElement.focus(), 0);
  }

  closeLightbox(): void {
    this.lightboxIndex = null;
    document.body.style.overflow = this.previousOverflow;
    this.lightboxTrigger?.focus({ preventScroll: true });
    this.lightboxTrigger = null;
  }

  nextLightbox(): void {
    if (this.lightboxIndex === null) {
      return;
    }
    this.lightboxIndex = (this.lightboxIndex + 1) % this.visibleCases.length;
  }

  prevLightbox(): void {
    if (this.lightboxIndex === null) {
      return;
    }
    this.lightboxIndex =
      (this.lightboxIndex - 1 + this.visibleCases.length) % this.visibleCases.length;
  }

  /** Close only when the click landed on the backdrop, not the image itself. */
  onLightboxBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeLightbox();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    if (this.lightboxIndex === null) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeLightbox();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevLightbox();
    } else if (event.key === 'Tab') {
      this.trapLightboxFocus(event);
    }
  }

  private trapLightboxFocus(event: KeyboardEvent): void {
    const dialog = this.lightboxDialog?.nativeElement;
    if (!dialog) return;

    const buttons = dialog.querySelectorAll('button');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const active = document.activeElement;
    if (active === dialog || active === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  setTagFilter(tag: string | null): void {
    this.activeTag = tag;
    this.recompute();
  }

  /** Rebuild the record: filter by tag, then group by year, newest first. */
  private recompute(): void {
    this.expandedNo = null;

    const shown = this.activeTag
      ? this.cases.filter((c) => c.item.tags.includes(this.activeTag as string))
      : this.cases;

    const byYear = new Map<string, CaseFile[]>();
    for (const file of [...shown].sort((a, b) => b.item.date.localeCompare(a.item.date))) {
      const year = this.year(file);
      byYear.set(year, [...(byYear.get(year) ?? []), file]);
    }

    this.groups = Array.from(byYear, ([year, cases]) => ({ year, cases }));
    this.visibleCases = this.groups.flatMap((g) => g.cases);
    this.previewNo = this.visibleCases.find((file) => file.no === 1)?.no ?? this.visibleCases[0]?.no ?? null;
  }
}
