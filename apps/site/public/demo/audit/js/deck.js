if (/[?&]integre/.test(location.search)) document.documentElement.classList.add('integre');
// Slide engine: keyboard, buttons, progress line, wheel, swipe, steps inside a slide, address #slide.step.
(function () {
  const slides = [...document.querySelectorAll('.slide')], N = slides.length, body = document.body;
  const fil = document.getElementById('fil'), ou = document.getElementById('ou'), prec = document.getElementById('prec'), suiv = document.getElementById('suiv');
  let i = -1, s = 0, scene = null, enIA = false, visible = false;

  // stagger index for lists that come in one item after the other
  for (const sel of ['.moments li', '.sommaire li', '.frise-l', '.reseau-col.entre li', '.reseau-col.sort li']) document.querySelectorAll(sel).forEach((e, k) => e.style.setProperty('--i', k));


  const rang = id => slides.findIndex(x => x.id === id);
  slides.forEach((sl, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.title = sl.dataset.titre; b.setAttribute('aria-label', (k + 1) + '. ' + sl.dataset.titre);
    if (sl.hasAttribute('data-partie')) b.className = 'partie';
    b.addEventListener('click', () => va(k, 0)); fil.appendChild(b);
  });

  const telephone = matchMedia('(max-width: 860px)');
  slides.forEach(sl => { sl.pages = Math.max(0, ...[...sl.querySelectorAll('[data-m]')].flatMap(e => e.dataset.m.split(' ').map(Number))); });
  const pages = sl => telephone.matches ? sl.pages : 0;
  // a slide with data-ia has two states, today then with AI: Next walks its pages today, then the same pages with AI,
  // so nobody leaves the slide without the second state. Once seen, Next from today goes straight on.
  const deux = sl => sl.hasAttribute('data-ia');
  const pas = sl => deux(sl) ? 2 * pages(sl) + 1 : Math.max(+sl.dataset.steps || 0, pages(sl));
  const avecIA = (sl, e) => deux(sl) && e > pages(sl);
  const vuIA = new Set();
  const bascule = id => v => { const k = rang(id); va(k, v ? pages(slides[k]) + 1 : 0); };
  const carte1 = Carte(document.getElementById('carte-1'), document.getElementById('fiche-1'), { aller: bascule('s-carte') });
  Temps.aller = bascule('s-temps');

  // on a phone a slide can be taller than the screen: an arrow over the bar says so until the reader reaches the end
  const suite = document.createElement('i'); suite.className = 'suite'; suite.setAttribute('aria-hidden', 'true');
  suite.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5.5 9.5 12 16l6.5-6.5"/></svg>'; body.appendChild(suite);
  const reste = () => { const sl = slides[i]; if (sl) body.classList.toggle('a-suite', sl.scrollHeight - sl.scrollTop - sl.clientHeight > 12); };
  slides.forEach(sl => sl.addEventListener('scroll', reste, { passive: true }));
  new ResizeObserver(reste).observe(body);
  const tailles = new ResizeObserver(reste); document.querySelectorAll('.slide > *').forEach(e => tailles.observe(e));
  new MutationObserver(() => document.querySelectorAll('[data-schema-donnees] > *').forEach(e => tailles.observe(e))).observe(document.querySelector('[data-schema-donnees]'), { childList: true });

  function compte(b) {
    const but = +b.dataset.compte, t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(but * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  function etapes(sl, change) {
    sl.querySelectorAll('[data-step]').forEach(e => e.classList.toggle('on', +e.dataset.step <= s));
    enIA = avecIA(sl, s); if (enIA) vuIA.add(sl);
    sl.dataset.ici = deux(sl) ? s % (pages(sl) + 1) : s;
    if (!change && sl.pages && telephone.matches) sl.scrollTop = 0;
    if (sl.id === 's-carte') { carte1.etat(enIA, change); if (change) carte1.arrive(); }
    if (sl.id === 's-temps') Temps.montre(enIA);
    if (sl.id === 's-annees') sl.querySelector('.annees-axe i').style.setProperty('--av', [.2, .62, 1][s]);
  }

  function va(k, e) {
    k = Math.max(0, Math.min(N - 1, k));
    const change = k !== i; i = k; const sl = slides[i]; s = Math.max(0, Math.min(pas(sl), e || 0));
    slides.forEach((x, j) => { x.classList.toggle('actif', j === i); x.classList.toggle('passe', j < i); x.inert = j !== i; });
    body.classList.toggle('sur-nuit', sl.classList.contains('nuit')); body.classList.toggle('sur-couv', i === 0);
    [...fil.children].forEach((b, j) => { b.classList.toggle('ici', j === i); b.classList.toggle('vu', j < i); });
    fil.children[i].style.setProperty('--sous', (s + 1) / (pas(sl) + 1));
    ou.textContent = (i + 1) + ' / ' + N; prec.disabled = i === 0 && s === 0; suiv.disabled = i === N - 1 && s === pas(sl);
    etapes(sl, change); reste();
    if (change) {
      sl.scrollTop = 0;
      sl.querySelectorAll('[data-compte]').forEach(compte);
      if (sl.id === 's-outil') Outil.charge();
      if (sl.id === 's-connexions') Outil.fils();
      if (sl.id === 's-donnees') sl.querySelector('[data-schema-donnees]').dataset.joue = Date.now();
      anime();
    }
    try { history.replaceState(null, '', '#' + (i + 1) + (s ? '.' + s : '')); } catch (err) { /* sandboxed frame */ }
  }
  const avance = () => {
    const sl = slides[i], dejaVu = vuIA.has(sl) && !enIA && avecIA(sl, s + 1);
    if (s < pas(sl) && !dejaVu) va(i, s + 1); else if (i < N - 1) va(i + 1, 0);
  };
  const recule = () => { if (s > 0) va(i, s - 1); else if (i > 0) va(i - 1, pas(slides[i - 1])); };

  suiv.addEventListener('click', avance); prec.addEventListener('click', recule);
  document.querySelectorAll('[data-aller]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); va(rang(a.dataset.aller), 0); }));
  addEventListener('keydown', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const k = ev.key, surBouton = ev.target.closest && ev.target.closest('button, a, [role=button]');
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !surBouton)) { ev.preventDefault(); avance(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { ev.preventDefault(); recule(); }
    else if (k === 'Home') va(0, 0);
    else if (k === 'End') va(N - 1, 0);
    else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
  });

  addEventListener('message', ev => {
    if (ev.source !== parent || ev.origin !== location.origin) return;
    if (ev.data === 'deck:suiv') avance(); else if (ev.data === 'deck:prec') recule();
  });

  // wheel: one notch, one step, unless the slide itself has to scroll
  let repos = 0, somme = 0, dansLaPage = false;
  try { dansLaPage = !!(window.frameElement && window.frameElement.closest('.demo-audit')); } catch (err) { /* cross-origin frame */ }
  addEventListener('wheel', ev => {
    if (dansLaPage && !document.fullscreenElement) return;
    const sl = slides[i], dy = ev.deltaY, f = ev.target.closest && ev.target.closest('.fiche');
    if (f && f.scrollHeight > f.clientHeight + 2) return;
    if (sl.scrollHeight > sl.clientHeight + 2) { const bas = sl.scrollTop + sl.clientHeight >= sl.scrollHeight - 2, hautS = sl.scrollTop <= 0; if (!(dy > 0 && bas) && !(dy < 0 && hautS)) return; }
    const t = performance.now(); if (t < repos) return;
    somme += dy; if (Math.abs(somme) < 40) return;
    somme > 0 ? avance() : recule(); somme = 0; repos = t + 850;
  }, { passive: true });

  // swipe
  let tx = 0, ty = 0;
  addEventListener('touchstart', ev => { tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', ev => {
    const dx = ev.changedTouches[0].clientX - tx, dy = ev.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) dx < 0 ? avance() : recule();
  }, { passive: true });

  function depuisAdresse() { const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash); va(m ? +m[1] - 1 : 0, m ? +m[2] || 0 : 0); }
  addEventListener('hashchange', depuisAdresse);
  telephone.addEventListener('change', () => { const sl = slides[i]; va(i, deux(sl) ? (enIA ? pages(sl) + 1 : 0) : Math.min(s, pas(sl))); });
  depuisAdresse();

  // back to the page the visitor came from, at the place they left it; the link's own address is the fallback
  const retour = document.querySelector('.retour');
  if (retour) retour.addEventListener('click', ev => {
    let duSite = false;
    try { duSite = new URL(document.referrer).origin === location.origin; } catch (err) { /* no referrer */ }
    if (duSite && history.length > 1) { ev.preventDefault(); history.back(); }
  });
  // the cover symbol in 3D: it plays its entrance when the reader first sees it, and only turns while it is on screen.
  // The flat symbol shows only if WebGL or modules are missing.
  const boite = document.getElementById('scene-couv');
  function anime() { if (scene) scene.actif(i === 0 && visible); }
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; anime(); }).observe(boite);
  import('./symbole3d.js').then(m => m.monter(boite)).then(api => { scene = api; anime(); }).catch(() => boite.classList.add('plat'));
})();
