import { X } from 'lucide';
import { createChat } from './chat';
import { getHome, getProspects } from './data';
import { el, icon } from './dom';

// Petit chat flottant en bas à gauche, ouvert par le bouton ✦ des pages Prospection,
// Fiche et Préparer l'échange. Il garde sa conversation d'une page à l'autre.

let box: HTMLElement | null = null;
let opener: HTMLElement | null = null;

async function build(): Promise<HTMLElement> {
  const [home, list] = await Promise.all([getHome(), getProspects()]);
  if (!home || !list) throw new Error('Données absentes');
  const chat = createChat({ home, brands: list.prospects, inputId: 'mini-question', compact: true });

  const container = el(
    'section',
    'fixed right-4 bottom-4 left-4 z-40 overflow-hidden rounded-card bg-plum text-on-plum shadow-2xl sm:right-auto sm:w-96 lg:left-72',
  );
  container.id = 'mini-chat';
  container.hidden = true;
  container.setAttribute('aria-labelledby', 'mini-chat-title');

  const title = el('h2', 'font-semibold text-accent', 'Assistant IA');
  title.id = 'mini-chat-title';
  const close = el(
    'button',
    'rounded-control p-1 hover:bg-plum-soft focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none',
    icon(X, 'size-5'),
  );
  close.type = 'button';
  close.setAttribute('aria-label', 'Fermer le chat');
  close.addEventListener('click', () => closeMiniChat(true));

  container.append(el('div', 'flex items-center justify-between gap-4 px-5 pt-4', title, close), chat.panel);
  container.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMiniChat(true);
  });
  document.body.append(container);
  return container;
}

export function closeMiniChat(returnFocus = false) {
  if (!box || box.hidden) return;
  box.hidden = true;
  opener?.setAttribute('aria-expanded', 'false');
  if (returnFocus) opener?.focus();
}

export async function toggleMiniChat(button: HTMLElement) {
  if (box && !box.hidden) {
    closeMiniChat(true);
    return;
  }
  try {
    box ??= await build();
  } catch {
    return;
  }
  opener = button;
  box.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  box.querySelector<HTMLTextAreaElement>('#mini-question')?.focus();
}

// Un lien du chat change de page : le petit chat se referme
window.addEventListener('hashchange', () => closeMiniChat());
