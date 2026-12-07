// Bars, slope chart and priority grid. Data: js/data.js (all invented).
(function () {
  const D = window.FICTIF, NS = 'http://www.w3.org/2000/svg';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // 5. hours per week, per task
  const barres = document.getElementById('barres'), max = Math.max(...D.temps.map(t => t.h));
  barres.innerHTML = D.temps.map((t, i) => `<div class="${t.pese ? 'pese' : ''}" style="--i:${i}"><span>${esc(t.t)}<small>${t.qui}</small></span><p><i style="--p:${t.h / max}"></i><b>${t.h} h</b></p></div>`).join('');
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
  bTemps.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) montre(b.dataset.v === '1'); });
  montre(false);

  // 6. what the manager put first, what the teams named
  const pentes = document.getElementById('pentes');
  const court = { "Les appels d'offres": "Appels d'offres", 'Le planning des missions': 'Planning', 'La mise en forme des rapports': 'Rapports', 'La saisie des temps': 'Temps', 'Les comptes rendus': 'Comptes rendus' };
  function dessinePentes() {
    const W = pentes.clientWidth, H = pentes.clientHeight; if (!W || !H) return;
    const etroit = W < 620, n = D.priorites.direction.length, haut = 44, pas = (H - haut - 14) / (n - 1);
    const xg = etroit ? 132 : 330, xd = W - (etroit ? 150 : 400), y = i => haut + 6 + i * pas;
    const nom = t => etroit ? court[t] : t;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="L'ordre des sujets pour la direction et pour les équipes"><text class="tete" x="0" y="14">Votre ordre</text><g class="${pentes.dataset.on ? 'on' : ''}">`;
    D.priorites.direction.forEach((t, i) => {
      const j = D.priorites.equipes.findIndex(e => e.t === t), fort = j === 0, l = Math.hypot(xd - xg, y(j) - y(i)) * 1.3;
      s += `<text class="rang" x="0" y="${y(i) + 5}">${i + 1}</text><text x="${etroit ? 18 : 28}" y="${y(i) + 5}" ${fort ? 'font-weight="600"' : ''}>${esc(nom(t))}</text><circle class="${fort ? 'fort' : ''}" cx="${xg}" cy="${y(i)}" r="5"/>`;
      s += `<path class="${fort ? 'fort' : ''}" style="--l:${l.toFixed(0)};--i:${i}" d="M${xg} ${y(i)}C${(xg + xd) / 2} ${y(i)} ${(xg + xd) / 2} ${y(j)} ${xd} ${y(j)}"/>`;
    });
    s += `<g class="droite"><text class="tete" x="${xd}" y="14">L'ordre de vos équipes</text>`;
    D.priorites.equipes.forEach((e, j) => {
      const fort = j === 0;
      s += `<circle class="${fort ? 'fort' : ''}" cx="${xd}" cy="${y(j)}" r="5"/><text x="${xd + 16}" y="${y(j) + (etroit ? -2 : 5)}" ${fort ? 'font-weight="600"' : ''}>${esc(nom(e.t))}</text><text class="nb" x="${etroit ? xd + 16 : W}" y="${y(j) + (etroit ? 15 : 5)}" text-anchor="${etroit ? 'start' : 'end'}">${e.n} personne${e.n > 1 ? 's' : ''}</text>`;
    });
    pentes.innerHTML = s + '</g></g></svg>';
  }
  window.Pentes = { on(v) { if (v) pentes.dataset.on = 1; else delete pentes.dataset.on; const g = pentes.querySelector('svg > g'); if (g) g.classList.toggle('on', v); }, dessine: dessinePentes };
  new ResizeObserver(dessinePentes).observe(pentes);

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
