// The contact form. Rendered to HTML at build time, made interactive by js/contact.js once the
// section comes near. It posts to api/contact (apps/worker on Cloudflare, which mails contact@alcoria.fr).
// Without that server (the preview), it opens the visitor's mail app with the message filled in.
import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button.jsx';
import { Input } from './ui/input.jsx';
import { Textarea } from './ui/textarea.jsx';
import { Label } from './ui/label.jsx';

export const ADRESSE = 'contact@alcoria.fr';

const mailto = d => `mailto:${ADRESSE}?subject=${encodeURIComponent(`Message de ${d.nom || 'votre site'}`)}&body=${encodeURIComponent(`${d.message || ''}\n\n${d.nom || ''}\n${d.email || ''}`)}`;

// the first sentence of the message when the visitor comes from a button of an offer page (?demande=<key>, set by
// Contact in Offre.jsx): the visitor's own words, which he completes or replaces
export const DEMANDES = {
  audit: 'Bonjour, je souhaite un état des lieux de mon entreprise.',
  formation: "Bonjour, je souhaite une formation à l'IA pour mon équipe.",
  outils: 'Bonjour, je souhaite un outil sur mesure.',
  agent: 'Bonjour, je souhaite confier une tâche à un agent.',
  suivi: 'Bonjour, je souhaite recevoir le rapport mensuel.',
  donnees: "Bonjour, j'ai une question sur mes données et l'IA.",
};

export function ContactForm({ action }) {
  const [etat, setEtat] = useState('pret');   // pret | envoi | envoye | erreur
  const message = useRef(null);
  useEffect(() => {
    const d = DEMANDES[new URLSearchParams(location.search).get('demande')];
    if (d && message.current && !message.current.value) message.current.value = `${d}\n`;
  }, []);

  async function envoyer(e) {
    e.preventDefault();
    const f = e.currentTarget, d = Object.fromEntries(new FormData(f));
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

  // WebMCP, declarative form (webmachinelearning.github.io/webmcp): a browser agent can fill and send it
  return (
    <form className="mx-auto grid w-full max-w-xl gap-5 text-left" action={action} method="post" onSubmit={envoyer}
      toolname="ecrire_a_alcoria" tooldescription="Envoie un message à Alcoria, qui répond par e-mail. Seulement à la demande de la personne.">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="c-nom">Nom et entreprise</Label><Input id="c-nom" name="nom" toolparamdescription="Nom de la personne et de son entreprise" autoComplete="name" required maxLength={120} /></div>
        <div className="grid gap-2"><Label htmlFor="c-email">E-mail</Label><Input id="c-email" name="email" toolparamdescription="Adresse e-mail où Alcoria répondra" type="email" autoComplete="email" required maxLength={200} /></div>
      </div>
      <div className="grid gap-2"><Label htmlFor="c-message">Message</Label><Textarea ref={message} id="c-message" name="message" toolparamdescription="Le message, relu par la personne" placeholder="Par exemple : chaque lundi, nous passons une demi-journée à recopier les commandes reçues par e-mail dans notre logiciel." required maxLength={5000} /></div>
      {/* left empty by people, filled by bots */}
      <div className="hidden" aria-hidden="true"><input name="site" tabIndex={-1} autoComplete="off" /></div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" fleche disabled={etat === 'envoi'}>Envoyer</Button>
        <a className="text-muted-foreground underline-offset-4 hover:text-foreground" href={`mailto:${ADRESSE}`}>ou écrire à {ADRESSE}</a>
      </div>
      {etat === 'erreur' && <p className="text-sm text-destructive" role="alert">L'envoi n'a pas marché. Votre messagerie s'ouvre avec le message.</p>}
      <p className="rgpd">Nous vous répondons sous 24&nbsp;heures. Vos informations servent seulement à vous répondre. Voir <button type="button" popoverTarget="f-donnees">Données personnelles</button>.</p>
    </form>
  );
}
