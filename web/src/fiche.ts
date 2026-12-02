import { getFiche, getProspects, type Fiche, type ProspectSummary } from './data';
import { el, img, orTodo, pad } from './dom';
import {
  brandHeader,
  breadcrumb,
  dataNote,
  failure,
  identityOf,
  loading,
  nextStep,
  pageTop,
  sageColumn,
  stepCard,
} from './layout';
import type { Route, Screen } from './router';

// Fiche entreprise (maquette v3) : en-tête, 4 onglets, « La prochaine étape ».
// Tout le contenu vient de web/public/data/prospects/<id>.json.

type TabId = 'vue_ensemble' | 'marche' | 'produits' | 'actualites';

const TABS: { id: TabId; title: string }[] = [
  { id: 'vue_ensemble', title: "Vue d'ensemble" },
  { id: 'marche', title: 'Marché et tendances' },
  { id: 'produits', title: 'Produits & positionnement' },
  { id: 'actualites', title: 'Actualités' },
];

export type Brand = { summary: ProspectSummary; fiche: Fiche | null; total: number };

// null : la marque n'existe pas dans prospects.json
export async function loadBrand(id: string): Promise<Brand | null> {
  const [list, fiche] = await Promise.all([getProspects(), getFiche(id)]);
  const summary = list?.prospects.find((prospect) => prospect.id === id);
  if (!list || !summary) return null;
  return { summary, fiche, total: list.prospects.length };
}

// Chargement commun à la fiche et à « Préparer l'échange »
export async function brandScreen(
  route: Extract<Route, { id: string }>,
  isCurrent: () => boolean,
  retry: () => void,
): Promise<Brand | null> {
  const page = document.querySelector<HTMLElement>('#page')!;
  page.append(loading('Chargement de la fiche…'));
  let brand: Brand | null;
  try {
    brand = await loadBrand(route.id);
  } catch {
    if (isCurrent()) page.replaceChildren(failure(retry));
    return null;
  }
  if (!isCurrent()) return null;
  if (!brand) {
    page.replaceChildren(
      pageTop({ href: '#/prospection', label: 'Retour aux marques' }),
      el('p', 'py-16 text-center text-muted', 'Marque introuvable.'),
    );
    return null;
  }
  if (!brand.fiche) {
    // Marque de la liste dont l'équipe data n'a pas encore livré la fiche
    page.replaceChildren(
      pageTop({ href: '#/prospection', label: `Retour aux ${brand.total} marques` }),
      brandHeader(identityOf(brand.summary), null),
      el(
        'section',
        'flex flex-col items-center gap-2 rounded-card bg-surface p-12 text-center',
        el('h2', 'text-2xl font-bold', 'Fiche en préparation'),
        el('p', 'max-w-md text-muted', 'Les informations détaillées de cette marque sont en cours de rédaction.'),
      ),
    );
    return null;
  }
  return brand;
}

// --- Contenu des onglets -------------------------------------------------------------

const card = 'flex flex-col gap-8 rounded-card bg-surface p-8 lg:col-span-2';
const heading = (title: string, subtitle: string) =>
  el('div', 'flex flex-col gap-2', el('h2', 'text-3xl font-bold', title), el('p', 'text-lg text-muted', subtitle));
const smallLabel = (text: string) => el('p', 'text-sm tracking-wide text-muted', text);

function overview(fiche: Fiche): HTMLElement[] {
  const { indicateurs, resume, opportunite } = fiche.vue_ensemble;
  const tiles = el('ul', 'grid gap-4 sm:grid-cols-3');
  for (const { libelle, valeur } of indicateurs) {
    tiles.append(el('li', 'flex flex-col gap-6 rounded-tile bg-panel p-6', smallLabel(libelle.toUpperCase()), el('p', 'text-xl font-bold', valeur)));
  }
  const main = el(
    'section',
    card,
    heading('Le potentiel, en un regard', "L'essentiel pour décider si cette marque mérite votre attention"),
    tiles,
    el('div', 'flex flex-col gap-3', el('h3', 'text-lg font-semibold', 'Ce qu’il faut retenir'), el('p', 'text-lg text-muted', resume)),
    el(
      'div',
      'flex flex-col gap-2 rounded-tile bg-primary-soft p-6 text-primary-ink',
      el('p', 'text-xs font-semibold', 'CE QUE CELA PEUT OUVRIR'),
      el('p', 'text-xl font-semibold', opportunite),
    ),
  );
  const count = fiche.signaux.length;
  return [
    main,
    sageColumn(
      'À approfondir',
      `${count} signa${count > 1 ? 'ux' : 'l'} du prototype, pas encore des besoins confirmés.`,
      fiche.signaux.map((signal, i) => stepCard(i + 1, signal.titre, signal.question)),
    ),
  ];
}

