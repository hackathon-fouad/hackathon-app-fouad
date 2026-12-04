# 0009. Mettre en ligne un front statique alimenté par des fichiers JSON

- Statut : acceptée, complétée par [0010](0010-deploiement.md)
- Date : 2026-12-02
- Décideurs : Fouad

## Contexte

La soutenance du 4 décembre 2026 demande un prototype en ligne. Le copilote de l'équipe data (ADR 0007) a besoin d'Ollama et d'un modèle de 2 Go : aucun hébergement gratuit ne le fait tourner, et l'équipe n'a pas de budget pour un serveur. La maquette Figma v3 change aussi tout le front : accueil avec un chat, prospection de 9 marques, fiche entreprise en 4 onglets, préparation de l'échange. Ses contenus (logos, visuels, textes par marque) ne viennent pas du copilote : l'équipe data les rédige à part.

## Options

1. Héberger le copilote et Ollama sur un serveur : le chat reste réel, mais c'est payant et lent sans carte graphique.
2. Héberger l'API Express et une base Supabase qui stocke des réponses préparées : gratuit, mais deux services de plus à configurer et à maintenir pour des données fixes.
3. Front statique sur Vercel, qui lit des fichiers JSON et des images servis avec lui (`web/public/`) : gratuit, aucun serveur, les données se remplacent sans toucher au code.

## Décision

Nous choisissons l'option 3. Le front ne passe plus par l'API : il lit `web/public/data/` (format dans `docs/donnees.md`) et affiche `web/public/images/`. En ligne, le chat de l'accueil est scénarisé : la même réponse à toute question, puis les fiches disponibles. Vercel construit `web/` avec le preset Vite (Root Directory `web`).

## Conséquences

- Positives : mise en ligne gratuite et sans serveur, réponses instantanées, l'équipe data livre ses contenus par simple fichier. `docker compose up` sert le même front.
- Négatives, à accepter : le front n'utilise plus l'IA, ni l'API Express, ni PostgreSQL ; ils restent dans `compose.yaml` mais ne sont plus montrés par l'interface. Le chat est simulé, et les données sont simulées : il faut l'annoncer à l'oral, et chaque page le mentionne. Les logos et visuels appartiennent aux marques réelles citées : usage pédagogique uniquement.
- À revoir si : un hébergement du copilote devient possible, ou si le projet continue après le hackathon. Le chat devra alors rappeler `POST /api/questions`.
