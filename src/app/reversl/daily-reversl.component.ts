import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, map, of } from 'rxjs';
import { DailyFile, DailyPuzzle, TileColor, colorize, parseWordList, puzzleFor, samePattern } from './reversl';

interface Row {
  pattern: TileColor[];
  value: string;
  solved: boolean;
  message: string;
}

/**
 * Today's Reversl: the answer and the colours three guesses earned are shown,
 * and the player finds a word for each row. Any word in Reversl's list that
 * earns the row's colours counts, not only the guess the puzzle was built from.
 * Nothing is saved; a reload starts the day's puzzle afresh.
 */
@Component({
  selector: 'app-daily-reversl',
  imports: [CommonModule],
  templateUrl: './daily-reversl.component.html',
  styleUrl: './daily-reversl.component.css'
})
export class DailyReverslComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  puzzle: DailyPuzzle | null = null;
  rows: Row[] = [];
  loadError = false;
  /** Null until loaded, or if the list couldn't be fetched: then any word earning the right colours counts. */
  private words: Set<string> | null = null;

  get solved(): boolean {
    return this.rows.length > 0 && this.rows.every((row) => row.solved);
  }

  ngOnInit(): void {
    // The puzzle depends on today's date, so it is chosen in the browser;
    // a prerendered page would freeze it at build time.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    forkJoin({
      daily: this.http.get<DailyFile>('/reversl/daily.json'),
      words: this.http.get('/reversl/words.js', { responseType: 'text' }).pipe(
        map(parseWordList),
        catchError(() => of(null)),
      ),
    }).subscribe({
      next: ({ daily, words }) => {
        this.words = words;
        this.puzzle = puzzleFor(daily, new Date());
        this.rows = this.puzzle.patterns.map((pattern) => ({ pattern, value: '', solved: false, message: '' }));
      },
      error: () => (this.loadError = true),
    });
  }

  onInput(row: Row, event: Event): void {
    const input = event.target as HTMLInputElement;
    row.value = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
    input.value = row.value;
    row.message = '';
  }

  check(row: Row): void {
    if (!this.puzzle || row.solved) {
      return;
    }
    if (row.value.length < 5) {
      row.message = 'Five letters, please.';
    } else if (this.words && !this.words.has(row.value)) {
      row.message = 'That word isn’t in Reversl’s word list.';
    } else if (!samePattern(colorize(row.value, this.puzzle.solution), row.pattern)) {
      row.message = 'That word earns different colours.';
    } else {
      row.solved = true;
      row.message = 'Right.';
    }
  }

  /** Spoken form of a row's colours, for screen readers. */
  describe(pattern: TileColor[]): string {
    return pattern.join(', ');
  }

  letter(row: Row, index: number): string {
    return row.value[index] ?? '';
  }
}
