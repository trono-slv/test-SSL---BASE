/* =========================================================
   Pagina "Teoria" — Trono Formazione
   © Dott. Salvatore Trono — Tutti i diritti riservati.
   Riproduzione vietata (Legge 22 aprile 1941, n. 633).

   Uso: definire prima window.TEORIA = { titolo, sottotitolo, area, etichettaArea, qualifica, test: "index.html",
        capitoli: [ { titolo, sintesi, html: "<p>...</p>", ricorda: ["...", "..."] } ] }
   ========================================================= */
(function () {
  "use strict";
  var T = window.TEORIA;
  if (!T || !T.capitoli) return;
  var $ = function (s) { return document.querySelector(s); };
  var CHIAVE = "teoria-letti:" + location.pathname;
  var letti = {};
  try { letti = JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch (e) { letti = {}; }
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(letti)); } catch (e) {} }

  document.body.setAttribute("data-area", T.area || "sicurezza");
  document.title = "Teoria — " + T.titolo + " | Dott. Salvatore Trono";
  var anno = new Date().getFullYear();
  var test = T.test || "index.html";

  document.body.innerHTML =
    '<header class="tq-top"><div class="tq-top-in">' +
      '<div class="tq-logo" aria-hidden="true">ST</div>' +
      '<div class="tq-author"><b>Dott. Salvatore Trono</b><span></span></div>' +
      '<div class="tq-area"></div>' +
      '<a class="tq-home" href="' + test + '">🏠 Home</a>' +
    '</div></header>' +
    '<main class="tq-main">' +
      '<section id="vIndice"><div class="tq-card">' +
        '<p class="tt-kicker">📖 Teoria</p><h1></h1><p class="tq-sub" id="sub"></p>' +
        '<div class="tt-prog"><div class="tq-progress"><i id="pBar"></i></div><span id="pTxt"></span></div>' +
        '<ul class="tt-toc" id="toc"></ul>' +
        '<a class="tq-btn tq-mt" href="' + test + '" style="margin-top:18px">✍️ Vai al test</a>' +
      '</div></section>' +
      '<section id="vCap" class="hidden"><div class="tq-card">' +
        '<p class="tt-kicker" id="cKick"></p><h1 id="cTit"></h1>' +
        '<div class="tt-body" id="cBody"></div>' +
        '<div class="tt-nav"><a class="tq-btn ghost" id="cPrev">← Precedente</a><a class="tq-btn" id="cNext">Successivo →</a></div>' +
        '<button class="tq-btn ghost tq-mt" id="cIndice" type="button">☰ Indice dei capitoli</button>' +
      '</div></section>' +
    '</main>' +
    '<footer class="tq-foot">© ' + anno + ' <b>Dott. Salvatore Trono</b> — Tutti i diritti riservati.<br>' +
    'Riproduzione, diffusione e uso vietati senza autorizzazione scritta dell\'autore (L. 633/1941).</footer>';

  $(".tq-author span").textContent = T.qualifica || "Formatore";
  $(".tq-area").textContent = T.etichettaArea || "";
  $("#vIndice h1").textContent = T.titolo;
  $("#sub").textContent = T.sottotitolo || "";

  function indice() {
    var toc = $("#toc"); toc.innerHTML = "";
    var n = 0;
    T.capitoli.forEach(function (c, k) {
      if (letti[k]) n++;
      var li = document.createElement("li");
      if (letti[k]) li.className = "done";
      var a = document.createElement("a");
      a.href = "#cap-" + (k + 1);
      a.innerHTML = '<span class="tt-num"></span><span><b></b><small></small></span>';
      a.querySelector(".tt-num").textContent = letti[k] ? "✓" : (k + 1);
      a.querySelector("b").textContent = c.titolo;
      a.querySelector("small").textContent = c.sintesi || "";
      li.appendChild(a); toc.appendChild(li);
    });
    $("#pBar").style.width = (n / T.capitoli.length * 100) + "%";
    $("#pTxt").textContent = n + " di " + T.capitoli.length + " capitoli letti";
  }

  function capitolo(k) {
    var c = T.capitoli[k];
    letti[k] = 1; salva();
    $("#cKick").textContent = "Capitolo " + (k + 1) + " di " + T.capitoli.length;
    $("#cTit").textContent = c.titolo;
    var body = $("#cBody");
    body.innerHTML = c.html; /* contenuto scritto dall'autore nel file teoria-dati.js */
    if (c.ricorda && c.ricorda.length) {
      var box = document.createElement("div"); box.className = "tt-box";
      var b = document.createElement("b"); b.textContent = "📌 Da ricordare"; box.appendChild(b);
      var ul = document.createElement("ul");
      c.ricorda.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
      box.appendChild(ul); body.appendChild(box);
    }
    var prev = $("#cPrev"), next = $("#cNext");
    prev.href = "#cap-" + k; prev.setAttribute("aria-disabled", k === 0 ? "true" : "false");
    if (k < T.capitoli.length - 1) { next.href = "#cap-" + (k + 2); next.textContent = "Successivo →"; }
    else { next.href = test; next.textContent = "✍️ Vai al test"; }
  }

  function percorso() {
    var m = /^#cap-(\d+)$/.exec(location.hash);
    var k = m ? +m[1] - 1 : -1;
    var cap = k >= 0 && k < T.capitoli.length;
    $("#vIndice").classList.toggle("hidden", cap);
    $("#vCap").classList.toggle("hidden", !cap);
    if (cap) capitolo(k); else indice();
    window.scrollTo(0, 0);
  }
  $("#cIndice").addEventListener("click", function () { location.hash = ""; });
  window.addEventListener("hashchange", percorso);
  percorso();
})();
