# Rétrospective collaboration

> Premier jet rédigé à partir de l'historique du dépôt. Les passages `À COMPLÉTER` demandent un souvenir ou un avis que le dépôt ne contient pas.

## Le contexte

Un seul développeur sur ce dépôt (tech-lead), une équipe data qui maintient le copilote dans son propre dépôt ([`sergiovanni/Casque-projet_data`](https://github.com/sergiovanni/Casque-projet_data)) et fournit les contenus des marques. Deux semaines : 10–12 novembre 2026, puis 2–4 décembre 2026.

## Les faits

| Date | Fait | Lien |
|---|---|---|
| 2026-11-10 | Socle : README, ADR, CI, modèles d'issues, `openapi.yaml`, `AGENTS.md` | [#1](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/1), [#3](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/3), [#8](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/8), [#9](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/9) |
| 2026-11-12 | 10 pull requests fusionnées en une journée, de `docker compose up` au chat interactif | [#12](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/12) à [#35](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/35) |
| 2026-11-12 | L'API appelle le copilote de l'équipe data, construit depuis son dépôt et figé sur un commit (ADR 0007) | [#25](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/25) |
| 2026-11-12 | Le copilote met 107 à 132 s à répondre, nginx coupe à 120 s : erreurs 504. Corrigé par le délai à 300 s et l'Ollama du Mac (24 à 29 s) | [#26](https://github.com/hackathon-fouad/hackathon-app-fouad/issues/26), [#27](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/27) |
| 2026-12-02 | Maquette v3 : refonte complète du front, qui lit les JSON de l'équipe data au lieu de l'API | [#38](https://github.com/hackathon-fouad/hackathon-app-fouad/issues/38), [#39](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/39) |
| 2026-12-02 | Incohérence dans les données livrées : Laboratoires de Biarritz à 98/100 au 4e rang, signalée à l'équipe data | [#39](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/39) |
| 2026-12-02 | Premier déploiement Vercel en échec (`husky: command not found`), corrigé dans la journée | [#41](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/41) |
| 11-12 → 12-03 | 6 pull requests Dependabot jamais traitées (actions GitHub, dépendances npm) | [#14](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/14), [#15](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/15), [#16](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/16), [#36](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/36), [#37](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/37), [#43](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/43) |

## Ce qui a marché

- **Une frontière nette avec l'équipe data.** Le copilote est appelé sur un contrat (`POST /ask`), jamais copié ni modifié ici ; il est figé sur un commit, et on change ce commit par pull request (ADR 0007). Pour la v3, le format des données est écrit dans [`docs/donnees.md`](../donnees.md) : l'équipe data livre des fichiers, sans toucher au code.
- **Chaque changement a une issue, une pull request et un `Closes #N`.** L'historique se relit sans moi.
- **Les problèmes sont mesurés avant d'être corrigés.** #26 donne des temps (36 s de lecture, 70 s d'écriture), #27 la mesure après correction.

## Ce qui n'a pas marché, et ma part

- **Personne n'a relu mes pull requests.** Toutes sont ouvertes et fusionnées par moi, souvent dans l'heure. La règle « `qualite` vert » remplaçait la relecture, alors qu'elle ne voit ni la logique ni la cohérence avec les ADR. C'est mon choix de tech-lead, pour aller vite.
- **Les mises à jour de dépendances ont été ignorées trois semaines.** J'ai activé Dependabot (#2) sans prévoir qui traitait ses pull requests.
- **Le changement de cap du 2 décembre est arrivé tard.** La décision de ne pas mettre l'IA en ligne (ADR 0009) a été prise deux jours avant la démo, avec une refonte complète du front le même jour. L'hébergement de l'IA aurait dû être étudié dès la semaine 1.
- **Le déploiement n'a pas été testé avant le jour même** : l'échec husky (#41) aurait été vu plus tôt avec une prévisualisation Vercel dès la première semaine.
- `À COMPLÉTER` : comment se passaient les échanges avec l'équipe data (canal, fréquence, délais de réponse), et un moment précis où la communication a coincé ou a bien marché.

## Actions

| Action | Vérifiable par |
|---|---|
| Une pull request vers `main` n'est fusionnée qu'après la relecture d'une autre personne (équipe data ou binôme) | Règle de protection de branche « 1 approbation » sur `main` |
| Traiter les pull requests Dependabot chaque lundi : fusion ou fermeture motivée | Aucune pull request Dependabot ouverte depuis plus de 7 jours |
| Déployer une prévisualisation dès la première semaine d'un projet | Un lien de prévisualisation dans la première pull request |
| Écrire l'ADR d'hébergement avant de choisir la stack de l'IA | Date de l'ADR antérieure à celle de la première pull request IA |
| `À COMPLÉTER` : une action sur la communication avec l'équipe data | |
