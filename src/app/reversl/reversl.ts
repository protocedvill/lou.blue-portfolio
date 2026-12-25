/**
 * Pure logic for the daily Reversl puzzle. The full game lives in
 * public/reversl/; colorize() here must stay in step with the one in
 * public/reversl/app.js and tools/reversl-daily.py.
 */

export type TileColor = 'green' | 'yellow' | 'gray';

/** Shape of public/reversl/daily.json, written by tools/reversl-daily.py. */
export interface DailyFile {
  /** Date of puzzle 1, as YYYY-MM-DD in `timeZone`. */
  epoch: string;
  timeZone: string;
  /** Each entry is [solution, guess 1, guess 2, guess 3]. */
  puzzles: string[][];
}

export interface DailyPuzzle {
  /** 1-based, counted in days from the epoch. */
  number: number;
  solution: string;
  patterns: TileColor[][];
}

/** Wordle scoring: greens first, then yellows from the letters left over. */
export function colorize(guess: string, solution: string): TileColor[] {
  const result: TileColor[] = ['gray', 'gray', 'gray', 'gray', 'gray'];
  const used = [false, false, false, false, false];
  for (let i = 0; i < 5; i++) {
    if (guess[i] === solution[i]) {
      result[i] = 'green';
      used[i] = true;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'green') {
      continue;
    }
    for (let j = 0; j < 5; j++) {
      if (!used[j] && guess[i] === solution[j]) {
        result[i] = 'yellow';
        used[j] = true;
        break;
      }
    }
  }
  return result;
}

export function samePattern(a: TileColor[], b: TileColor[]): boolean {
  return a.length === b.length && a.every((c, i) => c === b[i]);
}

/** Today's calendar date in the given time zone, as YYYY-MM-DD. */
export function dateIn(timeZone: string, now: Date): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Whole days from `from` to `to`, both YYYY-MM-DD. */
export function daysBetween(from: string, to: string): number {
  const utc = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/** The puzzle for `now`, cycling through the list once it runs out. */
export function puzzleFor(file: DailyFile, now: Date): DailyPuzzle {
  const day = Math.max(0, daysBetween(file.epoch, dateIn(file.timeZone, now)));
  const [solution, ...guesses] = file.puzzles[day % file.puzzles.length];
  return {
    number: day + 1,
    solution,
    patterns: guesses.map((guess) => colorize(guess, solution)),
  };
}

/** Pull the word list out of public/reversl/words.js (a `window.WORDLIST = [...]` script). */
export function parseWordList(script: string): Set<string> {
  return new Set(Array.from(script.matchAll(/"([A-Z]{5})"/g), (m) => m[1]));
}
