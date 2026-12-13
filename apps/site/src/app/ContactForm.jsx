// The contact form. Rendered to HTML at build time, made interactive by js/contact.js once the
// section comes near. It posts to api/contact (apps/worker on Cloudflare, which mails contact@alcoria.fr).
// Without that server (the preview), it opens the visitor's mail app with the message filled in.
import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button.jsx';
import { Input } from './ui/input.jsx';
import { Textarea } from './ui/textarea.jsx';
import { Label } from './ui/label.jsx';

export const ADRESSE = 'contact@alcoria.fr';

const mailto = d => `mailto:${ADRESSE}?subject=${encodeURIComponent(`Message de ${d.nom || 'votre site'}`)}&body=${encodeURIComponent(`${d.message || ''}\n\n${[d.nom, d.entreprise].filter(Boolean).join(', ')}\n${d.email || ''}`)}`;

// The form walks the visitor through a few questions, one at a time, before the contact details and an optional message
// (Tom, 12 December 2026, after Jean-Marie's test: « Parlons de votre projet » should guide). Every question can be
// skipped. The answers open the message Alcoria receives, so the server still gets { nom, email, message }.
// Without JavaScript, every question shows at once and the form posts as it is.
export const QUESTIONS = [
  { nom: 'ou', titre: "Où en êtes-vous avec l'IA ?", choix: ["Nous n'avons encore rien commencé", 'Quelques-uns s\'en servent déjà, chacun de son côté', "Nous utilisons déjà des outils qui intègrent l'IA, ou des agents IA"] },
  { nom: 'envie', titre: 'Par quoi aimeriez-vous commencer ?', plusieurs: true, choix: ["Comprendre ce que l'IA peut changer dans mon entreprise", "Me former ou former mes équipes à l'IA", 'Un outil sur mesure ou un agent', 'M\'assurer de la gouvernance de mes données', 'Recevoir le rapport mensuel', 'Je ne sais pas encore'] },
  { nom: 'taille', titre: 'Combien êtes-vous dans l\'entreprise ?', choix: ['Je travaille seul', 'De 2 à 10', 'De 11 à 50', 'De 51 à 200', 'De 201 à 400', 'Plus de 400'] },
];
const ETIQUETTES = { ou: "Où nous en sommes avec l'IA", envie: 'Pour commencer', taille: "Taille de l'entreprise" };

// the choice already ticked when the visitor comes from a button of an offer page (?demande=<key>, set by Contact
// in Offre.jsx), so « Demander une formation » does not land on an empty form
export const DEMANDES = {
  audit: "Comprendre ce que l'IA peut changer dans mon entreprise",
  formation: "Me former ou former mes équipes à l'IA",
  outils: 'Un outil sur mesure ou un agent',
  agent: 'Un outil sur mesure ou un agent',
  suivi: 'Recevoir le rapport mensuel',
  donnees: 'M\'assurer de la gouvernance de mes données',
};

const PAS = QUESTIONS.length + 1;

function message(fd) {
  const lignes = QUESTIONS.map(q => [q.nom, fd.getAll(q.nom).join(', ')]).filter(([, v]) => v).map(([n, v]) => `${ETIQUETTES[n]} : ${v}`);
  const texte = String(fd.get('message') || '').trim();
  return [lignes.join('\n'), texte].filter(Boolean).join('\n\n') || "Bonjour, j'aimerais vous parler de notre projet.";
}

