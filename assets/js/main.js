/* Oikos Travel — interações base */
(function(){
  var hdr = document.querySelector('.hdr');
  var onScroll = function(){
    if(window.scrollY > 40){ hdr && hdr.classList.add('scrolled'); }
    else { hdr && hdr.classList.remove('scrolled'); }
  };
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  // menu mobile
  var tog = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.hdr nav');
  if(tog && nav){
    tog.addEventListener('click', function(){ nav.classList.toggle('open'); });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ nav.classList.remove('open'); });
    });
  }

  // reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:.14, rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){
      var idx=0, n=el;
      while(n && (n=n.previousElementSibling)){ if(n.classList && n.classList.contains('reveal')) idx++; }
      if(idx>6) idx=6;
      el.style.transitionDelay = (idx*70)+'ms';
      io.observe(el);
    });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  // filtro de grupos por continente
  var filters = document.querySelectorAll('.filter');
  var rows = document.querySelectorAll('.grow');
  if(filters.length && rows.length){
    filters.forEach(function(f){
      f.addEventListener('click', function(){
        filters.forEach(function(x){ x.setAttribute('aria-pressed','false'); });
        f.setAttribute('aria-pressed','true');
        var c = f.dataset.cont;
        rows.forEach(function(r){
          var show = (c==='todos') || (r.dataset.cont||'').split(' ').indexOf(c)>-1;
          r.classList.toggle('hide', !show);
        });
      });
    });
  }

  // explorador de biomas
  var btabs = document.querySelectorAll('.bioma-tab');
  var panes = document.querySelectorAll('.bioma-pane');
  if(btabs.length){
    btabs.forEach(function(t){
      t.addEventListener('click', function(){
        btabs.forEach(function(x){ x.setAttribute('aria-selected','false'); });
        t.setAttribute('aria-selected','true');
        var id = t.dataset.bioma;
        panes.forEach(function(p){ p.classList.toggle('show', p.dataset.bioma===id); });
      });
    });
  }

  // autoplay de vídeos de card quando visíveis (quando existirem)
  var vids = document.querySelectorAll('video.card-vid');
  if(vids.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var vo = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var v = e.target;
        if(e.isIntersecting){
          if(v.dataset.src && !v.src){ v.src = v.dataset.src; }
          v.play && v.play().catch(function(){});
        } else { v.pause && v.pause(); }
      });
    }, {threshold:.35});
    vids.forEach(function(v){ vo.observe(v); });
  }
})();

/* Oikos — contadores animados + pop-up de qualificação */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* contadores nos .fact b (apenas números puros) */
  function countUp(el){
    var target = parseInt(el.getAttribute('data-n'),10);
    if(reduce){ el.textContent = target + (el.getAttribute('data-suf')||''); return; }
    var suf = el.getAttribute('data-suf')||'', dur=1100, t0=null;
    function step(ts){ if(!t0)t0=ts; var p=Math.min((ts-t0)/dur,1);
      var val=Math.round((1-Math.pow(1-p,3))*target);
      el.textContent = val + suf; if(p<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  document.querySelectorAll('.facts').forEach(function(box){
    box.querySelectorAll('.fact b').forEach(function(b){
      var m = (b.textContent||'').trim().match(/^(\d+)(.*)$/);
      if(m){ b.setAttribute('data-n',m[1]); b.setAttribute('data-suf',m[2]||''); b.textContent='0'+(m[2]||''); }
    });
    var fire=function(){ box.querySelectorAll('.fact b[data-n]').forEach(countUp); };
    if('IntersectionObserver' in window){
      var o=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ fire(); o.unobserve(box);} });},{threshold:.3});
      o.observe(box);
      requestAnimationFrame(function(){ var r=box.getBoundingClientRect();
        if(r.top<(window.innerHeight||800)*.95 && r.bottom>0){ fire(); o.unobserve(box); } });
    } else { fire(); }
  });

  /* pop-up de qualificação */
  var openers = document.querySelectorAll('[data-qualify]');
  if(!openers.length) return;
  var WA='553132835777';
  var cfg=window.OIKOS_QUALIFY||{label:'Biomas do Brasil · 2027',field:'Expedição de interesse',
    options:['Mata Atlântica','Amazônia','Cerrado','Pantanal','Caatinga','Pampa']};
  var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');};
  var ov=document.createElement('div'); ov.className='modal-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.innerHTML='<div class="modal">'+
    '<button class="mclose" type="button" aria-label="Fechar">&times;</button>'+
    '<div class="keyb">'+esc(cfg.label)+'</div>'+
    '<h3>Receba o roteiro completo</h3>'+
    '<p class="sub">Deixe seus dados e um consultor da Oikos envia o roteiro detalhado, as datas e as condições.</p>'+
    '<form novalidate>'+
      '<label>Nome</label><input name="nome" autocomplete="name" placeholder="Como podemos te chamar">'+
      '<label>WhatsApp</label><input name="tel" inputmode="tel" autocomplete="tel" placeholder="(31) 9 9999-9999">'+
      '<label>'+esc(cfg.field||'Interesse')+'</label><select name="exp">'+
        cfg.options.map(function(e){return '<option>'+esc(e)+'</option>';}).join('')+
        '<option>Ainda não decidi</option></select>'+
      '<div class="merr">Por favor, preencha seu nome e WhatsApp.</div>'+
      '<button class="btn btn-wa" type="submit">Quero receber o roteiro</button>'+
      '<p class="mnote">Retornamos em horário comercial. Seus dados não são compartilhados.</p>'+
    '</form></div>';
  document.body.appendChild(ov);
  var sel=ov.querySelector('select[name=exp]'), err=ov.querySelector('.merr'),
      form=ov.querySelector('form'), inpNome=ov.querySelector('input[name=nome]');
  function open(exp){ if(exp){ var found=false,i;
      for(i=0;i<sel.options.length;i++){ if(sel.options[i].value===exp){sel.selectedIndex=i;found=true;break;} }
      if(!found){ var o=document.createElement('option'); o.text=exp; sel.add(o,0); sel.selectedIndex=0; } }
    ov.classList.add('open'); document.body.style.overflow='hidden'; setTimeout(function(){inpNome.focus();},80); }
  function close(){ ov.classList.remove('open'); document.body.style.overflow=''; err.classList.remove('show'); }
  openers.forEach(function(b){ b.addEventListener('click', function(ev){ ev.preventDefault(); open(b.getAttribute('data-exp')); }); });
  ov.querySelector('.mclose').addEventListener('click', close);
  ov.addEventListener('click', function(e){ if(e.target===ov) close(); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && ov.classList.contains('open')) close(); });
  form.addEventListener('submit', function(e){ e.preventDefault();
    var nome=form.nome.value.trim(), tel=form.tel.value.trim(), exp=sel.value;
    if(nome.length<2 || tel.replace(/\D/g,'').length<8){ err.classList.add('show'); return; }
    var msg='Olá! Meu nome é '+nome+'. Tenho interesse em '+exp+' ('+cfg.label+'). Meu WhatsApp: '+tel+'. Podem me enviar o roteiro completo?';
    window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg),'_blank','noopener'); close();
  });
})();

