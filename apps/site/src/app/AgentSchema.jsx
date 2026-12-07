// What an agent is made of, and the loop it follows: the goal, the loop and its steps, the four parts that feed
// it, the validation, the result. Inline SVG with real text, drawn twice: wide (.agent-schema-large) and
// tall for a phone (.agent-schema-haut); the container's width picks one, the other is not displayed.
// Styles: .agent-schema in style.css (the loop draws itself as it scrolls into view).

const DEFAUT = {
  titre: "De quoi est fait un agent",
  description: "Un agent tourne en boucle jusqu'à votre validation. Autour de l'IA : ses instructions, sa mémoire, ses outils.",
  but: ['Le but', 'Répondre au client qui demande où en est son dossier.'],
  boucle: ['La boucle', 'Après chaque action, il regarde le résultat.'],
  etapes: ['Lire la demande', 'Ouvrir le dossier', 'Préparer la réponse'],
  pieces: [
    ['Les instructions', 'La tâche, écrite comme vous la faites.'],
    ["L'IA", "Elle raisonne et choisit l'étape suivante."],
    ['La mémoire', 'Vos modèles de réponse et les demandes déjà traitées.'],
    ['Les outils', 'Ses accès à votre messagerie et à vos dossiers.'],
  ],
  validation: ['Votre validation', "Une personne de votre équipe relit avant l'envoi."],
  resultat: ['Le résultat', 'La réponse part chez le client.'],
};

const couper = (s, n) => s.split(' ').reduce((l, m) => {
  if (l.length && (l.at(-1) + ' ' + m).length <= n) l[l.length - 1] += ' ' + m; else l.push(m);
  return l;
}, []);
const pt = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
const f = v => +v.toFixed(1);

function Texte({ x, y, a = 'start', n = 28, bloc: [t, p] }) {
  return (
    <g textAnchor={a}>
      <text className="agent-schema-t" x={x} y={y}>{t}</text>
      <text className="agent-schema-p" x={x} y={y + 3}>{couper(p, n).map(l => <tspan key={l} x={x} dy="21">{l}</tspan>)}</text>
    </g>
  );
}
const Noeud = ({ x, y, n }) => (
  <g>
    <circle className="agent-schema-n" cx={f(x)} cy={f(y)} r="14" />
    <text className="agent-schema-c" x={f(x)} y={f(y)} dy=".36em" textAnchor="middle">{n}</text>
  </g>
);
/** a straight gold arrow, its head at the end */
function Fleche({ de: [x1, y1], a: [x2, y2] }) {
  const k = Math.atan2(y2 - y1, x2 - x1), h = (s) => `${f(x2 - 9 * Math.cos(k + s))} ${f(y2 - 9 * Math.sin(k + s))}`;
  return <path className="agent-schema-fil" d={`M${x1} ${y1}L${x2} ${y2}M${h(.5)}L${x2} ${y2}L${h(-.5)}`} />;
}
/** the loop: a grey track, the gold turn drawn over it clockwise from the top, three heads on the way, the numbered steps */
function Boucle({ cx, cy, r, angles }) {
  const sens = angles.map((a, i) => (a + (angles[(i + 1) % 3] + (i === 2 ? 360 : 0))) / 2).map(a => {
    const [x, y] = pt(cx, cy, r, a), k = (a + 90) * Math.PI / 180, h = s => `${f(x - 9 * Math.cos(k + s))} ${f(y - 9 * Math.sin(k + s))}`;
    return `M${h(.5)}L${f(x)} ${f(y)}L${h(-.5)}`;
  }).join('');
  return (
    <>
      <circle className="agent-schema-piste" cx={cx} cy={cy} r={r} />
      <path className="agent-schema-tour" pathLength="1" d={`M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - .01} ${cy - r}`} />
      <path className="agent-schema-fil" d={sens} />
      {angles.map((a, i) => { const [x, y] = pt(cx, cy, r, a); return <Noeud key={a} x={x} y={y} n={i + 1} />; })}
    </>
  );
}

