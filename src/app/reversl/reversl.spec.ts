import { colorize, daysBetween, dateIn, parseWordList, puzzleFor, samePattern } from './reversl';

describe('Reversl logic', () => {
  it('scores exact and misplaced letters', () => {
    expect(colorize('TRAIN', 'METRO')).toEqual(['yellow', 'yellow', 'gray', 'gray', 'gray']);
    expect(colorize('RETRO', 'METRO')).toEqual(['gray', 'green', 'green', 'green', 'green']);
  });

  it('only marks a repeated letter as often as the solution has it', () => {
    // One L and one A in PLANT: the green L and A use them up, so the
    // guess's other L and A are gray, not yellow.
    expect(colorize('LLAMA', 'PLANT')).toEqual(['gray', 'green', 'green', 'gray', 'gray']);
    expect(colorize('SPOOL', 'FLOOD')).toEqual(['gray', 'gray', 'green', 'green', 'yellow']);
  });

  it('compares patterns tile by tile', () => {
    expect(samePattern(colorize('STAKE', 'TEASE'), colorize('STAKE', 'TEASE'))).toBeTrue();
    expect(samePattern(colorize('STAKE', 'TEASE'), colorize('GRATE', 'TEASE'))).toBeFalse();
  });

  it('counts days between calendar dates', () => {
    expect(daysBetween('2026-09-28', '2026-09-28')).toBe(0);
    expect(daysBetween('2026-09-28', '2026-10-01')).toBe(3);
    // Crosses the end of daylight saving time in Europe.
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });

  it('turns over at midnight Paris time, not UTC', () => {
    // 23:30 UTC on 28 September is already 29 September in Paris (UTC+2).
    expect(dateIn('Europe/Paris', new Date('2026-09-28T23:30:00Z'))).toBe('2026-09-29');
    expect(dateIn('Europe/Paris', new Date('2026-09-28T21:30:00Z'))).toBe('2026-09-28');
  });

  it('picks the puzzle for the day and cycles through the list', () => {
    const file = { epoch: '2026-09-28', timeZone: 'Europe/Paris', puzzles: [['METRO', 'TRAIN', 'ROUTE', 'RETRO'], ['TEASE', 'FLESH', 'GRATE', 'STAKE']] };
    const first = puzzleFor(file, new Date('2026-09-28T12:00:00Z'));
    expect(first.number).toBe(1);
    expect(first.solution).toBe('METRO');
    expect(first.patterns[0]).toEqual(colorize('TRAIN', 'METRO'));
    expect(puzzleFor(file, new Date('2026-09-29T12:00:00Z')).solution).toBe('TEASE');
    expect(puzzleFor(file, new Date('2026-09-30T12:00:00Z')).solution).toBe('METRO');
    // Before the epoch, fall back to the first puzzle.
    expect(puzzleFor(file, new Date('2026-01-01T12:00:00Z')).number).toBe(1);
  });

  it('reads the word list script', () => {
    const words = parseWordList('window.WORDLIST = [\n  "CIGAR", "REBUT",\n];');
    expect(words.has('CIGAR')).toBeTrue();
    expect(words.size).toBe(2);
  });
});