/* Oikos — barra de progresso de leitura (cor da seção/bioma) */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var bar=document.createElement('div');bar.className='readbar';document.body.appendChild(bar);
  var upd=function(){var h=document.documentElement;var max=h.scrollHeight-h.clientHeight;
    bar.style.width=(max>0?(h.scrollTop/max*100):0)+'%';};
  upd();addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
})();

/* Oikos — travessia (rota que se desenha), parallax e formulário visível */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* travessia dos biomas */
  var jr=document.querySelector('.journey');
  if(jr){
    var fill=jr.querySelector('.jfill'), stops=jr.querySelectorAll('.stop');
    function jupd(){
      var r=jr.getBoundingClientRect(), vh=window.innerHeight||800, line=vh*0.62;
      var prog=(line-r.top)/r.height; prog=Math.max(0,Math.min(1,prog));
      fill.style.height=(prog*100)+'%';
      stops.forEach(function(s){ var n=s.querySelector('.node').getBoundingClientRect(); s.classList.toggle('on', n.top<line); });
    }
    jupd(); addEventListener('scroll',jupd,{passive:true}); addEventListener('resize',jupd);
  }

  /* parallax em camadas */
  if(!reduce){
    var pax=document.querySelectorAll('[data-parallax]');
    if(pax.length){
      var pupd=function(){ pax.forEach(function(el){
        var f=parseFloat(el.getAttribute('data-parallax'))||0.15;
        var host=el.closest('section')||el.parentElement, r=host.getBoundingClientRect();
        el.style.transform='translate3d(0,'+(-r.top*f)+'px,0)';
      }); };
      pupd(); addEventListener('scroll',pupd,{passive:true}); addEventListener('resize',pupd);
    }
  }

  /* formulário de pré-qualificação visível (.qform) */
  var WA='553132835777';
  document.querySelectorAll('form.qform').forEach(function(form){
    var err=form.querySelector('.merr'), coll=form.getAttribute('data-collection')||'Oikos 2027';
    var exLabel=form.getAttribute('data-extra-label')||'Pretendo viajar';
    form.addEventListener('submit', function(e){ e.preventDefault();
      var nome=(form.nome&&form.nome.value||'').trim(), tel=(form.tel&&form.tel.value||'').trim(),
          exp=form.exp?form.exp.value:'';
      var exSel=form.querySelector('select[name=extra], select[name=quando]');
      var exVal=exSel?exSel.value:'';
      if(nome.length<2 || tel.replace(/\D/g,'').length<8){ if(err)err.classList.add('show'); return; }
      var msg='Olá! Meu nome é '+nome+'. Tenho interesse em '+exp+' ('+coll+').'+
              (exVal?' '+exLabel+': '+exVal+'.':'')+' Meu WhatsApp: '+tel+'. Podem me enviar o roteiro completo?';
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg),'_blank','noopener');
      form.reset(); if(err)err.classList.remove('show');
    });
  });

  /* roteiro que se desenha (.rot) — linha na cor da etapa/trilha */
  document.querySelectorAll('.rot').forEach(function(rot){
    var days=rot.querySelectorAll('.day'); if(days.length<2) return;
    rot.classList.add('rot-draw');
    var track=document.createElement('div'); track.className='rottrack';
    var fill=document.createElement('div'); fill.className='rotfill';
    rot.appendChild(track); rot.appendChild(fill);
    function pos(){
      var rr=rot.getBoundingClientRect();
      var f=days[0].querySelector('.day-n').getBoundingClientRect();
      var l=days[days.length-1].querySelector('.day-n').getBoundingClientRect();
      var top=(f.top-rr.top)+f.height/2;
      var h=(l.top-rr.top)+l.height/2-top;
      track.style.top=fill.style.top=top+'px'; track.style.height=h+'px';
      var line=(window.innerHeight||800)*0.62;
      var prog=(line-(rr.top+top))/h; prog=Math.max(0,Math.min(1,prog));
      fill.style.height=(prog*h)+'px';
      days.forEach(function(d){ var n=d.querySelector('.day-n').getBoundingClientRect(); d.classList.toggle('on', n.top<line); });
    }
    pos(); addEventListener('scroll',pos,{passive:true}); addEventListener('resize',pos);
  });
})();
