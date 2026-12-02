import { ArrowDown, ArrowRight } from 'lucide';
import { getProspects, type ProspectSummary } from './data';
import { el, icon, img, link, pad } from './dom';
import { breadcrumb, failure, loading, pageTop } from './layout';
import type { Screen } from './router';

// « Marques à explorer » (maquette v3) : les 9 marques de prospects.json, par score.
// Chaque carte mène à la fiche ; une marque sans fiche affiche « Fiche en préparation ».

function card(prospect: ProspectSummary): HTMLLIElement {
  // La première marque est mise en avant : bordure rose et score sur fond vert
  const top = prospect.rang === 1;
  const item = el(
    'li',
    top
      ? 'flex flex-col gap-5 rounded-card border-2 border-primary bg-surface p-7'
      : 'flex flex-col gap-5 rounded-card border-2 border-transparent bg-surface p-7',
  );

  const score = el(
    'p',
    top
      ? 'flex items-baseline gap-1 rounded-control bg-sage px-5 py-2 text-sage-ink'
      : 'flex items-baseline gap-1 rounded-control bg-panel px-5 py-2 text-muted',
    el('span', 'text-2xl font-bold', String(prospect.score)),
    el('span', 'text-sm', '/100'),
  );
  score.setAttribute('aria-label', `Score ${prospect.score} sur 100`);

  const text = el('p', 'text-muted', `${prospect.region} : ${prospect.description}`);

  item.append(
    el('div', 'flex items-start justify-between gap-4', img(prospect.logo, `Logo ${prospect.nom}`, 'h-20 w-32 object-contain object-left'), score),
    el('h2', 'text-xl font-bold', `${pad(prospect.rang)} - ${prospect.nom}`),
    text,
    el('hr', 'mt-auto border-border'),
  );

  const explore = link(
    `#/marques/${prospect.id}`,
    'flex items-center justify-center gap-2 rounded-control font-semibold text-primary hover:text-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
    'Explorer en priorité',
    icon(ArrowRight, 'size-4'),
  );
  explore.setAttribute('aria-label', `Explorer ${prospect.nom} en priorité`);
  item.append(explore);
  return item;
}

export const showProspection: Screen = async (route, isCurrent) => {
  const page = document.querySelector<HTMLElement>('#page')!;
  breadcrumb({ label: 'Accueil', href: '#/' }, { label: 'Prospection' });
  page.append(loading('Chargement des marques…'));

  let list: Awaited<ReturnType<typeof getProspects>>;
  try {
    list = await getProspects();
    if (!list) throw new Error('Données absentes');
  } catch {
    if (isCurrent()) page.replaceChildren(failure(() => void showProspection(route, isCurrent)));
    return;
  }
  if (!isCurrent()) return;

  const header = el(
    'div',
    'flex flex-col gap-3',
    el('p', 'text-sm font-semibold text-primary', 'VOTRE SÉLECTION'),
    el('h1', 'text-3xl font-bold', list.titre),
    el('p', 'text-muted', list.requete),
  );

  const filters = el(
    'ul',
    'grid gap-2 rounded-card bg-plum px-6 py-4 text-center text-sm font-semibold text-on-plum sm:grid-cols-3',
    el('li', '', list.filtre),
    el('li', '', `${list.prospects.length} marques`),
    el('li', 'flex items-center justify-center gap-1', list.tri, icon(ArrowDown, 'size-4')),
  );
  filters.setAttribute('aria-label', 'Critères de la sélection');

  const grid = el('ol', 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3');
  grid.append(...[...list.prospects].sort((a, b) => a.rang - b.rang).map(card));

  const top = pageTop();
  top.prepend(header);
  top.classList.replace('items-center', 'items-start');
  page.replaceChildren(top, filters, grid);
};
