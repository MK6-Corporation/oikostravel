/* Animações — GSAP + ScrollTrigger (arquivos locais em assets/js/vendor).
   Direção: discreto e elegante. Scroll nativo (sem inércia), entradas suaves de fade/subida.
   Se os arquivos não carregarem ou o usuário preferir menos movimento, o site aparece estático. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap; gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('gsap-on');
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EASE = 'power3.out';

  /* quebra só o H1 do hero em palavras, para a subida com máscara */
  function splitWords(el) {
    if (!el) return;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var i = document.createElement('span'); i.textContent = part; w.appendChild(i); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
  }
  splitWords(document.querySelector('.hero h1'));

  /* HERO — entrada única, calma e orquestrada */
  var tl = gsap.timeline({ defaults: { ease: EASE } });
  tl.from('.hero .kicker', { y: 14, opacity: 0, duration: .6 }, .15)
    .from('.hero h1 .w > span', { yPercent: 105, opacity: 0, duration: .9, stagger: .07, ease: 'power4.out' }, '-=.35')
    .from('.hero .lead', { y: 16, opacity: 0, duration: .7 }, '-=.5')
    .from('.hero-cta > *', { y: 14, opacity: 0, duration: .6, stagger: .08 }, '-=.4')
    .from('.hero-stats li', { y: 14, opacity: 0, duration: .55, stagger: .07 }, '-=.35');

  /* contadores (sobem junto com o hero) */
  $$('[data-count]').forEach(function (el) {
    var o = { v: 0 }, end = +el.dataset.count;
    gsap.to(o, { v: end, duration: 1.2, delay: 1, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
  });

  /* helper de revelação suave ao entrar na tela */
  function reveal(sel, opts) {
    opts = opts || {};
    $$(sel).forEach(function (el) {
      gsap.from(el, {
        y: opts.y == null ? 22 : opts.y, opacity: 0,
        duration: opts.d || .7, ease: EASE,
        scrollTrigger: { trigger: opts.trigger ? el.closest(opts.trigger) || el : el, start: opts.start || 'top 86%' }
      });
    });
  }
  /* grupos com leve defasagem */
  function revealGroup(containerSel, childSel, opts) {
    opts = opts || {};
    $$(containerSel).forEach(function (c) {
      gsap.from($$(childSel, c), {
        y: opts.y == null ? 26 : opts.y, opacity: 0,
        duration: opts.d || .7, ease: EASE, stagger: opts.s || .1,
        scrollTrigger: { trigger: c, start: opts.start || 'top 84%' }
      });
    });
  }

  /* títulos e textos de seção */
  reveal('.eyebrow', { y: 14, d: .6 });
  reveal('.h2', { y: 20 });
  reveal('.sub', { y: 16, d: .6 });

  /* cartões das experiências — subida suave em sequência, sem cortina nem zoom */
  revealGroup('.grid', '.card', { y: 28, s: .09, start: 'top 85%' });

  /* como funciona / diferenciais */
  revealGroup('.steps', 'li', { y: 26, s: .1 });
  revealGroup('.why', ':scope > div', { y: 20, s: .08 });

  /* sobre a Oikos */
  reveal('.about-img', { y: 28, d: .8 });
  revealGroup('.about-facts', 'li', { y: 16, s: .08 });

  /* checklist da faixa de chamada */
  revealGroup('.checks', 'li', { y: 14, s: .08 });

  /* dúvidas */
  revealGroup('.faq', 'details', { y: 18, s: .06 });

  /* CTA final */
  revealGroup('.final-inner', ':scope > *', { y: 22, s: .1, start: 'top 75%' });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