function market(fiche: Fiche): HTMLElement[] {
  const { tendances, image, question } = fiche.marche;
  const table = el('table', 'w-full text-left');
  const head = el('thead', 'bg-panel text-sm font-semibold');
  head.append(
    el(
      'tr',
      '',
      el('th', 'rounded-l-tile px-6 py-5', 'TENDANCE'),
      el('th', 'px-6 py-5', 'CE QUI ÉVOLUE'),
      el('th', 'rounded-r-tile px-6 py-5 text-primary-ink', 'ANGLE À EXPLORER'),
    ),
  );
  for (const th of head.querySelectorAll('th')) th.scope = 'col';
  const body = el('tbody', 'divide-y divide-border text-lg');
  tendances.forEach(({ titre, evolution, angle }, i) => {
    body.append(
      el(
        'tr',
        '',
        el('th', 'px-6 py-6 align-top font-semibold', el('span', 'flex items-center gap-4', el('span', 'text-3xl', pad(i + 1)), titre)),
        el('td', 'px-6 py-6 align-top text-muted', evolution),
        el('td', 'px-6 py-6 align-top text-primary-ink', angle),
      ),
    );
  });
  for (const th of body.querySelectorAll('th')) th.scope = 'row';
  table.append(head, body);

  const main = el(
    'section',
    card,
    heading('Du marché à la conversation', 'Trois tendances à traduire en question plutôt qu’en certitude'),
    el('div', 'overflow-x-auto', table),
  );
  const side = el('aside', 'flex flex-col gap-6');
  if (image) side.append(img(image, '', 'aspect-video w-full rounded-card object-cover'));
  side.append(
    el(
      'div',
      'flex flex-col gap-4 rounded-card bg-plum p-8 text-on-plum',
      el('p', 'text-sm text-accent', 'POUR VOTRE PROCHAIN ÉCHANGE'),
      el('p', 'text-2xl font-semibold', `« ${question.texte} »`),
      el('p', 'text-lg text-on-plum-muted', question.explication),
    ),
  );
  return [main, side];
}

function products(fiche: Fiche): HTMLElement[] {
  const { introduction, offre, chiffres, valeurs } = fiche.produits;
  const offer = el('div', 'grid items-center gap-8 md:grid-cols-2');
  if (offre.image) offer.append(img(offre.image, '', 'aspect-square w-full rounded-tile object-cover md:aspect-auto md:h-80'));
  offer.append(
    el(
      'div',
      'flex flex-col gap-4',
      el('h3', 'text-3xl font-bold', offre.titre),
      el('p', 'text-lg text-muted', offre.texte),
      el('p', 'text-lg font-semibold', offre.signature),
    ),
  );
  const figures = el('ul', 'grid gap-4 sm:grid-cols-3');
  for (const { valeur, libelle } of chiffres) {
    figures.append(el('li', 'flex flex-col gap-10 rounded-tile bg-panel p-6', el('p', 'text-3xl font-bold', valeur), el('p', 'text-lg text-muted', libelle)));
  }
  const main = el(
    'section',
    card,
    heading('Des produits aux besoins', introduction),
    el('hr', 'border-border'),
    offer,
    el('hr', 'border-border'),
    figures,
    el('p', 'text-lg font-semibold', valeurs.join(' - ')),
  );
  const { angle, question, a_confirmer } = fiche.preparation;
  return [
    main,
    sageColumn('Avant de prendre contact', 'Les trois points à réunir dans votre fiche', [
      stepCard(1, 'L’angle à proposer', angle.titre),
      stepCard(2, 'La question à poser', `« ${question.texte} »`),
      stepCard(3, 'Les éléments à confirmer', a_confirmer),
    ]),
  ];
}

