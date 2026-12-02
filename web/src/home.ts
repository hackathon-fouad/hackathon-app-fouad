import { ArrowRight, Globe, MessagesSquare, ScanEye } from 'lucide';
import { createChat, type Chat } from './chat';
import { getHome, getProspects, type Home } from './data';
import { el, icon, img, link } from './dom';
import { breadcrumb, failure, loading, takeChatFocus } from './layout';
import type { Screen } from './router';

// Accueil (maquette v3 « Accueil orienté action ») et son chat scénarisé (chat.ts).

// Le chat est créé une fois : la conversation survit à la navigation
let chat: Chat | null = null;

function actionCard(node: Parameters<typeof icon>[0], title: string, text: string, href: string, cta: string) {
  return el(
    'li',
    'flex flex-col gap-4 rounded-card bg-surface p-8',
    icon(node, 'size-7 text-primary'),
    el('h3', 'text-lg font-semibold', title),
    el('p', 'text-sm text-muted', text),
    link(
      href,
      'mt-auto flex w-fit items-center gap-2 rounded-control text-sm font-semibold text-primary hover:text-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
      cta,
      icon(ArrowRight, 'size-4'),
    ),
  );
}

export const showHome: Screen = async (_route, isCurrent) => {
  const page = document.querySelector<HTMLElement>('#page')!;
  breadcrumb({ label: 'Accueil' });
  page.append(loading('Chargement…'));

  let home: Home | null;
  let list: Awaited<ReturnType<typeof getProspects>>;
  try {
    [home, list] = await Promise.all([getHome(), getProspects()]);
    if (!home || !list) throw new Error('Données absentes');
  } catch {
    if (isCurrent()) page.replaceChildren(failure(() => void showHome({ view: 'home' }, isCurrent)));
    return;
  }
  if (!isCurrent()) return;

  chat ??= createChat({ home, brands: list.prospects, inputId: 'question' });

  const intro = el(
    'div',
    'flex flex-col gap-3',
    el('p', 'text-sm font-semibold text-primary', 'BONJOUR JORDAN'),
    el('h1', 'text-3xl font-bold', 'Faisons émerger votre prochaine opportunité.'),
  );

  const pitch = el(
    'section',
    'flex flex-col overflow-hidden rounded-card bg-plum text-on-plum',
    el(
      'div',
      'flex flex-col gap-6 p-10',
      el('p', 'text-xs font-semibold tracking-wide', 'LA BONNE MARQUE. LE BON ANGLE'),
      el('h2', 'text-5xl leading-tight font-bold', 'Moins de recherche', el('br'), "Plus d'insights"),
      el('p', 'max-w-md', 'Identifiez les marques à explorer et transformez leurs besoins en conversations utiles.'),
    ),
    // L'image remplit la hauteur restante sans jamais agrandir la carte
    el('div', 'relative min-h-56 flex-1', img('/images/accueil/hero.jpg', '', 'absolute inset-0 size-full object-cover')),
  );

  const cards = el('ul', 'grid gap-6 md:grid-cols-3');
  const first = list.prospects[0]?.id ?? '';
  cards.append(
    actionCard(Globe, 'Trouver mes prochains clients', 'Une sélection de marques adaptée à vos critères de prospection.', '#/prospection', 'Explorer un marché'),
    actionCard(ScanEye, 'Comprendre une marque', 'Son positionnement, ses produits et les signaux à approfondir.', `#/marques/${first}`, 'Analyser une entreprise'),
    actionCard(MessagesSquare, 'Préparer mon prochain échange', 'Les bons angles et les questions à poser, réunis dans une fiche.', `#/marques/${first}/preparation`, 'Construire mon brief'),
  );

  page.replaceChildren(
    intro,
    el('div', 'grid gap-6 lg:grid-cols-2', pitch, chat.panel),
    el(
      'section',
      'flex flex-col gap-6',
      el('div', 'flex flex-col gap-1', el('h2', 'text-xl font-semibold', 'Ou partez de ce qui compte pour vous'), el('p', 'text-muted', "Trois façons de passer à l'action")),
      cards,
    ),
  );
  if (takeChatFocus()) chat.question.focus();
};
