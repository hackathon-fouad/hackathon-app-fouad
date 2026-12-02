import { ArrowRight } from 'lucide';
import type { Fiche } from './data';
import { el, icon, link } from './dom';
import { brandHeader, breadcrumb, dataNote, identityOf, pageTop, sageColumn } from './layout';
import { brandScreen } from './fiche';
import type { Screen } from './router';

// « Préparer l'échange » (maquette v3) : l'angle, le message de premier contact
// et les repères avant de contacter la marque. Contenu : bloc « preparation » du JSON.

// Utilisateur de la maquette : il n'y a pas encore de compte
const SENDER = ['Jordan Dubois', 'Givaudan'];

const label = (text: string) => el('p', 'text-sm font-semibold text-primary', text);

function messageText(fiche: Fiche): string {
  const { paragraphes } = fiche.preparation.message;
  return ['Bonjour,', ...paragraphes, ['Bien à vous,', ...SENDER].join('\n')].join('\n\n');
}

function messageBlock(fiche: Fiche): HTMLElement {
  const { objet, paragraphes } = fiche.preparation.message;
  const box = el(
    'div',
    'flex flex-col gap-6 rounded-tile bg-panel p-8 text-lg',
    el('div', 'flex flex-col gap-2', el('p', 'text-sm text-muted', 'OBJET'), el('p', 'font-semibold', objet)),
    el('hr', 'border-border'),
    el('p', '', 'Bonjour,'),
  );
  for (const paragraph of paragraphes) box.append(el('p', '', paragraph));
  const signature = el('p', '', 'Bien à vous,');
  for (const line of SENDER) signature.append(el('br'), line);
  box.append(signature);
  return box;
}

function actions(fiche: Fiche): HTMLElement {
  const { objet } = fiche.preparation.message;
  const status = el('p', 'text-sm text-sage-ink');
  status.setAttribute('role', 'status');

  const copy = el(
    'button',
    'rounded-control border-2 border-primary px-7 py-3 font-semibold text-primary hover:bg-primary-soft focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none',
    'Copier le message',
  );
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`Objet : ${objet}\n\n${messageText(fiche)}`);
      status.textContent = 'Message copié.';
    } catch {
      status.textContent = 'Copie impossible : sélectionnez le texte à la main.';
    }
  });

  // Ouvre la messagerie de l'utilisateur avec l'objet et le texte déjà remplis
  const params = new URLSearchParams({ subject: objet, body: messageText(fiche) });
  const mail = link(
    `mailto:${fiche.preparation.contact.email ?? ''}?${params.toString().replaceAll('+', '%20')}`,
    'flex items-center gap-2 rounded-control bg-primary px-7 py-3 font-semibold text-on-primary hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none',
    'Ouvrir dans ma messagerie',
    icon(ArrowRight, 'size-4'),
  );

  return el('div', 'flex flex-col gap-4', el('div', 'flex flex-wrap items-center gap-4', copy, mail, status));
}

function contactCard(fiche: Fiche): HTMLElement {
  const { contact } = fiche.preparation;
  const known = contact.nom
    ? el('p', 'text-lg', contact.email ? `${contact.nom} · ${contact.email}` : contact.nom)
    : el('p', 'text-lg', 'Nom et coordonnées à confirmer avant l’envoi.');
  return el(
    'li',
    'flex flex-col gap-4 rounded-card bg-surface p-7',
    el('p', 'text-sm font-semibold', '01  QUI CONTACTER ?'),
    el('h4', 'text-2xl font-semibold', contact.role),
    el('p', 'text-lg', contact.pourquoi),
    el('div', 'flex flex-col gap-2 rounded-tile bg-panel p-5', el('p', 'font-semibold', contact.nom ? 'Contact identifié' : 'Contact à identifier'), known),
    el('p', '', `Rechercher ce rôle dans l’équipe ${fiche.nom} sur LinkedIn ou sur le site de la marque.`),
  );
}

function hintCard(step: string, title: string, highlight: string | null, text: string): HTMLElement {
  return el(
    'li',
    'flex flex-col gap-4 rounded-card bg-surface p-7',
    el('p', 'text-sm font-semibold', step),
    el('h4', 'text-2xl font-semibold', title),
    highlight ? el('p', 'text-2xl font-semibold', highlight) : null,
    el('p', 'text-lg', text),
  );
}

export const showPreparation: Screen = async (route, isCurrent) => {
  if (route.view !== 'preparation') return;
  const page = document.querySelector<HTMLElement>('#page')!;
  const ficheHref = `#/marques/${route.id}`;
  breadcrumb(
    { label: 'Accueil', href: '#/' },
    { label: 'Prospection', href: '#/prospection' },
    { label: 'Fiche entreprise', href: ficheHref },
    { label: "Préparer l'échange" },
  );
  const brand = await brandScreen(route, isCurrent, () => void showPreparation(route, isCurrent));
  if (!brand?.fiche) return;
  const fiche = brand.fiche;
  const { angle, question, a_confirmer } = fiche.preparation;

  const main = el(
    'section',
    'flex flex-col gap-8 rounded-card bg-surface p-8 lg:col-span-2',
    el(
      'div',
      'flex flex-col gap-2',
      el('h2', 'text-3xl font-bold', "Préparer l'échange"),
      el('p', 'text-lg text-muted', 'Le bon interlocuteur, un angle pertinent et un message pour engager la conversation.'),
    ),
    el(
      'div',
      'flex flex-col gap-4 rounded-tile bg-panel p-8',
      label('01  L’ANGLE À PRIVILÉGIER'),
      el('h3', 'text-2xl font-semibold', angle.titre),
      el('p', 'text-lg text-muted', angle.texte),
    ),
    el('div', 'flex flex-col gap-2', label('02  VOTRE MESSAGE'), el('h3', 'text-2xl font-semibold', 'Un premier contact, prêt à personnaliser')),
    messageBlock(fiche),
    actions(fiche),
    // En ligne, le message est rédigé à l'avance (ADR 0009) : on ne prétend pas qu'il vient de l'IA
    el('p', 'text-sm text-muted', 'Brouillon pré-rédigé pour la démonstration · À relire et personnaliser avant envoi.'),
  );

  const side = sageColumn('Avant de prendre contact', 'Les repères pour un premier échange utile.', [
    contactCard(fiche),
    hintCard('02  OUVRIR LA DISCUSSION', 'La question à lui poser', `« ${question.texte} »`, question.objectif),
    hintCard('03  PENDANT L’ÉCHANGE', 'Les éléments à confirmer', null, a_confirmer),
  ]);

  page.replaceChildren(
    pageTop({ href: ficheHref, label: 'Retour à la fiche entreprise' }),
    brandHeader(identityOf(fiche), fiche.visuels.preparation),
    el('div', 'grid gap-6 lg:grid-cols-3', main, side),
    dataNote(fiche),
  );
};