function Large({ id, d }) {
  const cx = 500, cy = 320, r = 120, A = [-90, 30, 150];
  const coins = [[130, 66, 330, 132, 225], [640, 66, 670, 132, 315], [130, 500, 330, 478, 135], [640, 500, 670, 478, 45]];
  const [e2x, e2y] = pt(cx, cy, r, 30), [e3x, e3y] = pt(cx, cy, r, 150);
  return (
    <svg className="agent-schema-large" viewBox="0 0 1000 580" role="group" aria-labelledby={`${id}-lt ${id}-ld`}>
      <title id={`${id}-lt`}>{d.titre}</title>
      <desc id={`${id}-ld`}>{d.description}</desc>
      {coins.map(([, , x, y, a]) => { const [px, py] = pt(cx, cy, r + 8, a); return <path key={a} className="agent-schema-lien" d={`M${x} ${y}L${f(px)} ${f(py)}`} />; })}
      <Texte x={0} y={306} n={24} bloc={d.but} />
      <Fleche de={[262, cy]} a={[cx - r - 8, cy]} />
      <Boucle cx={cx} cy={cy} r={r} angles={A} />
      <Texte x={cx} y={cy - 22} a="middle" n={24} bloc={d.boucle} />
      <text className="agent-schema-e" x={cx} y={cy - r - 24} textAnchor="middle">{d.etapes[0]}</text>
      <text className="agent-schema-e" x={f(e2x + 24)} y={f(e2y + 6)}>{d.etapes[1]}</text>
      <text className="agent-schema-e" x={f(e3x - 24)} y={f(e3y + 6)} textAnchor="end">{d.etapes[2]}</text>
      {coins.map(([x, y], i) => <Texte key={i} x={x} y={y} n={27} bloc={d.pieces[i]} />)}
      <Fleche de={[cx + r + 8, cy]} a={[718, cy]} />
      <Noeud x={740} y={cy} n={4} />
      <Texte x={740} y={228} a="middle" n={25} bloc={d.validation} />
      <Fleche de={[762, cy]} a={[862, cy]} />
      <circle className="agent-schema-fin" cx={878} cy={cy} r="8" />
      <Texte x={878} y={366} a="middle" n={18} bloc={d.resultat} />
    </svg>
  );
}

function Haut({ id, d }) {
  const cx = 180, cy = 236, r = 110, yp = 724, pas = 86;
  return (
    <svg className="agent-schema-haut" viewBox={`0 0 360 ${yp + 4 * pas - 10}`} role="group" aria-labelledby={`${id}-ht ${id}-hd`}>
      <title id={`${id}-ht`}>{d.titre}</title>
      <desc id={`${id}-hd`}>{d.description}</desc>
      <path className="agent-schema-lien" d={`M${cx - r - 8} ${cy}H14V${yp + 3 * pas - 6}${d.pieces.map((_, i) => `M14 ${yp + i * pas - 6}H30`).join('')}`} />
      <Texte x={cx} y={24} a="middle" n={40} bloc={d.but} />
      <Fleche de={[cx, 78]} a={[cx, cy - r - 8]} />
      <Boucle cx={cx} cy={cy} r={r} angles={[-30, 90, 210]} />
      <text className="agent-schema-t" x={cx} y={cy - 34} textAnchor="middle">{d.boucle[0]}</text>
      {d.etapes.map((e, i) => (
        <text key={e} className="agent-schema-e" x={cx} y={cy - 4 + i * 24} textAnchor="middle"><tspan className="agent-schema-c">{i + 1}</tspan>{`  ${e}`}</text>
      ))}
      <text className="agent-schema-p" x={cx} y={cy + r + 14} textAnchor="middle">{couper(d.boucle[1], 40).map(l => <tspan key={l} x={cx} dy="21">{l}</tspan>)}</text>
      <Fleche de={[cx, 412]} a={[cx, 442]} />
      <Noeud x={cx} y={464} n={4} />
      <Texte x={cx} y={508} a="middle" n={40} bloc={d.validation} />
      <Fleche de={[cx, 566]} a={[cx, 596]} />
      <circle className="agent-schema-fin" cx={cx} cy={612} r="8" />
      <Texte x={cx} y={648} a="middle" n={40} bloc={d.resultat} />
      {d.pieces.map((p, i) => <Texte key={i} x={40} y={yp + i * pas} n={38} bloc={p} />)}
    </svg>
  );
}

/** every label is a prop: but, boucle, validation, resultat and each of the four pieces are [title, sentence];
    etapes are the three steps of the loop; titre and description name the drawing for screen readers */
export function AgentSchema({ id = 'agent-schema', ...props }) {
  const d = { ...DEFAUT, ...props };
  return (
    <figure className="agent-schema">
      <Large id={id} d={d} />
      <Haut id={id} d={d} />
    </figure>
  );
}
