import { ArrowLeft, ArrowRight, Sparkles } from 'lucide';
import type { Fiche, ProspectSummary } from './data';
import { el, icon, img, link, pad } from './dom';
import { toggleMiniChat } from './mini-chat';
import { parseRoute } from './router';

// Éléments communs aux écrans : fil d'Ariane, haut de page, en-tête de marque,
// états de chargement et bloc « La prochaine étape ».

const breadcrumbBar = document.querySelector<HTMLElement>('#breadcrumb')!;

export function breadcrumb(...crumbs: { label: string; href?: string }[]) {
  const list = el('ol', 'flex flex-wrap items-center gap-2');
  crumbs.forEach(({ label, href }, index) => {
    const item = el('li', 'flex items-center gap-2');
    if (index > 0) item.append(el('span', 'text-muted', '/'));
    if (href) {
      item.append(link(href, 'font-semibold text-primary hover:text-primary-hover', label));
    } else {
      const current = el('span', 'font-medium text-muted', label);
      current.setAttribute('aria-current', 'page');
      item.append(current);
    }
    list.append(item);
  });
  breadcrumbBar.replaceChildren(list);
}

// --- Retour au chat de l'accueil (« Nouvelle recherche ») -------------------------

let focusChatOnHome = false;

export function takeChatFocus(): boolean {
  const value = focusChatOnHome;
  focusChatOnHome = false;
  return value;
}

export function goToChat(event?: Event) {
  const question = document.querySelector<HTMLTextAreaElement>('#question');
  if (question && parseRoute(location.hash).view === 'home') {
    // Déjà sur l'accueil : l'adresse ne change pas, on place le curseur directement
    event?.preventDefault();
    question.focus();
    return;
  }
  focusChatOnHome = true;
}

export function pageTop(back?: { href: string; label: string }): HTMLElement {
  const bar = el('div', 'flex items-center justify-between gap-4');
  if (back) {
    bar.append(
      link(
        back.href,
        'flex items-center gap-2 rounded-control font-medium text-muted hover:text-text focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
        icon(ArrowLeft, 'size-5'),
        back.label,
      ),
    );
  }
  const ask = el(
    'button',
    'flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none',
    icon(Sparkles, 'size-7'),
  );
  ask.type = 'button';
  ask.setAttribute('aria-label', "Poser une question à l'assistant");
  ask.setAttribute('aria-controls', 'mini-chat');
  ask.setAttribute('aria-expanded', 'false');
  ask.addEventListener('click', () => void toggleMiniChat(ask));
  bar.append(ask);
  return bar;
}

// --- États de chargement --------------------------------------------------------------

export function loading(text: string): HTMLElement {
  const box = el('div', 'flex items-center justify-center gap-3 py-16 text-sm text-muted');
  box.setAttribute('role', 'status');
  const spinner = el('span', 'size-5 animate-spin rounded-full border-2 border-primary border-t-transparent');
  spinner.setAttribute('aria-hidden', 'true');
  box.append(spinner, text);
  return box;
}

export function failure(retry: () => void): HTMLElement {
  const box = el('div', 'flex items-center justify-center gap-3 py-16 text-sm');
  box.setAttribute('role', 'alert');
  const button = el(
    'button',
    'rounded-control font-semibold text-primary underline hover:text-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
    'Réessayer',
  );
  button.type = 'button';
  button.addEventListener('click', retry);
  box.append('Les données ne se sont pas chargées.', button);
  return box;
}

// --- En-tête d'une marque : identité, score et visuel -----------------------------------

type BrandIdentity = Pick<ProspectSummary, 'nom' | 'logo' | 'score'> & {
  accroche: string;
  etiquettes: string[];
};

export function identityOf(source: Fiche | ProspectSummary): BrandIdentity {
  return 'accroche' in source
    ? source
    : { ...source, accroche: source.description, etiquettes: [source.region] };
}

