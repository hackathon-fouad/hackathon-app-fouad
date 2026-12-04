# Rétrospective IA

Deux sujets : l'IA **dans le produit** (le copilote de l'équipe data) et l'IA **pour coder** (Claude Code et les autres agents).

## L'IA dans le produit

### Les faits

- 2026-11-09 : ADR 0003, appel direct à Ollama via l'API compatible OpenAI. Remplacé le 2026-11-12 par l'ADR 0007 : on appelle le copilote de l'équipe data, qui fait la recherche dans ses documents (ChromaDB) ([#25](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/25)).
- 2026-11-12 : `llama3.2:3b` sur le processeur met 107 à 132 s par réponse, et nginx coupe à 120 s ([#26](https://github.com/hackathon-fouad/hackathon-app-fouad/issues/26)). Avec l'Ollama du Mac, 24 à 29 s ([#27](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/27), ADR 0008).
- 2026-12-02 : aucun hébergement gratuit ne fait tourner un modèle de 2 Go. En ligne, le chat est scénarisé (ADR 0009, ADR 0010).

### Mon avis

Un petit modèle local suffit pour une démo sur sa machine, pas pour un produit en ligne : 30 s à 2 min de réponse, c'est trop pour un commercial entre deux rendez-vous, et le coût d'un serveur à carte graphique dépasse le budget. Pour ce besoin (classer 9 marques, rédiger une fiche), des réponses préparées par l'équipe data et relues donnent un meilleur résultat qu'un modèle de 3 milliards de paramètres qui peut inventer des chiffres. L'IA garde un intérêt pour produire ces fiches en amont, pas pour répondre en direct.

## L'IA pour coder

### Les exemples

- **Encadrer l'agent avant de le laisser écrire.** [`AGENTS.md`](../../AGENTS.md) (2026-11-10, [#9](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/9)) liste pour chaque ADR « ce que tu ne proposes pas » (React, un ORM, le SDK `openai`…). Les ADR sont écrits d'abord, pour fixer le périmètre que l'agent ne doit pas dépasser : avec ce cadre, je n'ai pas eu à refuser de choix hors stack.
- **Des règles qui viennent de risques vus.** « N'invente pas de contenu de marque dans le code » et « Ne présente pas le chat comme une IA » (AGENTS.md) : sur des marques réelles, un texte inventé par l'IA passerait pour une information vérifiée.
- **Une erreur livrée :** le script `prepare` lançait `husky` sans condition ; Vercel, qui n'installe pas les outils de la racine, a échoué au premier déploiement ([#41](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/41)). Le cas « installation sans outils de dev » n'avait été pensé ni par moi ni par l'agent.
- **Un audit par l'agent (2026-12-04)** a relevé des oublis dans l'API : pas de limite de taille sur `POST /api/questions`, une panne du copilote renvoyée en 500 HTML au lieu d'une 502 JSON comme les autres routes. Le lint et les types passaient : ces défauts ne se voient qu'à la relecture.
- **Des pull requests rédigées avec l'agent**, par exemple [#41](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/41) : même format (`Closes #N`, section « Simulé »), historique homogène. Au total, environ 80 à 90 % du code et de la documentation ont été écrits avec l'agent, puis relus par moi.
- **Une conversation plutôt qu'un prompt parfait.** Je pars d'une demande précise (une issue, un écran de la maquette), puis je poursuis l'échange pour vérifier que ce que l'agent propose correspond à ce que je dois livrer pour le hackathon, et je corrige au fil des réponses. Exemple : la refonte v3 ([#38](https://github.com/hackathon-fouad/hackathon-app-fouad/issues/38) → [#39](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/39)), partie de la maquette Figma et du format des données, ajustée écran par écran. Le revers : quand le contexte manque à l'agent, l'échange ne le compense pas (l'erreur husky de #41 ci-dessus).

### Mon avis

L'agent accélère surtout ce qui est cadré : écrans d'après une maquette, routes avec validation, documentation au bon format. Il se trompe là où le contexte manque (l'environnement Vercel, les cas d'erreur entre deux services). Il ne remplace pas une relecture : le lint et `tsc` passent, et les oublis restent.

### Les risques vus, et ma réponse de tech-lead

| Risque | Réponse |
|---|---|
| L'agent propose des choix hors ADR | Tableau « ce que tu ne proposes pas » dans `AGENTS.md`, chargé à chaque session |
| Contenu inventé sur des marques réelles | Les contenus viennent seulement des JSON de l'équipe data ; mention « données simulées » sur chaque page |
| Secret écrit dans le code | Règle dans `AGENTS.md`, `.env` ignoré par git et par Docker, `npm audit` en CI |
| Code fusionné sans être compris | `qualite` obligatoire ; à ajouter : une relecture humaine avant `main` (voir la rétrospective collaboration) |
| Démo qui laisse croire à une vraie IA | Chat annoncé comme scénarisé, dans le README, l'ADR 0010 et à l'oral |
