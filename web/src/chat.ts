import { ArrowRight } from 'lucide';
import type { Home, ProspectSummary } from './data';
import { el, icon, link } from './dom';

// Chat scénarisé (ADR 0009), utilisé sur l'accueil et dans le petit chat du bouton ✦.
// En ligne il n'y a pas d'IA : à toute question, la même réponse, 2 s d'attente,
// puis les fiches de accueil.json et « Voir les 9 propositions ».

const THINKING_MS = 2000;

type Options = {
  home: Home;
  brands: ProspectSummary[];
  // Identifiant du champ de saisie, unique dans la page
  inputId: string;
  // Version réduite du petit chat flottant
  compact?: boolean;
};

export type Chat = { panel: HTMLElement; question: HTMLTextAreaElement };

const role = (text: string) => el('p', 'text-xs font-semibold tracking-wide', text);

export function createChat({ home, brands, inputId, compact = false }: Options): Chat {
  const bubbleUser = compact
    ? 'max-w-full rounded-tile bg-plum-bubble px-4 py-3 text-sm'
    : 'max-w-full rounded-tile bg-plum-bubble px-5 py-4';
  const bubbleBot = compact
    ? 'max-w-full rounded-tile bg-plum-soft px-4 py-3 text-sm'
    : 'max-w-full rounded-tile bg-plum-soft px-5 py-4';

  function button(href: string, label: string, primary: boolean): HTMLAnchorElement {
    const className = primary
      ? compact
        ? 'flex w-fit items-center gap-2 rounded-control bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none'
        : 'flex w-fit items-center gap-2 rounded-control bg-primary px-6 py-3 font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none'
      : compact
        ? 'flex w-fit items-center gap-2 rounded-control bg-surface px-4 py-2 text-sm font-semibold text-text hover:bg-panel focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none'
        : 'flex w-fit items-center gap-2 rounded-control bg-surface px-6 py-3 font-semibold text-text hover:bg-panel focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none';
    return link(href, className, label, icon(ArrowRight, 'size-4'));
  }

  function thinking(): HTMLElement {
    const box = el('li', 'flex w-fit items-center gap-1.5 rounded-tile bg-plum-soft px-5 py-4');
    box.setAttribute('aria-label', "L'assistant prépare sa réponse");
    for (let i = 0; i < 3; i++) {
      const dot = el('span', 'size-2 animate-pulse rounded-full bg-accent');
      dot.setAttribute('aria-hidden', 'true');
      box.append(dot);
    }
    return box;
  }

  const panel = el(
    'section',
    compact
      ? 'flex flex-col gap-4 bg-plum p-5 text-on-plum'
      : 'flex flex-col gap-6 rounded-card bg-plum p-8 text-on-plum',
  );

  // La conversation démarre vide : la liste n'apparaît qu'au premier message
  const log = el(
    'ol',
    compact
      ? 'flex max-h-72 flex-col gap-3 overflow-y-auto empty:hidden'
      : 'flex max-h-96 flex-col gap-3 overflow-y-auto empty:hidden',
  );
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');
  log.setAttribute('aria-label', "Conversation avec l'assistant");

  // Sur l'accueil, la saisie remplit le panneau tant que la conversation est vide,
  // puis reprend sa taille normale pour laisser la place aux messages
  const formFull = 'flex flex-1 flex-col gap-3 rounded-tile bg-surface p-6 text-text';
  const formSmall = 'flex flex-col gap-3 rounded-tile bg-surface p-5 text-text';
  const form = el('form', compact ? 'flex items-end gap-3 rounded-tile bg-surface p-3 text-text' : formFull);
  const label = el('label', 'sr-only', 'Votre question');
  label.htmlFor = inputId;
  const question = el(
    'textarea',
    compact
      ? 'h-12 w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted disabled:cursor-not-allowed'
      : 'min-h-28 w-full flex-1 resize-none bg-transparent text-lg outline-none placeholder:text-muted disabled:cursor-not-allowed',
  );
  question.id = inputId;
  question.required = true;
  question.placeholder = 'Posez votre question ou décrivez votre besoin…';
  const send = el(
    'button',
    compact
      ? 'flex shrink-0 items-center gap-2 rounded-control bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50'
      : 'flex items-center gap-2 self-end rounded-control bg-primary px-6 py-3 font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
    'Lancer',
    icon(ArrowRight, 'size-4'),
  );
  send.type = 'submit';
  form.append(label, question, send);

  const scrollDown = () => log.scrollTo({ top: log.scrollHeight });

  function setBusy(busy: boolean) {
    question.disabled = busy;
    send.disabled = busy;
    if (!busy) question.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = question.value.trim();
    if (!text || send.disabled) return;
    question.value = '';
    if (!compact) form.className = formSmall;
    setBusy(true);
    log.append(
      el('li', 'flex flex-col gap-2', role('VOUS'), el('p', bubbleUser, text)),
      el('li', 'flex flex-col gap-2', role('ASSISTANT IA'), el('p', bubbleBot, home.reponse)),
    );
    const pending = thinking();
    log.append(pending);
    scrollDown();

    setTimeout(() => {
      const actions = el('li', 'flex flex-wrap gap-2');
      for (const id of home.fiches) {
        const brand = brands.find((b) => b.id === id);
        if (brand) actions.append(button(`#/marques/${id}`, brand.nom, false));
      }
      actions.append(button('#/prospection', `Voir les ${brands.length} propositions`, true));
      pending.replaceWith(actions);
      scrollDown();
      setBusy(false);
    }, THINKING_MS);
  });

  // Entrée envoie, Maj+Entrée va à la ligne
  question.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  if (!compact) {
    const title = el('h2', 'text-2xl font-semibold text-accent', "Votre objectif avec l'IA, en quelques mots.");
    title.id = 'chat-title';
    panel.setAttribute('aria-labelledby', 'chat-title');
    panel.append(title);
  }
  panel.append(log, form);
  return { panel, question };
}
