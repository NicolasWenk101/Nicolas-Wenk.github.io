// Kleine Spielereien für die Spielecke. Jedes Spielzeug ist unabhängig.
(function () {
  "use strict";

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // 1. Farbenwechsler
  function initColor(root) {
    var out = root.querySelector(".toy-output");
    var colors = [
      ["Himbeerrot", "#ff5fa2"], ["Sonnengelb", "#ffd23f"], ["Himmelblau", "#3ec6ff"],
      ["Minzgrün", "#4ede9a"], ["Veilchenlila", "#8a5cf6"], ["Orange", "#ff9f43"]
    ];
    root.querySelector("button").addEventListener("click", function () {
      var c = pick(colors);
      root.style.background = c[1];
      out.textContent = c[0];
    });
  }

  // 2. Witz und Kompliment
  function initJoke(root) {
    var out = root.querySelector(".toy-output");
    var jokes = [
      "Was macht ein Pirat am Computer? Er drückt die Enter-Taste.",
      "Warum können Geister so schlecht lügen? Man kann durch sie hindurchsehen.",
      "Was ist grün und klopft an die Tür? Ein Klopfsalat.",
      "Treffen sich zwei Magnete. Sagt der eine: Ich fühle mich so angezogen von dir!",
      "Was sagt der große Stift zum kleinen Stift? Wachs-mal-stift!"
    ];
    var compliments = [
      "Du hast ein tolles Lächeln! 😊",
      "Mit dir wird es nie langweilig. 🌟",
      "Du bist genau richtig, so wie du bist. 💛",
      "Deine Ideen sind richtig gut! 💡",
      "Heute strahlst du besonders. ☀️"
    ];
    root.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        out.textContent = pick(btn.dataset.kind === "joke" ? jokes : compliments);
      });
    });
  }

  // 3. Würfel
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

  // 4. Klickspiel
  function initClick(root) {
    var btn = root.querySelector("button");
    var score = root.querySelector(".score");
    var info = root.querySelector(".toy-output");
    var best = 0, count = 0, running = false, timer = null;

    btn.addEventListener("click", function () {
      if (!running) {
        running = true;
        count = 0;
        score.textContent = "0";
        info.textContent = "Klick, klick, klick!";
        btn.textContent = "Klick!";
        timer = setTimeout(function () {
          running = false;
          if (count > best) best = count;
          info.textContent = "Zeit um! " + count + " Klicks. Rekord: " + best;
          btn.textContent = "Nochmal";
        }, 10000);
      } else {
        count += 1;
        score.textContent = String(count);
      }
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

  var toys = { "toy-color": initColor, "toy-joke": initJoke, "toy-dice": initDice, "toy-click": initClick, "toy-like": initLike };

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
