/* =========================================================
   Teoria a schede — Trono Formazione
   © Dott. Salvatore Trono — Tutti i diritti riservati.
   Riproduzione vietata (Legge 22 aprile 1941, n. 633).

   Uso: definire prima window.TEORIA = {
     titolo, sottotitolo, area, etichettaArea, qualifica, test: "index.html",
     aree: [ { titolo, icona, schede: [ { titolo, sintesi, html: "<p>...</p>", ricorda: ["..."] } ] } ]
   }
   ========================================================= */
(function () {
  "use strict";
  var T = window.TEORIA;
  if (!T) return;
  var AUTORE = T.autore || "Dott. Salvatore Trono";
  var aree = T.aree || [{ titolo: "Argomenti", icona: "📘", schede: T.capitoli || [] }];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  var CHIAVE = "teoria-studiati:" + location.pathname;
  var studiati = {};
  try { studiati = JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch (e) { studiati = {}; }
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(studiati)); } catch (e) {} }

  var totale = 0;
  aree.forEach(function (a) { totale += a.schede.length; });

  document.body.setAttribute("data-area", T.area || "sicurezza");
  document.title = "Teoria — " + T.titolo + " | " + AUTORE;
  var anno = new Date().getFullYear();
  var test = T.test || "index.html";
  var home = T.home || test;

  document.body.innerHTML =
    '<header class="tq-top"><div class="tq-top-in">' +
      '<div class="tq-logo" aria-hidden="true">ST</div>' +
      '<div class="tq-author"><b>' + AUTORE + '</b><span></span></div>' +
      '<div class="tq-area"></div>' +
      '<a class="tq-home" href="' + home + '">🏠 Home</a>' +
    '</div></header>' +
    '<main class="tq-main">' +
      '<div class="tq-card">' +
        '<p class="tt-kicker">📖 Teoria</p><h1 id="tit"></h1><p class="tq-sub" id="sub"></p>' +
        '<div class="tt-stats">' +
          '<div class="tq-chip"><b>' + totale + '</b><span>schede</span></div>' +
          '<div class="tq-chip"><b id="nStud">0</b><span>studiate</span></div>' +
          '<div class="tq-chip"><b id="nPct">0%</b><span>progresso</span></div>' +
        '</div>' +
        '<div class="tq-progress"><i id="pBar"></i></div>' +
        '<div class="tt-tools">' +
          '<button class="tq-btn ghost" id="bApri" type="button">📖 Apri tutte</button>' +
          '<button class="tq-btn ghost" id="bChiudi" type="button">📕 Chiudi tutte</button>' +
          '<button class="tq-btn ghost" id="bStampa" type="button">🖨️ Stampa manuale</button>' +
        '</div>' +
      '</div>' +
      '<div id="aree"></div>' +
      '<div class="tq-card tt-end"><p id="fineTxt"></p><a class="tq-btn" href="' + test + '">✍️ Vai al test</a></div>' +
    '</main>' +
    '<footer class="tq-foot">© ' + anno + ' <b>' + AUTORE + '</b> — Tutti i diritti riservati.<br>' +
    'Riproduzione, diffusione e uso vietati senza autorizzazione scritta dell\'autore (L. 633/1941).</footer>';

  $(".tq-author span").textContent = T.qualifica || "Formatore";
  $(".tq-area").textContent = T.etichettaArea || "";
  $("#tit").textContent = T.titolo;
  $("#sub").textContent = T.sottotitolo || "";

  var box = $("#aree");
  aree.forEach(function (a, ia) {
    var sez = el("section", "tq-card tt-area");
    var h = el("h2", "tt-area-tit");
    h.appendChild(el("span", "tt-ico", a.icona || "📘"));
    h.appendChild(el("span", "", a.titolo));
    h.appendChild(el("small", "tt-area-cnt"));
    sez.appendChild(h);
    if (a.descrizione) sez.appendChild(el("p", "tt-area-desc", a.descrizione));
    a.schede.forEach(function (s, is) {
      var id = ia + "-" + is;
      var d = el("details", "tt-scheda");
      d.id = "s" + id;
      var sm = el("summary");
      var num = el("span", "tt-num");
      var tx = el("span", "tt-sum-tx");
      tx.appendChild(el("b", "", s.titolo));
      if (s.sintesi) tx.appendChild(el("small", "", s.sintesi));
      sm.appendChild(num); sm.appendChild(tx); sm.appendChild(el("span", "tt-chev", "▾"));
      d.appendChild(sm);
      var body = el("div", "tt-body");
      body.innerHTML = s.html; /* testo scritto dall'autore nel file teoria-dati.js */
      if (s.ricorda && s.ricorda.length) {
        var r = el("div", "tt-box");
        r.appendChild(el("b", "", "📌 Da ricordare"));
        var ul = el("ul");
        s.ricorda.forEach(function (t) { ul.appendChild(el("li", "", t)); });
        r.appendChild(ul); body.appendChild(r);
      }
      var bt = el("button", "tq-btn tt-studia");
      bt.type = "button";
      bt.addEventListener("click", function () {
        studiati[id] = studiati[id] ? 0 : 1;
        if (!studiati[id]) delete studiati[id];
        salva(); aggiorna();
        if (studiati[id]) { d.open = false; d.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
      });
      body.appendChild(bt);
      d.appendChild(body);
      sez.appendChild(d);
    });
    box.appendChild(sez);
  });

  function aggiorna() {
    var n = 0, prog = 0;
    aree.forEach(function (a, ia) {
      var na = 0;
      a.schede.forEach(function (s, is) {
        var id = ia + "-" + is, ok = !!studiati[id], d = $("#s" + id);
        prog++;
        if (ok) { n++; na++; }
        d.classList.toggle("done", ok);
        $(".tt-num", d).textContent = ok ? "✓" : prog;
        var bt = $(".tt-studia", d);
        bt.textContent = ok ? "↺ Segna come da ripassare" : "✓ Segna come studiata";
        bt.classList.toggle("ghost", ok);
      });
      $(".tt-area-cnt", box.children[ia]).textContent = na + "/" + a.schede.length;
    });
    var pct = totale ? Math.round(n / totale * 100) : 0;
    $("#nStud").textContent = n;
    $("#nPct").textContent = pct + "%";
    $("#pBar").style.width = pct + "%";
    $("#fineTxt").textContent = n === totale
      ? "🎉 Hai studiato tutte le schede: sei pronto per il test!"
      : "Quando hai studiato le schede, mettiti alla prova con il test.";
  }
  aggiorna();

  function tutte(aperte) { document.querySelectorAll(".tt-scheda").forEach(function (d) { d.open = aperte; }); }
  $("#bApri").addEventListener("click", function () { tutte(true); });
  $("#bChiudi").addEventListener("click", function () { tutte(false); });
  $("#bStampa").addEventListener("click", function () { tutte(true); setTimeout(function () { window.print(); }, 100); });
})();
