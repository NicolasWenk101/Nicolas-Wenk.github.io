// Kleine Spielereien für die Spielecke. Jedes Spielzeug ist unabhängig.
(function () {
  "use strict";

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // 1. Würfel
  function initDice(root) {
    var out = root.querySelector(".toy-output");
    var faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    root.querySelector("button").addEventListener("click", function () {
      var n = Math.floor(Math.random() * 6);
      out.textContent = faces[n];
      out.setAttribute("aria-label", "Gewürfelt: " + (n + 1));
      out.classList.remove("roll");
      void out.offsetWidth; // Animation neu starten
      out.classList.add("roll");
    });
  }

  // 2. Klickspiel: "Start" und "Klick!" sind getrennte Knöpfe,
  // damit man nach Ablauf der Zeit nicht versehentlich neu startet.
  function initClick(root) {
    var start = root.querySelector(".btn-start");
    var hit = root.querySelector(".btn-hit");
    var score = root.querySelector(".score");
    var info = root.querySelector(".toy-output");
    var best = 0, count = 0;

    start.addEventListener("click", function () {
      count = 0;
      score.textContent = "0";
      info.textContent = "Klick, klick, klick!";
      start.disabled = true;
      hit.disabled = false;
      hit.focus();
      setTimeout(function () {
        hit.disabled = true;
        if (count > best) best = count;
        info.textContent = "Zeit um! " + count + " Klicks. Rekord: " + best;
        // kurze Pause, damit schnelles Weiterklicken nicht neu startet
        setTimeout(function () {
          start.disabled = false;
          start.textContent = "Nochmal";
        }, 1000);
      }, 10000);
    });

    hit.addEventListener("click", function () {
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

  // 4. Gefällt-mir-Knopf (Zähler bleibt im Browser gespeichert)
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
