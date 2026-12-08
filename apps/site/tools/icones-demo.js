// Central Icons may not be copied into a public repository (licence): the sheet is drawn at build time from the
// installed package, with only the icons named here, and lands in dist/ beside the demo that reads it.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const STYLE = '@central-icons-react/round-outlined-radius-2-stroke-1.5';

export const ICONES_OUTIL = {
  jour: 'IconCalendarToday', dossier: 'IconFolder1', rapport: 'IconPageText', note: 'IconNote1',
  lecteur: 'IconEyeOpen', archiviste: 'IconArchive1', redacteur: 'IconPencil', verificateur: 'IconMagnifyingGlassCheck', maquettiste: 'IconLayoutTopbar',
  reecrire: 'IconRewrite', info: 'IconCircleInfo', envoyer: 'IconPaperPlane',
  fermer: 'IconCrossMedium', retour: 'IconArrowLeft', suite: 'IconArrowRight', chevron: 'IconChevronRightSmall', 'chevron-bas': 'IconChevronDownSmall',
  coche: 'IconCheckmark1Small', micro: 'IconMicrophone', tableau: 'IconImages1', commentaire: 'IconBubble2',
  tete: 'IconBrain', cherche: 'IconMagnifyingGlass', compare: 'IconDoubleCheckmark1', pdf: 'IconFilePdf', base: 'IconStorage',
  visite: 'IconPlay', arret: 'IconStop', serveur: 'IconServer1', europe: 'IconEuropeanUnion', nuage: 'IconCloudSimple', alerte: 'IconExclamationTriangle',
};

export async function plancheIcones(icones) {
  const symboles = await Promise.all(Object.entries(icones).map(async ([nom, Icone]) => {
    const svg = renderToStaticMarkup(createElement((await import(`${STYLE}/${Icone}`))[Icone], { mode: 'raw' }));
    return `<symbol id="${nom}" viewBox="0 0 24 24" fill="none">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</symbol>`;
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg">${symboles.join('')}</svg>\n`;
}
