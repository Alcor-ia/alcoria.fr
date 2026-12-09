// Legal notice and privacy, shown in the footer popovers (Pied.jsx) and on /confidentialite/ (Pages.jsx).
// Facts from Gabriel (3 December 2026); host: Cloudflare since 4 December 2026 (cloudflare.com/privacypolicy, read
// 5 December 2026). One text for both places.
import { Marque } from './Marque.jsx';

export function TexteMentions({ B }) {
  return (
    <>
      <p>Ce site est édité par Alcoria, SAS en cours d'immatriculation, dans le Vaucluse (France). Adresse du siège, capital et numéro SIREN seront ajoutés dès l'immatriculation.</p>
      <p>Directeur de la publication : Gabriel Desbouis.</p>
      <p>Contact : <a href="mailto:contact@alcoria.fr">contact@alcoria.fr</a>.</p>
      <p>Hébergeur : <Marque B={B} nom="cloudflare">Cloudflare</Marque>, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis. Téléphone : +1 650 319 8930.</p>
    </>
  );
}

export function TexteDonnees({ B }) {
  return (
    <>
      <p>Ce site ne dépose aucun cookie. Il compte les visites avec <Marque B={B} nom="cloudflare">Cloudflare</Marque> Web Analytics, qui ne sait pas qui vous êtes.</p>
      <p>Si vous nous écrivez, par le formulaire, par e-mail ou par un assistant IA qui écrit pour vous, Alcoria utilise votre nom, votre adresse e-mail et votre message pour vous répondre, et pour rien d'autre. Les messages passent par <Marque B={B} nom="resend">Resend</Marque>, notre prestataire d'e-mail, une société américaine.</p>
      <p>Nous gardons ces échanges trois ans au plus après le dernier contact.</p>
      <p>Le site est hébergé chez <Marque B={B} nom="cloudflare">Cloudflare</Marque>, une société américaine. Pour la sécurité, Cloudflare traite l'adresse IP des visiteurs dans ses journaux techniques.</p>
      <p>Vous pouvez demander à consulter, corriger ou supprimer vos données en écrivant à <a href="mailto:contact@alcoria.fr">contact@alcoria.fr</a>. Si notre réponse ne vous convient pas, vous pouvez saisir la CNIL (cnil.fr).</p>
    </>
  );
}
