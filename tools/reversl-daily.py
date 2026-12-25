#!/usr/bin/env python3
"""Generate public/reversl/daily.json, the list of daily Reversl puzzles.

Each puzzle is a solution plus three guesses. The site shows the solution and
the colour pattern each guess earned against it; players must find any word in
Reversl's word list that earns the same pattern. To keep puzzles fair, a row is
only used when a handful of words fit it (not one, not hundreds), each row has
at least one coloured tile, and the rows get warmer from first to last.

Puzzle N is shown on day N counted from EPOCH in Paris time; the site cycles
back to the start when the list runs out. Re-running with the same SEED gives
the same list, so already-published days never change.

Usage: python3 tools/reversl-daily.py
"""
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORDS_JS = ROOT / "public/reversl/words.js"
OUT = ROOT / "public/reversl/daily.json"

EPOCH = "2026-09-28"
COUNT = 365
SEED = 20260928
ROWS = 3
MIN_FITS, MAX_FITS = 2, 25


def colorize(guess, solution):
    """Wordle scoring; mirrors colorize() in public/reversl/app.js."""
    result = ["gray"] * 5
    used = [False] * 5
    for i in range(5):
        if guess[i] == solution[i]:
            result[i] = "green"
            used[i] = True
    for i in range(5):
        if result[i] == "green":
            continue
        for j in range(5):
            if not used[j] and guess[i] == solution[j]:
                result[i] = "yellow"
                used[j] = True
                break
    return tuple(result)


def warmth(pattern):
    return sum({"green": 2, "yellow": 1}.get(c, 0) for c in pattern)


def make_puzzle(solution, words, rng):
    by_pattern = {}
    for w in words:
        if w != solution:
            by_pattern.setdefault(colorize(w, solution), []).append(w)

    usable = [
        (p, ws) for p, ws in by_pattern.items()
        if MIN_FITS <= len(ws) <= MAX_FITS and warmth(p) > 0 and p != ("green",) * 5
    ]
    if len(usable) < ROWS:
        return None

    for _ in range(50):
        picked = rng.sample(usable, ROWS)
        picked.sort(key=lambda pw: warmth(pw[0]))
        heats = [warmth(p) for p, _ in picked]
        if len(set(heats)) == ROWS:  # strictly warmer each row
            return [solution] + [rng.choice(ws) for _, ws in picked]
    return None


def main():
    words = re.findall(r'"([A-Z]{5})"', WORDS_JS.read_text())
    rng = random.Random(SEED)
    candidates = words[:]
    rng.shuffle(candidates)

    puzzles = []
    for solution in candidates:
        puzzle = make_puzzle(solution, words, rng)
        if puzzle:
            puzzles.append(puzzle)
        if len(puzzles) == COUNT:
            break

    OUT.write_text(json.dumps({
        "epoch": EPOCH,
        "timeZone": "Europe/Paris",
        "puzzles": puzzles,
    }, separators=(",", ":")) + "\n")
    print(f"wrote {len(puzzles)} puzzles to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
