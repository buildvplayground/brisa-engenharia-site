/* =========================================================================
   Brisa Engenharia · chatbot do Merlin (popup), em todas as páginas
   Carrega 700ms depois do load, ou na hora se alguém clicar num CTA de
   orçamento antes disso. O Merlin não grava cookie e o botão só abre no
   clique. Sem CSP no site, o nonce do snippet original é inerte e foi
   descartado. O app.js usa window.brisaMerlin para abrir o popup pelos CTAs.
   ========================================================================= */
(function () {
  "use strict";

  var POPUP = "https://tools.gomerlin.com.br/popup/9628ffa4-2abd-4d52-bc26-a6fa9d10638c";
  var ligado = false;
  var falhou = false;

  function carrega() {
    if (ligado) return;
    ligado = true;
    var s = document.createElement("script");
    s.src = "https://scripts.gomerlin.com.br/merlin.js";
    s.async = true;
    s.onload = function () {
      try {
        window.Merlin.Popup.initFromSource(POPUP);
      } catch (e) { falhou = true; /* o vendor mudou a API: não derruba a página */ }
    };
    s.onerror = function () { falhou = true; };
    document.head.appendChild(s);
  }

  function botao() { return document.querySelector(".merlin-button-popup"); }

  /* Chama cb(botão) quando o widget estiver no DOM, ou cb(null) se não vier
     dentro do prazo (bloqueador, rede fora, vendor fora do ar). */
  function quandoPronto(cb, prazo) {
    carrega();
    var fim = Date.now() + (prazo || 6000);
    (function espera() {
      var b = botao();
      if (b) return cb(b);
      if (falhou || Date.now() > fim) return cb(null);
      setTimeout(espera, 100);
    })();
  }

  window.brisaMerlin = { carrega: carrega, botao: botao, quandoPronto: quandoPronto };

  if (document.readyState === "complete") setTimeout(carrega, 700);
  else window.addEventListener("load", function () { setTimeout(carrega, 700); });
})();
