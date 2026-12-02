import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import { createIcons, Globe, History, House, Plus, ScanEye } from 'lucide';
import { showFiche } from './fiche';
import { showHome } from './home';
import { goToChat } from './layout';
import { showPreparation } from './preparation';
import { showProspection } from './prospection';
import { initRouter } from './router';
import './style.css';

// Remplace chaque <i data-lucide="…"> de index.html par son icône SVG, au trait fin
createIcons({
  icons: { Globe, History, House, Plus, ScanEye },
  attrs: { 'stroke-width': 1.5 },
});

// « Nouvelle recherche » ramène au chat de l'accueil, curseur dans la saisie
document.querySelector('[data-new-search]')!.addEventListener('click', goToChat);

initRouter({
  home: showHome,
  prospection: showProspection,
  fiche: showFiche,
  preparation: showPreparation,
});