export function brandHeader(brand: BrandIdentity, visual: string | null) {
  const card = el(
    'section',
    visual
      ? 'grid overflow-hidden rounded-card bg-surface md:grid-cols-2 xl:grid-cols-4'
      : 'grid overflow-hidden rounded-card bg-surface md:grid-cols-3',
  );
  card.setAttribute('aria-labelledby', 'brand-name');

  const identity = el('div', 'flex flex-col gap-6 p-8 sm:flex-row sm:items-center md:col-span-2 xl:col-span-2');
  const name = el('h1', 'text-4xl leading-tight font-bold', brand.nom);
  name.id = 'brand-name';
  const tags = el('ul', 'flex flex-wrap gap-3');
  for (const tag of brand.etiquettes) tags.append(el('li', 'rounded-full bg-panel px-5 py-2 text-sm text-muted', tag));
  identity.append(
    img(brand.logo, `Logo ${brand.nom}`, 'h-24 w-36 shrink-0 object-contain'),
    el('div', 'flex flex-col gap-3', name, el('p', 'text-lg text-muted', brand.accroche), tags),
  );

  const score = el('div', 'flex flex-col items-center justify-center gap-4 bg-plum p-8 text-center text-on-plum');
  score.append(
    el('p', 'text-lg text-accent', 'Score de la marque'),
    el('p', 'flex items-baseline gap-2', el('span', 'text-6xl font-bold', String(brand.score)), el('span', 'text-xl', '/100')),
    el('p', 'max-w-56 text-lg', 'de pertinence pour Givaudan selon l’IA'),
  );

  card.append(identity, score);
  if (visual) card.append(img(visual, '', 'hidden h-full min-h-64 w-full object-cover md:block'));
  return card;
}

export function nextStep(id: string): HTMLElement {
  const box = el('section', 'flex flex-wrap items-center justify-between gap-6 rounded-card bg-plum p-8 text-on-plum');
  box.setAttribute('aria-labelledby', 'next-step');
  const title = el('h2', 'text-xl font-semibold', 'Préparer un échange utile');
  title.id = 'next-step';
  box.append(
    el('div', 'flex flex-col gap-2', el('p', 'text-sm text-accent', 'LA PROCHAINE ÉTAPE'), title),
    link(
      `#/marques/${id}/preparation`,
      'flex items-center gap-2 rounded-control bg-primary px-7 py-3.5 text-lg font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none',
      "Préparer l'échange",
      icon(ArrowRight, 'size-5'),
    ),
  );
  return box;
}

// Mention sous chaque fiche : l'origine des données (demande du jury : réel / simulé / supposé)
export function dataNote(fiche: Fiche): HTMLElement {
  const { statut, confiance, sources } = fiche.donnees;
  const known = sources.filter((source) => source.titre);
  const text = known.length
    ? known.map((source) => source.titre).join(' · ')
    : '(à renseigner)';
  return el(
    'p',
    'text-xs text-muted',
    `Données : ${statut} · confiance : ${confiance} · sources : ${text}`,
  );
}

// Carte numérotée des colonnes vertes (« 01 Valider le signal »)
export function stepCard(index: number, title: string, text: string, label?: string): HTMLElement {
  const card = el('li', 'flex flex-col gap-3 rounded-card bg-surface p-7 text-sage-ink');
  if (label) {
    card.append(
      el('p', 'text-sm font-semibold', `${pad(index)}  ${label}`),
      el('h4', 'text-2xl font-semibold', title),
    );
  } else {
    card.append(
      el(
        'h4',
        'flex items-center gap-3 text-lg font-semibold',
        el('span', 'text-4xl font-bold', pad(index)),
        title,
      ),
    );
  }
  card.append(el('p', 'text-lg', text));
  return card;
}

export function sageColumn(title: string, subtitle: string, cards: HTMLElement[]): HTMLElement {
  const column = el('aside', 'flex flex-col gap-8 self-start rounded-card bg-sage p-8 text-sage-ink');
  const list = el('ol', 'flex flex-col gap-6');
  list.append(...cards);
  column.append(
    el('div', 'flex flex-col gap-2', el('h3', 'text-3xl font-bold', title), el('p', 'text-lg', subtitle)),
    list,
  );
  return column;
}
