import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioDataService, PortfolioItem } from './portfolio-data.service';

/** 'best' is the hand-curated order the items appear in portfolio-content.xml. */
type SortOrder = 'best' | 'newest' | 'oldest';

@Component({
  selector: 'app-portfolio',
  imports: [CommonModule],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent implements OnInit {
  items: PortfolioItem[] = [];
  visibleItems: PortfolioItem[] = [];
  expandedIndex: number | null = null;

  loading = true;
  loadError = false;

  sortOrder: SortOrder = 'best';
  activeTag: string | null = null;
  allTags: string[] = [];

  constructor(private portfolioData: PortfolioDataService) {}

  ngOnInit(): void {
    // DOMParser is browser-only; prerendered output keeps the loading skeleton,
    // which is what the browser shows anyway until the fetch resolves.
    if (typeof window !== 'undefined') {
      this.load();
    }
  }

  load(): void {
    this.loading = true;
    this.loadError = false;
    this.portfolioData.loadItems().subscribe({
      next: (items) => {
        this.items = items;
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

  toggle(index: number): void {
    this.expandedIndex = this.expandedIndex === index ? null : index;
  }

  collapse(index: number): void {
    if (this.expandedIndex === index) {
      this.expandedIndex = null;
    }
  }

  setSort(order: SortOrder): void {
    this.sortOrder = order;
    this.recompute();
  }

  setTagFilter(tag: string | null): void {
    this.activeTag = this.activeTag === tag ? null : tag;
    this.recompute();
  }

  private recompute(): void {
    this.expandedIndex = null;

    let next = this.activeTag
      ? this.items.filter((item) => item.tags.includes(this.activeTag as string))
      : [...this.items];

    if (this.sortOrder === 'newest') {
      next = next.slice().sort((a, b) => b.date.localeCompare(a.date));
    } else if (this.sortOrder === 'oldest') {
      next = next.slice().sort((a, b) => a.date.localeCompare(b.date));
    }

    this.visibleItems = next;
  }
}
