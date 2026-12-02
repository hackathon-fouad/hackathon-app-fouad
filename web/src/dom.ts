import { createElement, type IconNode } from 'lucide';

// Petits outils pour construire le DOM sans framework (ADR 0001).
// Les classes sont toujours des chaînes complètes, jamais concaténées (ADR 0006).

type Child = Node | string | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  for (const child of children) if (child) element.append(child);
  return element;
}

export function link(href: string, className: string, ...children: Child[]): HTMLAnchorElement {
  const anchor = el('a', className, ...children);
  anchor.href = href;
  return anchor;
}

export function img(src: string, alt: string, className: string): HTMLImageElement {
  const image = el('img', className);
  image.src = src;
  image.alt = alt;
  image.loading = 'lazy';
  return image;
}

export function icon(node: IconNode, className: string): SVGElement {
  const svg = createElement(node);
  svg.setAttribute('class', className);
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}

// 1 → « 01 »
export const pad = (value: number) => String(value).padStart(2, '0');

// Texte connu ou mention à compléter
export const orTodo = (value: string | null) => value ?? '(à renseigner)';