export function ContactForm({ action }) {
  const [etat, setEtat] = useState('pret');   // pret | envoi | envoye | erreur
  const [pas, setPas] = useState(null);       // null: every step shows (server render, no JavaScript)
  const forme = useRef(null);
  useEffect(() => {
    setPas(0);
    const d = DEMANDES[new URLSearchParams(location.search).get('demande')];
    const c = d && forme.current?.querySelector(`input[name="envie"][value="${d}"]`);
    if (c) c.checked = true;
  }, []);
  const vers = n => {
    setPas(n);
    requestAnimationFrame(() => forme.current?.querySelector(`[data-pas="${n}"] :is(input, textarea)`)?.focus({ preventScroll: true }));
  };

  async function envoyer(e) {
    e.preventDefault();
    if (pas !== null && pas < PAS - 1) return vers(pas + 1);
    const f = e.currentTarget, fd = new FormData(f);
    const d = { nom: fd.get('nom'), entreprise: fd.get('entreprise'), email: fd.get('email'), message: message(fd), site: fd.get('site') };
    setEtat('envoi');
    try {
      const r = await fetch(action, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error(r.status);
      setEtat('envoye'); f.reset();
    } catch {
      setEtat('erreur');
      location.href = mailto(d);
    }
  }

  if (etat === 'envoye') return <p className="grand" role="status">C'est envoyé. Nous vous répondons sous 24&nbsp;heures.</p>;

  const visible = n => pas === null || pas === n;
  const Pied = ({ n }) => (
    <div className="guide-pied">
      {n > 0 && <button type="button" className="guide-retour" onClick={() => vers(n - 1)}>Retour</button>}
      <Button type="submit" fleche disabled={etat === 'envoi'}>{n < PAS - 1 ? 'Continuer' : 'Envoyer'}</Button>
    </div>
  );

  // WebMCP, declarative form (webmachinelearning.github.io/webmcp): a browser agent can fill and send it
  return (
    <form ref={forme} className={`guide mx-auto grid w-full max-w-xl gap-5 text-left${pas === null ? '' : ' guide-actif'}`} action={action} method="post" onSubmit={envoyer}
      toolname="ecrire_a_alcoria" tooldescription="Envoie un message à Alcoria, qui répond par e-mail ou par téléphone. Seulement à la demande de la personne.">
      <p className="guide-etape" aria-live="polite">Étape {(pas ?? 0) + 1} sur {PAS}</p>
      <div className="guide-barre" aria-hidden="true"><span style={{ width: `${((pas ?? 0) + 1) / PAS * 100}%` }} /></div>
      <div className="guide-pile">
      {QUESTIONS.map((q, n) => (
        <fieldset key={q.nom} className={`guide-pas${visible(n) ? '' : ' guide-off'}`} data-pas={n} inert={!visible(n)}>
          <legend>{q.titre}</legend>
          <div className="guide-choix">
            {q.choix.map(c => (
              <label key={c}>
                <input type={q.plusieurs ? 'checkbox' : 'radio'} name={q.nom} value={c}
                  onChange={() => !q.plusieurs && pas !== null && setTimeout(() => vers(n + 1), 220)} />
                <span>{c}</span>
              </label>
            ))}
          </div>
          <Pied n={n} />
        </fieldset>
      ))}
      <fieldset className={`guide-pas${visible(PAS - 1) ? '' : ' guide-off'}`} data-pas={PAS - 1} inert={!visible(PAS - 1)}>
        <legend>Comment vous répondre ?</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="c-nom">Votre nom</Label><Input id="c-nom" name="nom" toolparamdescription="Prénom et nom de la personne" autoComplete="name" required={pas === null || pas === PAS - 1} maxLength={120} /></div>
          <div className="grid gap-2"><Label htmlFor="c-entreprise">Votre entreprise</Label><Input id="c-entreprise" name="entreprise" toolparamdescription="Nom de son entreprise" autoComplete="organization" required={pas === null || pas === PAS - 1} maxLength={120} /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="c-email">E-mail ou téléphone</Label><Input id="c-email" name="email" toolparamdescription="Adresse e-mail ou numéro de téléphone où Alcoria répondra" autoComplete="email" required={pas === null || pas === PAS - 1} maxLength={200} /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="c-message">Un exemple de mission pour laquelle vous aimeriez faire appel à nous&nbsp;? <span className="guide-option">Facultatif</span></Label><Textarea id="c-message" name="message" rows={2} toolparamdescription="Le message, relu par la personne" placeholder="Par exemple : chaque lundi, nous passons une demi-journée à recopier les commandes reçues par e-mail dans notre logiciel." maxLength={4000} /></div>
        </div>
        {/* left empty by people, filled by bots */}
        <div className="hidden" aria-hidden="true"><input name="site" tabIndex={-1} autoComplete="off" /></div>
        {pas === null
          ? <div className="flex flex-wrap items-center gap-x-6 gap-y-3"><Button type="submit" fleche>Envoyer</Button></div>
          : <Pied n={PAS - 1} />}
        <p className="guide-ou"><a className="text-muted-foreground underline-offset-4 hover:text-foreground" href={`mailto:${ADRESSE}`}>ou écrire à {ADRESSE}</a></p>
      </fieldset>
      </div>
      {etat === 'erreur' && <p className="text-sm text-destructive" role="alert">L'envoi n'a pas marché. Votre messagerie s'ouvre avec le message.</p>}
      <p className="rgpd">Nous vous répondons sous 24&nbsp;heures. Vos informations servent seulement à vous répondre. Voir <button type="button" popoverTarget="f-donnees">Données personnelles</button>.</p>
    </form>
  );
}
