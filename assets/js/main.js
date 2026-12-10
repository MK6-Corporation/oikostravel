/* Oikos Travel · Lista de espera 2027
   Configuração (Pixel, WhatsApp, Apps Script) fica em assets/js/config.js */
(function () {
  'use strict';
  var C = window.OIKOS || {};
  var CAMPANHA = 'Grupos 2027 - Lista de espera';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- topo sólido ao rolar ---------- */
  var topbar = $('.topbar');
  var onScroll = function () { topbar.classList.toggle('solid', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- animação de entrada ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e, i) {
        if (e.isIntersecting) { setTimeout(function () { e.target.classList.add('in'); }, i * 90); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Pixel: ViewContent quando as experiências aparecem ---------- */
  var vcSent = false, exp = $('#experiencias');
  if (exp && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es, obs) {
      if (es[0].isIntersecting && !vcSent) { vcSent = true; track('ViewContent', { content_name: CAMPANHA }); obs.disconnect(); }
    }, { threshold: 0.25 }).observe(exp);
  }

  /* ---------- WhatsApp flutuante (evento Contact) ---------- */
  var waBase = 'https://wa.me/' + (C.WHATSAPP || '');
  var wa = $('#waFloat');
  wa.href = waBase + '?text=' + encodeURIComponent('Olá! Vi as viagens em grupo 2027 da Oikos e quero saber mais.');
  wa.addEventListener('click', function () { track('Contact', { content_name: CAMPANHA }); });

  /* ---------- UTMs e fbclid ---------- */
  var form = $('#leadForm');
  var qs = new URLSearchParams(location.search);
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) {
    var v = qs.get(k) || sessionStorage.getItem(k) || '';
    if (qs.get(k)) sessionStorage.setItem(k, v);
    form.elements[k].value = v;
  });
  form.elements.pagina.value = location.href.split('#')[0];

  /* ---------- pop-up do formulário ---------- */
  var modal = $('#formModal'), lastFocus = null;
  function openForm(trip) {
    if (trip) { var cb = $('input[name="experiencias"][value="' + trip + '"]'); if (cb) cb.checked = true; }
    updateVisto();
    lastFocus = document.activeElement;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-open');
    goTo(1); start();
    var dlg = modal.querySelector('.modal-dialog'); if (dlg) dlg.scrollTop = 0;
    setTimeout(function () { var f = modal.querySelector('.fstep.is-active .opt, .fstep.is-active input'); if (f && f.focus) try { f.focus(); } catch (e) {} }, 80);
  }
  function closeForm() {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-open-form]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openForm(b.getAttribute('data-pick')); });
  });
  $$('[data-close-form]').forEach(function (b) { b.addEventListener('click', closeForm); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeForm(); });

  /* ---------- formulário em passos ---------- */
  var steps = $$('.fstep'), total = steps.length, cur = 1, started = false;
  var btnNext = $('#btnNext'), btnBack = $('#btnBack'), btnSubmit = $('#btnSubmit');

  form.addEventListener('focusin', start); form.addEventListener('change', start);
  function start() { if (!started) { started = true; track('InitiateCheckout', { content_name: CAMPANHA }); } }

  function goTo(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
    $('#progressBar').style.width = (n / total * 100) + '%';
    $('#stepLabel').textContent = 'Passo ' + n + ' de ' + total;
    btnBack.hidden = n === 1; btnNext.hidden = n === total; btnSubmit.hidden = n !== total;
  }

  function val(name) {
    var els = form.elements[name]; if (!els) return '';
    if (els.length !== undefined && els.tagName !== 'SELECT') {
      return $$('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; }).join(', ');
    }
    return els.type === 'checkbox' ? (els.checked ? els.value : '') : els.value.trim();
  }
  function showErr(name, bad) { var e = $('[data-err="' + name + '"]', form); if (e) e.classList.toggle('show', bad); return !bad; }

  function validate(n) {
    var ok = true;
    if (n === 1) ok = showErr('experiencias', !val('experiencias'));
    if (n === 2) ['pessoas', 'companhia', 'passaporte'].forEach(function (f) { ok = showErr(f, !val(f)) && ok; });
    if (n === 3) ['investimento', 'pagamento', 'prazo'].forEach(function (f) { ok = showErr(f, !val(f)) && ok; });
    if (n === 4) {
      ok = showErr('nome', val('nome').length < 3) && ok;
      ok = showErr('whatsapp', val('whatsapp').replace(/\D/g, '').length < 10) && ok;
      ok = showErr('email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) && ok;
      ok = showErr('lgpd', !form.elements.lgpd.checked) && ok;
    }
    if (!ok) { var first = $('.err.show', form); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return ok;
  }

  btnNext.addEventListener('click', function () { if (validate(cur)) { goTo(cur + 1); var dlg = form.closest('.modal-dialog'); if (dlg) dlg.scrollTo({ top: 0, behavior: 'smooth' }); } });
  btnBack.addEventListener('click', function () { goTo(cur - 1); });
  form.addEventListener('change', function (e) { if (e.target.name) showErr(e.target.name, false); });

  /* visto americano só aparece se marcou EUA */
  function updateVisto() { $('#vistoEua').hidden = !$('input[value="EUA: Rota da Música Americana"]', form).checked; }
  $$('input[name="experiencias"]', form).forEach(function (i) { i.addEventListener('change', updateVisto); });

  /* máscara simples de telefone */
  form.elements.whatsapp.addEventListener('input', function (e) {
    var d = e.target.value.replace(/\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4)
      : d.length > 2 ? '(' + d.slice(0, 2) + ') ' + d.slice(2) : d;
  });

  /* perfil do lead: A (quente), B (morno), C (frio) */
  function perfil() {
    var inv = +(($('input[name="investimento"]:checked', form) || {}).dataset || {}).score || 0;
    var pz = +(($('input[name="prazo"]:checked', form) || {}).dataset || {}).score || 0;
    var pass = val('passaporte') === 'Sim, válido' ? 1 : 0;
    var s = inv + pz + pass;
    return s >= 6 ? 'A - quente' : s >= 4 ? 'B - morno' : 'C - frio';
  }

  /* ---------- envio ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.elements.website.value) return;              // anti-spam
    for (var i = 1; i <= total; i++) { if (!validate(i)) { goTo(i); return; } }
    form.elements.perfil_lead.value = perfil();

    var msg = [
      'Olá! Quero entrar na *lista de espera 2027* da Oikos.',
      '',
      '*Nome:* ' + val('nome'),
      '*Experiências:* ' + val('experiencias'),
      '*Pessoas:* ' + val('pessoas') + ' (' + val('companhia') + ')',
      '*Investimento por pessoa:* ' + val('investimento'),
      '*Pagamento:* ' + val('pagamento'),
      '*Decisão:* ' + val('prazo'),
      '*Passaporte:* ' + val('passaporte') + (val('visto_eua') ? ' | Visto EUA: ' + val('visto_eua') : ''),
      '*Cidade:* ' + (val('cidade') || '-')
    ].join('\n');
    var waUrl = waBase + '?text=' + encodeURIComponent(msg);
    sessionStorage.setItem('oikos_wa', waUrl);

    var leadId = 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    sessionStorage.setItem('oikos_lead_id', leadId);
    sessionStorage.setItem('oikos_lead_cat', val('experiencias'));
    if (window.fbq) fbq('track', 'Lead', { content_name: CAMPANHA, content_category: val('experiencias') }, { eventID: leadId });
    btnSubmit.disabled = true; $('#formStatus').textContent = 'Enviando…';

    var modo = C.DESTINO_FORM || 'ambos';
    var usaSheets = (modo === 'sheets' || modo === 'ambos') && C.APPS_SCRIPT_URL;
    var foi = false;
    var fim = function () {
      if (foi) return; foi = true;
      if (modo === 'whatsapp' || !C.APPS_SCRIPT_URL) { location.href = waUrl; }
      else { location.href = 'obrigado.html'; }
    };
    if (usaSheets) {
      fetch(C.APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: new FormData(form) })
        .then(fim, fim);
      setTimeout(fim, 5000);
    } else { fim(); }
  });

  goTo(1);
})();

/* ===== Vídeos dos destinos (hover no desktop, autoplay ao rolar no mobile) ===== */
(function () {
  var cards = document.querySelectorAll('.card-img.has-video');
  if (!cards.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load(v) {
    if (!v.getAttribute('src') && v.dataset.src) v.setAttribute('src', v.dataset.src);
  }
  function play(box) {
    var v = box.querySelector('.card-vid'); if (!v) return;
    load(v); box.classList.add('playing');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function stop(box) {
    var v = box.querySelector('.card-vid'); if (!v) return;
    box.classList.remove('playing');
    try { v.pause(); } catch (e) {}
  }

  if (reduce) return; // mantém só o poster

  // Toca automaticamente quando o card aparece na tela (desktop e celular),
  // e pausa quando sai — evita 6 vídeos rodando ao mesmo tempo.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio >= 0.35) play(en.target);
        else stop(en.target);
      });
    }, { threshold: [0, 0.35, 0.6] });
    cards.forEach(function (box) { io.observe(box); });
  } else {
    // Sem IntersectionObserver: toca todos
    cards.forEach(play);
  }
})();