function news(fiche: Fiche): HTMLElement[] {
  const count = fiche.signaux.length;
  const list = el('ol', 'flex flex-col gap-8');
  for (const signal of fiche.signaux) {
    // Le bouton est dans la maquette mais n'a pas d'action : rien ne se passe au clic
    const add = el(
      'button',
      'w-fit rounded-control bg-primary px-8 py-4 text-lg font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none',
      'Ajouter à ma préparation',
    );
    add.type = 'button';
    list.append(
      el(
        'li',
        'flex flex-col gap-5 rounded-card border border-border p-8',
        el(
          'div',
          'flex flex-col gap-2',
          el('p', 'text-sm font-semibold text-primary', signal.categorie.toUpperCase()),
          el('h3', 'text-2xl font-semibold', signal.titre),
          el('p', 'text-lg text-muted', `Source : ${orTodo(signal.source)}  Date : ${orTodo(signal.date)}`),
        ),
        el(
          'div',
          'flex flex-col gap-2 rounded-tile bg-panel p-6',
          el('p', 'text-xs font-semibold', 'POURQUOI C’EST UTILE POUR GIVAUDAN'),
          el('p', 'text-lg', signal.utilite),
        ),
        el(
          'div',
          'flex flex-col gap-2 rounded-tile bg-primary-soft p-6 text-primary-ink',
          el('p', 'text-sm font-semibold text-primary', 'QUESTION À OUVRIR'),
          el('p', 'text-xl font-semibold', signal.question),
        ),
        add,
      ),
    );
  }
  const main = el(
    'section',
    card,
    heading('Les signaux pour engager l’échange', `${count} piste${count > 1 ? 's' : ''} de veille, classée${count > 1 ? 's' : ''} par pertinence pour Givaudan`),
    list,
  );
  return [
    main,
    sageColumn('De la veille à l’action', 'Relier les signaux aux enjeux de la marque, sans présumer de ses besoins.', [
      stepCard(1, 'Valider le signal', 'Confirmer la source, la date et le périmètre.'),
      stepCard(2, 'Comprendre la priorité', 'Identifier les projets en cours et les attentes de l’équipe produit.'),
      stepCard(3, 'Ouvrir la discussion', fiche.vue_ensemble.opportunite),
    ]),
  ];
}

const RENDER: Record<TabId, (fiche: Fiche) => HTMLElement[]> = {
  vue_ensemble: overview,
  marche: market,
  produits: products,
  actualites: news,
};

// --- Écran ----------------------------------------------------------------------------

// Onglet ouvert, gardé quand on revient de « Préparer l'échange »
let openTab: { id: string; tab: number } = { id: '', tab: 0 };

export const showFiche: Screen = async (route, isCurrent) => {
  if (route.view !== 'fiche') return;
  const page = document.querySelector<HTMLElement>('#page')!;
  breadcrumb({ label: 'Accueil', href: '#/' }, { label: 'Prospection', href: '#/prospection' }, { label: 'Fiche entreprise' });
  const brand = await brandScreen(route, isCurrent, () => void showFiche(route, isCurrent));
  if (!brand?.fiche) return;
  const fiche = brand.fiche;
  if (openTab.id !== fiche.id) openTab = { id: fiche.id, tab: 0 };

  const headerSlot = el('div');
  const content = el('div', 'grid gap-6 lg:grid-cols-3');
  content.setAttribute('role', 'tabpanel');
  content.tabIndex = 0;

  const tablist = el('div', 'grid gap-2 rounded-card bg-plum p-2 sm:grid-cols-2 lg:grid-cols-4');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', `Fiche de ${fiche.nom}`);

  const buttons = TABS.map(({ id, title }, index) => {
    const button = el(
      'button',
      'rounded-tile px-4 py-4 font-semibold text-on-plum hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none aria-selected:text-accent',
      title,
    );
    button.type = 'button';
    button.id = `tab-${id}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', 'tab-content');
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = (index + step + TABS.length) % TABS.length;
      select(next);
      buttons[next].focus();
    });
    return button;
  });
  content.id = 'tab-content';
  tablist.append(...buttons);

  function select(index: number) {
    openTab.tab = index;
    const tab = TABS[index];
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
    content.setAttribute('aria-labelledby', buttons[index].id);
    // Le visuel de l'en-tête change avec l'onglet, comme dans la maquette
    headerSlot.replaceChildren(brandHeader(identityOf(fiche), fiche.visuels[tab.id]));
    content.replaceChildren(...RENDER[tab.id](fiche));
  }

  select(openTab.tab);
  page.replaceChildren(
    pageTop({ href: '#/prospection', label: `Retour aux ${brand.total} marques` }),
    headerSlot,
    tablist,
    content,
    nextStep(fiche.id),
    dataNote(fiche),
  );
};
