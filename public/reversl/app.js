(function () {
  "use strict";

  var GRID_ROWS = 5; // number of guess rows above the solution

  /* ==================== Wordle colouring ==================== */
  function colorize(guess, solution) {
    var g = guess.split("");
    var s = solution.split("");
    var result = new Array(5).fill("gray");
    var used = new Array(5).fill(false);

    for (var i = 0; i < 5; i++) {
      if (g[i] === s[i]) {
        result[i] = "green";
        used[i] = true;
      }
    }
    for (var i = 0; i < 5; i++) {
      if (result[i] === "green") continue;
      for (var j = 0; j < 5; j++) {
        if (!used[j] && g[i] === s[j]) {
          result[i] = "yellow";
          used[j] = true;
          break;
        }
      }
    }
    return result;
  }

  /* ==================== Encode / decode game ==================== */
  function encodeGame(game) {
    return btoa(JSON.stringify(game));
  }
  function decodeGame(str) {
    try {
      return JSON.parse(atob(str));
    } catch (e) {
      return null;
    }
  }

  function makeShareLink(game) {
    return location.origin + location.pathname + "#g=" + encodeGame(game);
  }

  /* ==================== Helpers ==================== */
  function $(id) { return document.getElementById(id); }
  function isLetterWord(str) {
    return /^[a-zA-Z]{5}$/.test(str);
  }
  function norm(str) { return (str || "").toUpperCase(); }

  var WORDS = (typeof window.WORDLIST !== "undefined") ? window.WORDLIST : [];

  function inDictionary(word) {
    return WORDS.indexOf(word) !== -1;
  }

  /* Static tiles read as one item rather than five loose letters. */
  function describeRow(row, label) {
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", label);
  }

  /* ==================== View switching ==================== */
  var createView = $("create-view");
  var playView = $("play-view");

  function showCreate() {
    playView.hidden = true;
    createView.hidden = false;
  }
  function showPlay() {
    createView.hidden = true;
    playView.hidden = false;
  }

  /* ==================== Play state ==================== */
  var state = null; // { solution, guesses, targets }
  var solvedRows = null;
  var activeCell = null;

  /* ==================== Keyboard ==================== */
  var KB_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  var keyEls = {};

  function buildKeyboard() {
    var kb = $("keyboard");
    kb.innerHTML = "";
    keyEls = {};

    KB_ROWS.forEach(function (letters, rowIdx) {
      var row = document.createElement("div");
      row.className = "kb-row";

      if (rowIdx === 2) {
        row.appendChild(makeKey("ENTER", "wide"));
      }
      letters.split("").forEach(function (letter) {
        var key = makeKey(letter);
        keyEls[letter] = key;
        row.appendChild(key);
      });
      if (rowIdx === 2) {
        row.appendChild(makeKey("BACK", "wide"));
      }
      kb.appendChild(row);
    });
  }

  function makeKey(label, extraClass) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key" + (extraClass ? " " + extraClass : "");
    btn.textContent = label === "BACK" ? "⌫" : label;
    if (label === "BACK") btn.setAttribute("aria-label", "Backspace");
    btn.addEventListener("click", function () { onKeyPress(label); });
    return btn;
  }

  function onKeyPress(label) {
    if (!activeCell || !activeCell.isConnected || activeCell.disabled) {
      activeCell = findFirstOpenCell();
    }
    if (!activeCell) return;

    if (label === "ENTER") {
      var rowEl = activeCell.closest(".row");
      if (rowEl) checkRow(parseInt(rowEl.dataset.row, 10));
      return;
    }
    if (label === "BACK") {
      if (activeCell.value) {
        activeCell.value = "";
      } else {
        focusNext(activeCell, -1);
        activeCell = document.activeElement;
      }
      return;
    }
    activeCell.value = label;
    focusNext(activeCell, 1);
    activeCell = document.activeElement;
  }

  function findFirstOpenCell() {
    var grid = $("play-grid");
    if (!grid) return null;
    for (var i = state.guesses.length - 1; i >= 0; i--) {
      if (solvedRows && solvedRows[i]) continue;
      var rowEl = grid.children[i];
      if (!rowEl) continue;
      var cell = rowEl.querySelector(".cell");
      if (cell && !cell.disabled) return cell;
    }
    return null;
  }

  function resetKeyboardColors() {
    Object.keys(keyEls).forEach(function (letter) {
      keyEls[letter].classList.remove("green", "yellow", "gray");
    });
  }

  var KEY_PRIORITY = { gray: 0, yellow: 1, green: 2 };

  function updateKeyboardFromSolved() {
    resetKeyboardColors();
    var best = {};
    for (var i = 0; i < state.guesses.length; i++) {
      if (!solvedRows[i]) continue;
      var word = state.guesses[i];
      var target = state.targets[i];
      for (var j = 0; j < word.length; j++) {
        var letter = word[j];
        var color = target[j];
        if (!(letter in best) || KEY_PRIORITY[color] > KEY_PRIORITY[best[letter]]) {
          best[letter] = color;
        }
      }
    }
    Object.keys(best).forEach(function (letter) {
      if (keyEls[letter]) keyEls[letter].classList.add(best[letter]);
    });
  }

  function loadPlayGame(game) {
    if (
      !game || !game.solution || !Array.isArray(game.guesses) ||
      game.guesses.length < 1 || game.guesses.length > GRID_ROWS
    ) {
      $("status").textContent = "Invalid or corrupted game link.";
      $("status").className = "status err";
      return false;
    }
    var solution = norm(game.solution);
    var guesses = game.guesses.map(norm);
    if (!isLetterWord(solution)) return false;
    for (var i = 0; i < guesses.length; i++) {
      if (!isLetterWord(guesses[i])) return false;
    }
    guesses.reverse();
    state = {
      solution: solution,
      guesses: guesses,
      targets: guesses.map(function (g) { return colorize(g, solution); })
    };
    solvedRows = state.guesses.map(function () { return false; });
    buildPlayGrid();
    buildKeyboard();
    updateKeyboardFromSolved();
    return true;
  }

  function buildPlayGrid() {
    var grid = $("play-grid");
    grid.innerHTML = "";
    var rowCount = state.guesses.length;

    for (var i = 0; i < rowCount; i++) {
      var row = document.createElement("div");
      row.className = "row";
      row.dataset.row = i;
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", "Row " + (i + 1));

      for (var j = 0; j < 5; j++) {
        var cell = document.createElement("input");
        cell.className = "cell " + state.targets[i][j];
        cell.maxLength = 1;
        cell.autocomplete = "off";
        cell.setAttribute("aria-label",
          "Row " + (i + 1) + ", letter " + (j + 1) + ", " + state.targets[i][j]);
        cell.dataset.row = i;
        cell.dataset.col = j;
        cell.addEventListener("input", onCellInput);
        cell.addEventListener("keydown", onCellKey);
        cell.addEventListener("focus", function (e) { activeCell = e.target; });
        row.appendChild(cell);
      }
      grid.appendChild(row);
    }

    var solRow = document.createElement("div");
    solRow.className = "row solution";
    describeRow(solRow, "Solution: " + state.solution);
    for (var k = 0; k < 5; k++) {
      var t = document.createElement("div");
      t.className = "tile green";
      t.textContent = state.solution[k];
      solRow.appendChild(t);
    }
    grid.appendChild(solRow);

    $("status").textContent = "";
    $("status").className = "status";
    $("win-banner").hidden = true;
  }

  function onCellInput(e) {
    var cell = e.target;
    if (cell.value) {
      cell.value = cell.value.toUpperCase();
      focusNext(cell, 1);
    }
  }

  function onCellKey(e) {
    var cell = e.target;
    if (e.key === "Backspace" && !cell.value) {
      e.preventDefault();
      focusNext(cell, -1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      var rowEl = cell.closest(".row");
      checkRow(parseInt(rowEl.dataset.row, 10));
    }
  }

  function focusCell(cell) {
    if (!cell || cell.disabled) return;
    cell.focus();
    cell.select();
  }

  function focusFirstGuess() {
    var rowEl = $("play-grid").children[state.guesses.length - 1]; // bottom guess row = first guess
    if (rowEl) focusCell(rowEl.querySelector(".cell"));
  }

  function focusNext(cell, dir) {
    var rowEl = cell.closest(".row");
    var cells = rowEl.querySelectorAll(".cell");
    var idx = Array.prototype.indexOf.call(cells, cell);
    var next = idx + dir;
    if (next >= 0 && next < cells.length) {
      focusCell(cells[next]);
    }
  }

  function rowWord(rowIdx) {
    var rowEl = $("play-grid").children[rowIdx];
    var out = "";
    var cells = rowEl.querySelectorAll(".cell");
    for (var i = 0; i < cells.length; i++) out += cells[i].value || "";
    return out;
  }

  function setRowSolved(rowIdx) {
    solvedRows[rowIdx] = true;
    var rowEl = $("play-grid").children[rowIdx];
    var cells = rowEl.querySelectorAll(".cell");
    cells.forEach(function (c) {
      c.classList.remove("solved");
      c.disabled = true;
    });
  }

  function checkRow(rowIdx) {
    var word = rowWord(rowIdx);
    if (word.length < 5) {
      setStatus("Row " + (rowIdx + 1) + " is incomplete.", "err");
      shake(rowIdx);
      return;
    }
    if (word === state.guesses[rowIdx]) {
      setRowSolved(rowIdx);
      updateKeyboardFromSolved();
      setStatus("Row " + (rowIdx + 1) + " correct.", "ok");
      if (solvedRows.every(Boolean)) {
        $("win-banner").hidden = false;
      } else if (rowIdx > 0 && !solvedRows[rowIdx - 1]) {
        var upRow = $("play-grid").children[rowIdx - 1];
        if (upRow) focusCell(upRow.querySelector(".cell"));
      }
    } else {
      setStatus("Row " + (rowIdx + 1) + " is not the correct word.", "err");
      shake(rowIdx);
      wiggleMisplaced(rowIdx, word);
    }
  }

  function wiggleMisplaced(rowIdx, word) {
    var colors = colorize(word, state.guesses[rowIdx]);
    var idx = colors.indexOf("yellow");
    if (idx === -1) return;
    var rowEl = $("play-grid").children[rowIdx];
    var cell = rowEl.querySelectorAll(".cell")[idx];
    cell.classList.remove("wiggle");
    void cell.offsetWidth;
    cell.classList.add("wiggle");
    setTimeout(function () { cell.classList.remove("wiggle"); }, 400);
  }

  function shake(rowIdx) {
    var rowEl = $("play-grid").children[rowIdx];
    rowEl.classList.add("failed");
    setTimeout(function () { rowEl.classList.remove("failed"); }, 450);
  }

  function setStatus(msg, cls) {
    var el = $("status");
    el.textContent = msg;
    el.className = "status" + (cls ? " " + cls : "");
  }

  function checkAll() {
    for (var i = 0; i < state.guesses.length; i++) checkRow(i);
  }

  function clearPlay() {
    if (!state) return;
    var grid = $("play-grid");
    var cells = grid.querySelectorAll(".cell");
    cells.forEach(function (c) {
      c.value = "";
      c.disabled = false;
      c.classList.remove("solved");
      c.classList.add(state.targets[parseInt(c.dataset.row, 10)][parseInt(c.dataset.col, 10)]);
    });
    solvedRows = state.guesses.map(function () { return false; });
    $("win-banner").hidden = true;
    setStatus("", "");
    updateKeyboardFromSolved();
    focusFirstGuess();
  }

  /* ==================== Create view ==================== */
  function previewGrid(game) {
    var targets = game.guesses.map(function (g) { return colorize(g, game.solution); });
    var grid = $("preview-grid");
    grid.innerHTML = "";

    for (var i = 0; i < game.guesses.length; i++) {
      var gi = game.guesses.length - 1 - i; // reverse order: last guess on top
      var row = document.createElement("div");
      row.className = "row";
      describeRow(row, game.guesses[gi] + ": " + targets[gi].join(", "));
      for (var j = 0; j < 5; j++) {
        var tile = document.createElement("div");
        tile.className = "tile " + targets[gi][j];
        tile.textContent = game.guesses[gi][j];
        row.appendChild(tile);
      }
      grid.appendChild(row);
    }
    var solRow = document.createElement("div");
    solRow.className = "row solution";
    describeRow(solRow, "Solution: " + game.solution);
    for (var k = 0; k < 5; k++) {
      var t = document.createElement("div");
      t.className = "tile green";
      t.textContent = game.solution[k];
      solRow.appendChild(t);
    }
    grid.appendChild(solRow);
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    var solution = norm($("solution").value);
    var guesses = [];
    var invalid = false;
    for (var i = 1; i <= GRID_ROWS; i++) {
      var value = norm($("guess-" + i).value);
      if (!value) continue;
      if (!isLetterWord(value)) {
        alert("Guess " + i + " must be exactly 5 letters, or leave it empty.");
        invalid = true;
        break;
      }
      guesses.push(value);
    }
    if (invalid) return;

    if (!isLetterWord(solution)) { alert("Solution must be exactly 5 letters."); return; }
    if (!guesses.length) { alert("Enter at least one guess word."); return; }

    if (!inDictionary(solution)) {
      alert("Warning: '" + solution + "' is not in the dictionary, but it will still work.");
    }

    var game = { solution: solution, guesses: guesses };
    previewGrid(game);
    $("share-link").value = makeShareLink(game);
    $("create-output").hidden = false;
  }

  function clearCreate() {
    $("create-form").reset();
    $("create-output").hidden = true;
  }

  /* ==================== Init ==================== */
  function route() {
    var h = location.hash;
    var m = h.match(/#g=([A-Za-z0-9+/=]+)/);
    if (m) {
      var game = decodeGame(m[1]);
      if (game && loadPlayGame(game)) {
        showPlay();
        focusFirstGuess();
        return;
      }
      alert("Could not load that game link.");
    }
    showCreate();
  }

  $("create-form").addEventListener("submit", handleCreateSubmit);
  $("clear-btn").addEventListener("click", clearCreate);
  $("copy-btn").addEventListener("click", function () {
    var link = $("share-link");
    link.select();
    link.setSelectionRange(0, 99999);
    try { document.execCommand("copy"); alert("Link copied!"); }
    catch (err) { alert("Press Ctrl+C to copy."); }
  });
  $("check-btn").addEventListener("click", checkAll);
  $("reset-btn").addEventListener("click", clearPlay);
  $("new-game-btn").addEventListener("click", function () { showCreate(); });
  window.addEventListener("hashchange", route);

  route();
})();