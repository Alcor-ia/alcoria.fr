// Bars, the manager's rankings against the survey, and the priority grid. Data: js/data.js (all invented).
(function () {
  const D = window.FICTIF, NS = 'http://www.w3.org/2000/svg';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // 5. hours per week, per task
  const barres = document.getElementById('barres'), max = Math.max(...D.temps.map(t => t.h));
  barres.innerHTML = D.temps.map((t, i) => `<div class="${t.pese ? 'pese' : ''}" style="--i:${i}"><span>${esc(t.t)}</span><p><i style="--p:${t.h / max}"></i><b>${t.h} h</b></p></div>`).join('');
  const total = v => D.temps.reduce((s, t) => s + t[v], 0);
  const bTemps = document.getElementById('b-temps'), cTemps = document.getElementById('c-temps');
  const montre = ia => {
    bTemps.classList.toggle('ia', ia);
    barres.classList.toggle('t-ia', ia);
    bTemps.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === +ia)));
    barres.querySelectorAll(':scope > div').forEach((d, i) => {
      const t = D.temps[i], h = ia ? t.ia : t.h;
      d.querySelector('i').style.setProperty('--p', h / max);
      d.querySelector('b').textContent = `${h} h`;
      d.classList.toggle('reduit', ia && t.ia < t.h);
    });
    cTemps.innerHTML = ia ? `<b>${total('ia')} h</b> par semaine au lieu de ${total('h')}, estimation` : `<b>${total('h')} h</b> par semaine pour ces tâches`;
  };
  // aller: set by the deck, so that the switch and the Next button move through the same two steps
  const Temps = window.Temps = { montre, aller: null };
  bTemps.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) (Temps.aller || montre)(b.dataset.v === '1'); });
  montre(false);

  // 6. where the manager thinks the time goes, where she wants it to go, and what the survey says
  const P = D.priorites, maxR = Math.max(...P.releves.map(r => r.h)), ia = new Set(P.releves.filter(r => r.ia).map(r => r.t));
  const rangs = (l, f) => `<ol>${l.map((x, i) => f(x, i)).join('')}</ol>`;
  const rang = (t, i) => `<li class="${ia.has(t) ? 'ia' : ''}" style="--i:${i}"><b>${i + 1}</b><span>${esc(t)}</span></li>`;
  document.getElementById('rang-pense').innerHTML = rangs(P.pense, rang);
  document.getElementById('rang-voulu').innerHTML = rangs(P.voulu, rang);
  document.getElementById('rang-releves').innerHTML = rangs(P.releves, (r, i) => `<li class="${r.ia ? 'ia' : ''}" style="--i:${i};--p:${r.h / maxR}"><b>${i + 1}</b><span>${esc(r.t)}</span><em>${r.h} h</em><i></i></li>`);
  document.getElementById('rang-ia').innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#alc"/></svg><span><b>${P.releves.reduce((a, r) => a + (r.ia ? r.h : 0), 0)} h</b> que personne n'aime faire. L'IA commence ici.</span>`;

  // 9. effort and hours
  const m = document.getElementById('matrice'), fm = document.getElementById('fiche-matrice');
  m.innerHTML = `<span class="m-axe x"><span>Simple à mettre en place</span><span>Long à mettre en place</span></span>
    <span class="m-axe y"><span>Peu d'heures</span><span>Beaucoup d'heures</span></span>
    <span class="m-coin hg">À lancer d'abord</span><span class="m-coin hd">À construire</span><span class="m-coin bg">Si vous avez le temps</span><span class="m-coin bd">Plus tard</span>`
    + D.matrice.map((p, i) => `<button type="button" class="m-pt${p.fort ? ' fort' : ''}" data-id="${p.id}" style="--x:${p.x};--y:${p.y};--i:${i}" aria-label="${esc(p.t)}">${p.id}</button><span class="m-nom${p.x > .6 ? ' g' : ''}" style="--x:${p.x};--y:${p.y};--i:${i}">${esc(p.t)}</span>`).join('');
  function choisir(id) {
    const p = D.matrice.find(x => x.id === id);
    m.querySelectorAll('.m-pt').forEach(b => b.classList.toggle('choisi', b.dataset.id === id));
    fm.innerHTML = `<p class="ordre">${p.ordre}</p><h3>${esc(p.t)}</h3><p>${esc(p.txt)}</p><p class="heures">${p.h} concernées</p>
      <ul class="liste-m">${D.matrice.map(x => `<li data-id="${x.id}" class="${x.id === id ? 'choisi' : ''}"><b>${x.id}</b><span>${esc(x.t)}</span><em>${x.h.replace(' par semaine', '')}</em></li>`).join('')}</ul>`;
    fm.querySelectorAll('li').forEach(li => li.addEventListener('click', () => choisir(li.dataset.id)));
  }
  m.querySelectorAll('.m-pt').forEach(b => b.addEventListener('click', () => choisir(b.dataset.id)));
  choisir('A');
})();
