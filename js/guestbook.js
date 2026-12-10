// Gästebuch mit Supabase (REST-API, kein Zusatzpaket nötig).
// Der publishable Key ist öffentlich gedacht; Row Level Security
// erlaubt Besuchern nur Lesen und Hinzufügen.
(function () {
  "use strict";

  var URL = "https://mcfdeydpwtnytjhaliju.supabase.co/rest/v1/guestbook";
  var KEY = "sb_publishable_x15GV2MLfn-Q1X6fcXAjNQ_I6cPlzZG";
  var HEADERS = { apikey: KEY, "Content-Type": "application/json" };

  var form = document.getElementById("gb-form");
  var list = document.getElementById("gb-list");
  var status = document.getElementById("gb-status");

  function render(entries) {
    list.textContent = "";
    if (!entries.length) {
      status.textContent = "Noch keine Einträge. Schreib den ersten!";
      return;
    }
    status.textContent = "";
    entries.forEach(function (e) {
      var li = document.createElement("li");
      var name = document.createElement("strong");
      name.textContent = e.name;
      var date = document.createElement("time");
      date.dateTime = e.created_at;
      date.textContent = " · " + new Date(e.created_at).toLocaleString("de-CH");
      var msg = document.createElement("p");
      msg.textContent = e.message;
      li.append(name, date, msg);
      list.appendChild(li);
    });
  }

  function load() {
    return fetch(URL + "?select=name,message,created_at&order=created_at.desc&limit=100", { headers: HEADERS })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(render)
      .catch(function () { status.textContent = "Einträge konnten nicht geladen werden."; });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = form.elements.name.value.trim();
    var message = form.elements.message.value.trim();
    if (!name || !message) return;
    var btn = form.querySelector("button");
    btn.disabled = true;
    fetch(URL, {
      method: "POST",
      headers: Object.assign({ Prefer: "return=minimal" }, HEADERS),
      body: JSON.stringify({ name: name, message: message })
    })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.elements.message.value = "";
        return load();
      })
      .catch(function () { status.textContent = "Eintrag konnte nicht gespeichert werden."; })
      .then(function () { btn.disabled = false; });
  });

  load();
})();
