/* MGX Engenharia: scripts compartilhados (lightbox, menu, e-mail, animação). */
/* ---- Lightbox ---- */
(function(){
  const thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-src]'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  if(!thumbs.length || !lightbox) return;

  let idx = 0;
  const items = thumbs.map(t => ({ src: t.dataset.src, alt: t.dataset.alt || 'Imagem' }));

  function openAt(i){
    idx = (i + items.length) % items.length;
    lbImg.src = items[idx].src;
    lbImg.alt = items[idx].alt;
    lbCaption.textContent = (idx+1) + ' / ' + items.length + ' — ' + items[idx].alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }
  function close(){
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.style.overflow='';
    lbImg.src = '';
  }
  thumbs.forEach((t,i) => t.addEventListener('click', () => openAt(i)));
  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', e => { e.stopPropagation(); openAt(idx-1); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); openAt(idx+1); });
  lightbox.addEventListener('click', e => { if(e.target === lightbox) close(); });
  window.addEventListener('keydown', e => {
    if(!lightbox.classList.contains('open')) return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowLeft') openAt(idx-1);
    if(e.key === 'ArrowRight') openAt(idx+1);
  });
})();

/* ---- Menu mobile ---- */
function toggleMenu(){
  const btn = document.getElementById('menuToggle');
  const nav = document.getElementById('navMobile');
  btn.classList.toggle('open');
  nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', btn.classList.contains('open') ? 'true' : 'false');
}
function closeMenu(){
  const btn = document.getElementById('menuToggle');
  document.getElementById('navMobile').classList.remove('open');
  btn.classList.remove('open');
  btn.setAttribute('aria-expanded','false');
}
document.addEventListener('click', function(e){
  const btn = document.getElementById('menuToggle');
  const nav = document.getElementById('navMobile');
  if(!btn.contains(e.target) && !nav.contains(e.target)) closeMenu();
});

/* ---- E-mail montado no cliente (evita coleta automática por robôs de spam) ---- */
(function(){
  const addr = 'contato' + '@' + 'mgxengenhariasi.com.br';
  document.querySelectorAll('.js-mail').forEach(function(a){ a.href = 'mailto:' + addr; });
  document.querySelectorAll('.js-mail-txt').forEach(function(t){ t.innerHTML = 'contato<wbr>@mgxengenhariasi.com.br'; }); /* revisão 28/11: quebra antes do @ no celular */
})();

var anoEl=document.getElementById('ano'); if(anoEl) anoEl.textContent = new Date().getFullYear();

/* ---- Animação de entrada ---- */
(function(){
  const els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  window.__revealReady = true;

  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    els.forEach(el => el.classList.add('in'));
    return;
  }
  els.forEach((el,i) => { el.style.transitionDelay = Math.min(i % 6, 5) * 50 + 'ms'; });

  // Revela tudo que já passou da borda inferior da tela. Uma varredura (em vez de
  // IntersectionObserver) garante que nada fique invisível quando a página pula
  // direto para uma âncora — nesse caso as seções acima nunca "entram" na tela.
  let pending = [].concat(els), queued = false;
  function sweep(){
    queued = false;
    const limit = window.innerHeight * 0.94;
    pending = pending.filter(el => {
      if(el.getBoundingClientRect().top < limit){ el.classList.add('in'); return false; }
      return true;
    });
    if(!pending.length){
      window.removeEventListener('scroll', onChange);
      window.removeEventListener('resize', onChange);
    }
  }
  function onChange(){ if(!queued){ queued = true; requestAnimationFrame(sweep); } }
  window.addEventListener('scroll', onChange, { passive:true });
  window.addEventListener('resize', onChange);
  window.addEventListener('load', onChange);
  sweep();
})();
/* Topo: vídeo do modelo em loop (depois do carregamento; versão 720 no celular). 28/11/2026, 2ª versão: sem painel de camadas.
   Botão de pausar/tocar (WCAG 2.2.2). Com "reduzir movimento" ligado no sistema, o vídeo não toca sozinho: aparece o botão "Ver animação". */
(function(){
  var v = document.querySelector('.modelo-video');
  if(!v) return;
  // computador: versão 1280; celular/tablet: versão 720 (até 1 MB). Sempre só depois do carregamento.
  var computador = matchMedia('(min-width: 861px) and (hover: hover)').matches;
  var webm = v.getAttribute(computador ? 'data-webm' : 'data-webm-720'), mp4 = v.getAttribute(computador ? 'data-mp4' : 'data-mp4-720');
  var economia = navigator.connection && navigator.connection.saveData;
  if((!webm && !mp4) || economia) return;
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var caixa = v.parentNode; if(getComputedStyle(caixa).position === 'static') caixa.style.position = 'relative';
  var b = document.createElement('button');
  b.type = 'button';
  b.style.cssText = 'position:absolute;right:12px;bottom:12px;z-index:3;padding:8px 14px;font:600 13px/1 inherit;color:#141414;background:#FFC107;border:0;border-radius:2px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.35)';
  caixa.appendChild(b);
  var ligado = false, pausado = false;
  function rotulo(){ b.textContent = !ligado ? 'Ver animação' : (pausado ? 'Tocar animação' : 'Pausar animação'); b.setAttribute('aria-label', b.textContent); }
  function toca(){ var r = v.play(); if(r && r.catch) r.catch(function(){}); }
  function liga(){
    if(ligado) return; ligado = true;
    if(webm){ var s1 = document.createElement('source'); s1.src = webm; s1.type = 'video/webm'; v.appendChild(s1); }
    if(mp4){ var s2 = document.createElement('source'); s2.src = mp4; s2.type = 'video/mp4'; v.appendChild(s2); }
    v.addEventListener('playing', function(){ v.classList.add('on'); }, {once:true});
    v.load(); toca(); rotulo();
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ if(pausado) return; if(e.isIntersecting) toca(); else v.pause(); }); }).observe(v);
    }
  }
  b.addEventListener('click', function(){
    if(!ligado){ liga(); return; }
    pausado = !pausado; if(pausado) v.pause(); else toca(); rotulo();
  });
  rotulo();
  if(reduz) return;
  if(document.readyState === 'complete') setTimeout(liga, 400);
  else window.addEventListener('load', function(){ setTimeout(liga, 400); });
})();
