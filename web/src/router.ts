// Navigation par l'adresse (#/…) : le bouton précédent du navigateur fonctionne,
// sans bibliothèque de routage.
//   #/                              l'accueil et son chat
//   #/prospection                   les 9 marques
//   #/marques/<id>                  la fiche d'une marque (4 onglets)
//   #/marques/<id>/preparation      « Préparer l'échange »

export type Route =
  | { view: 'home' }
  | { view: 'prospection' }
  | { view: 'fiche'; id: string }
  | { view: 'preparation'; id: string };

const TITLES: Record<Route['view'], string> = {
  home: 'Accueil',
  prospection: 'Marques à explorer',
  fiche: 'Fiche entreprise',
  preparation: "Préparer l'échange",
};

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '').split('?')[0];
  if (path === '/prospection') return { view: 'prospection' };
  const brand = path.match(/^\/marques\/([a-z0-9-]{1,100})(\/preparation)?$/);
  if (brand) return brand[2] ? { view: 'preparation', id: brand[1] } : { view: 'fiche', id: brand[1] };
  return { view: 'home' };
}

export type Screen = (route: Route, isCurrent: () => boolean) => Promise<void> | void;

export function initRouter(screens: Record<Route['view'], Screen>) {
  const page = document.querySelector<HTMLElement>('#page')!;
  const scroller = document.querySelector<HTMLElement>('#scroller')!;
  let renderId = 0;

  function render() {
    const route = parseRoute(location.hash);
    const id = ++renderId;
    document.title = `Givaudan · ${TITLES[route.view]}`;

    // « Marques » reste actif sur la prospection, la fiche et la préparation
    const section = route.view === 'home' ? 'home' : 'brands';
    for (const item of document.querySelectorAll('[data-nav]')) {
      if (item.getAttribute('data-nav') === section) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }

    page.replaceChildren();
    scroller.scrollTo(0, 0);
    window.scrollTo(0, 0);
    // Un écran lent ne doit pas écraser celui qu'on a ouvert entre-temps
    void screens[route.view](route, () => id === renderId);
  }

  window.addEventListener('hashchange', render);
  render();
}
