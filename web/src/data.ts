// Données de la version en ligne (ADR 0009) : des fichiers JSON servis avec le front,
// depuis web/public/data/. Le format est décrit dans docs/donnees.md.

export type ProspectSummary = {
  id: string;
  rang: number;
  nom: string;
  logo: string;
  score: number;
  region: string;
  description: string;
};

export type ProspectList = {
  titre: string;
  requete: string;
  filtre: string;
  tri: string;
  prospects: ProspectSummary[];
};

export type Home = {
  // Réponse scénarisée à toute question, suivie des fiches proposées
  reponse: string;
  fiches: string[];
};

export type Signal = {
  categorie: string;
  titre: string;
  source: string | null;
  date: string | null;
  utilite: string;
  question: string;
};

export type Fiche = {
  id: string;
  nom: string;
  logo: string;
  accroche: string;
  etiquettes: string[];
  score: number;
  visuels: Record<'vue_ensemble' | 'marche' | 'produits' | 'actualites' | 'preparation', string | null>;
  vue_ensemble: {
    indicateurs: { libelle: string; valeur: string }[];
    resume: string;
    opportunite: string;
  };
  marche: {
    image: string | null;
    tendances: { titre: string; evolution: string; angle: string }[];
    question: { texte: string; explication: string };
  };
  produits: {
    introduction: string;
    offre: { image: string | null; titre: string; texte: string; signature: string };
    chiffres: { valeur: string; libelle: string }[];
    valeurs: string[];
  };
  signaux: Signal[];
  preparation: {
    angle: { titre: string; texte: string };
    message: { objet: string; paragraphes: string[] };
    contact: { role: string; pourquoi: string; nom: string | null; email: string | null };
    question: { texte: string; objectif: string };
    a_confirmer: string;
  };
  donnees: {
    statut: 'réel' | 'simulé' | 'supposé';
    confiance: 'élevé' | 'moyen' | 'faible';
    sources: { titre: string | null; url: string | null; date: string | null }[];
  };
};

// Une seule lecture par fichier : revenir sur un écran ne refait pas la requête
const cache = new Map<string, Promise<unknown>>();

function load<T>(path: string): Promise<T | null> {
  if (!cache.has(path)) {
    const request = fetch(path).then((response) => {
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      // nginx et Vite répondent index.html pour un fichier absent : ce n'est pas du JSON
      if (!response.headers.get('content-type')?.includes('json')) return null;
      return response.json();
    });
    // Une erreur réseau ne reste pas en cache : « Réessayer » relance la requête
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return cache.get(path) as Promise<T | null>;
}

export const getHome = () => load<Home>('/data/accueil.json');
export const getProspects = () => load<ProspectList>('/data/prospects.json');
// null : la marque est dans la liste mais sa fiche n'existe pas encore
export const getFiche = (id: string) => load<Fiche>(`/data/prospects/${id}.json`);

export async function getSummary(id: string): Promise<ProspectSummary | undefined> {
  const list = await getProspects();
  return list?.prospects.find((prospect) => prospect.id === id);
}
