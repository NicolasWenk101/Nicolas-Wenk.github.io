// Kleine Spielereien für die Spielecke. Jedes Spielzeug ist unabhängig.
(function () {
  "use strict";

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // 1. Würfel
  function initDice(root) {
    var out = root.querySelector(".toy-output");
    var msg = root.querySelector(".dice-msg");
    var btn = root.querySelector("button");
    var faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    out.setAttribute("aria-live", "off"); // nur das Ergebnis wird vorgelesen

    btn.addEventListener("click", function () {
      var rolls = [];
      var shown = ["❔", "❔", "❔"];
      btn.disabled = true;
      msg.classList.remove("won");
      msg.textContent = "Es wird gewürfelt …";

      function draw() { out.textContent = shown.join(" "); }
      draw();

      // Würfel i rollt ~0,9 s (Gesichter wechseln schnell), dann bleibt er stehen.
      function rollDie(i) {
        var timer = setInterval(function () {
          shown[i] = pick(faces);
          draw();
        }, 80);
        setTimeout(function () {
          clearInterval(timer);
          var n = Math.floor(Math.random() * 6);
          rolls.push(n);
          shown[i] = faces[n];
          draw();
          if (i < 2) setTimeout(function () { rollDie(i + 1); }, 400);
          else setTimeout(finish, 700); // kurze Spannungspause
        }, 900);
      }

      function finish() {
        var won = rolls[0] === rolls[1] && rolls[1] === rolls[2];
        out.setAttribute("aria-label", "Gewürfelt: " + rolls.map(function (n) { return n + 1; }).join(", "));
        msg.textContent = won ? "🎉 Gewonnen! Dreimal die " + (rolls[0] + 1) + "!" : "Leider nicht gewonnen.";
        msg.classList.toggle("won", won);
        btn.disabled = false;
      }

      rollDie(0);
    });
  }

  // 2. Klickspiel: Nach "Start" läuft ein Countdown, damit man sich
  // in Ruhe bereitmachen kann. "Start" und "Klick" sind getrennte Knöpfe,
  // damit man nach Ablauf der Zeit nicht versehentlich neu startet.
  function initClick(root) {
    var start = root.querySelector(".btn-start");
    var hit = root.querySelector(".btn-hit");
    var score = root.querySelector(".score");
    var info = root.querySelector(".toy-output");
    var best = 0, count = 0, counting = false;

    function finish() {
      hit.disabled = true;
      if (count > best) best = count;
      info.textContent = "Zeit um! " + count + " Klicks. Rekord: " + best;
      // kurze Pause, damit schnelles Weiterklicken nicht neu startet
      setTimeout(function () {
        start.disabled = false;
        start.textContent = "Nochmal";
      }, 1000);
    }

    function go() {
      count = 0;
      score.textContent = "0";
      info.textContent = "Los! Klicke so schnell du kannst.";
      hit.disabled = false;
      counting = true;
      setTimeout(function () { counting = false; finish(); }, 10000);
    }

    start.addEventListener("click", function () {
      var n = 3;
      start.disabled = true;
      score.textContent = String(n);
      info.textContent = "Mach dich bereit …";
      hit.focus({ preventScroll: true });
      var iv = setInterval(function () {
        n -= 1;
        if (n > 0) {
          score.textContent = String(n);
        } else {
          clearInterval(iv);
          go();
        }
      }, 1000);
    });

    hit.addEventListener("click", function () {
      if (!counting) return;
      count += 1;
      score.textContent = String(count);
    });
  }

  // 3. Reaktionstest
  function initReaction(root) {
    var pad = root.querySelector(".reaction-pad");
    var info = root.querySelector(".toy-output");
    var state = "idle"; // idle | waiting | go
    var timer = null, t0 = 0, best = null;

    function reset(text, label) {
      state = "idle";
      pad.className = "btn reaction-pad";
      pad.textContent = label;
      info.textContent = text;
    }

    pad.addEventListener("click", function () {
      if (state === "idle") {
        state = "waiting";
        pad.className = "btn reaction-pad red";
        pad.textContent = "Warten …";
        info.textContent = "Warte auf Grün …";
        timer = setTimeout(function () {
          state = "go";
          pad.className = "btn reaction-pad green";
          pad.textContent = "Jetzt!";
          info.textContent = "Jetzt klicken!";
          t0 = performance.now();
        }, 1500 + Math.random() * 3500);
      } else if (state === "waiting") {
        clearTimeout(timer);
        reset("Zu früh! Warte, bis es grün wird.", "Nochmal");
      } else {
        var ms = Math.round(performance.now() - t0);
        if (best === null || ms < best) best = ms;
        reset(ms + " ms. Bestzeit: " + best + " ms", "Nochmal");
      }
    });
  }

  // 4. Gedächtnistraining: Zahlen 1-9 kurz zeigen, dann der Reihe nach anklicken
  function initMemory(root) {
    var grid = root.querySelector(".memory-grid");
    var start = root.querySelector(".btn-start");
    var info = root.querySelector(".toy-output");
    var SHOW_MS = 3000;
    var cells = [], numbers = [], next = 1, active = false;

    for (var i = 0; i < 9; i++) {
      var cell = document.createElement("button");
      cell.type = "button";
      cell.className = "memory-cell";
      cell.disabled = true;
      cell.setAttribute("aria-label", "Feld " + (i + 1));
      grid.appendChild(cell);
      cells.push(cell);
    }

    function shuffle(a) {
      for (var j = a.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var t = a[j]; a[j] = a[k]; a[k] = t;
      }
      return a;
    }

    function setCell(idx, text, cls) {
      cells[idx].textContent = text;
      cells[idx].className = "memory-cell" + (cls ? " " + cls : "");
    }

    function end(text) {
      active = false;
      cells.forEach(function (c) { c.disabled = true; });
      info.textContent = text;
      start.disabled = false;
      start.textContent = "Nochmal";
    }

    start.addEventListener("click", function () {
      numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      next = 1;
      start.disabled = true;
      info.textContent = "Merke dir die Positionen …";
      cells.forEach(function (c, idx) { setCell(idx, String(numbers[idx]), "shown"); c.disabled = true; });
      setTimeout(function () {
        cells.forEach(function (c, idx) { setCell(idx, "", ""); c.disabled = false; });
        active = true;
        info.textContent = "Klicke die Zahlen der Reihe nach an, beginne mit 1.";
      }, SHOW_MS);
    });

    cells.forEach(function (cell, idx) {
      cell.addEventListener("click", function () {
        if (!active) return;
        if (numbers[idx] === next) {
          setCell(idx, String(next), "right");
          cell.disabled = true;
          next += 1;
          if (next > 9) end("Geschafft! Alle 9 Zahlen richtig.");
          else info.textContent = "Richtig. Als Nächstes: " + next;
        } else {
          setCell(idx, String(numbers[idx]), "wrong");
          // übrige Felder aufdecken, damit man die Lösung sieht
          cells.forEach(function (c, j) {
            if (j !== idx && !c.classList.contains("right")) setCell(j, String(numbers[j]), "shown");
          });
          end("Leider falsch. Gesucht war die " + next + ". Du hattest " + (next - 1) + " von 9 richtig.");
        }
      });
    });
  }

  // 5. Gefällt-mir-Knopf (Zähler bleibt im Browser gespeichert)
  function initLike(root) {
    var score = root.querySelector(".score");
    var key = "likeCount";
    var count = 0;
    try {
      count = parseInt(localStorage.getItem(key), 10) || 0;
    } catch (e) { /* Speicher nicht verfügbar */ }
    score.textContent = String(count);

    root.querySelector("button").addEventListener("click", function () {
      count += 1;
      score.textContent = String(count);
      try {
        localStorage.setItem(key, String(count));
      } catch (e) { /* ignorieren */ }
    });
  }

  var toys = {
    "toy-dice": initDice,
    "toy-click": initClick,
    "toy-reaction": initReaction,
    "toy-memory": initMemory,
    "toy-like": initLike
  };

  Object.keys(toys).forEach(function (id) {
    var root = document.getElementById(id);
    if (!root) return;
    try {
      toys[id](root);
    } catch (e) {
      console.error("Spielzeug " + id + " konnte nicht starten", e);
    }
  });
})();
