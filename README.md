# FinoRevision

Site de révision personnel du cours **« Management of information systems »** (UE 535, Cnam-Intec, cours en anglais), construit à partir de `FHH.pdf`. Une seule application **Nuxt 4** (Nuxt UI) : pages Vue + API serveur Nitro + base **SQLite** (Drizzle). Pas d'authentification : un seul utilisateur.

## Fonctionnalités

- **Accueil** : liste des chapitres, progression de chacun et progression globale.
- **Page chapitre**, avec trois onglets :
  - **Fiche** : synthèse structurée du chapitre (markdown) ;
  - **Flashcards** : cartes retournables, à marquer « je sais » ou « à revoir », avec filtre ;
  - **Quiz** : QCM corrigés immédiatement, score et explications.
- **Révision rapide** : quiz mélangé sur l'ensemble des chapitres.
- **Cas pratiques** : sujets d'examen et devoirs (énoncés en anglais, recopiés des PDF), questions ouvertes avec **réponse personnelle enregistrée en base**, **corrigé proposé** affichable à la demande et liens vers les chapitres concernés.

- **Site bilingue FR/EN**, **figures** du cours et **schémas Mermaid** dans les fiches (voir sections ci-dessous).

> ⚠️ **Les corrigés des cas pratiques ne sont pas officiels.** Ils sont proposés à partir des notions du cours FHH et peuvent contenir des erreurs ou des hypothèses : à vérifier par vos soins.

## Site bilingue (FR / EN)

- Le bouton **FR / EN** de l'en-tête change la langue de l'interface (dictionnaires `app/locales/fr.ts` et `en.ts`) **et** celle du contenu pédagogique (titres, fiches, flashcards, questions, explications, cas pratiques et corrigés).
- La langue est mémorisée dans le cookie `langue` (français par défaut). La progression, les résultats et les réponses personnelles sont **communs** aux deux langues.
- Le contenu anglais se trouve dans `contenu/en/` (`chapitre-0X.json`) et `contenu/en/cas/` ; il suit la **terminologie exacte du cours** (`sources/`). Chaque fichier anglais a la même structure et le même nombre de fiches, flashcards, questions et réponses que son équivalent français.
- Les énoncés des cas pratiques sont en anglais dans les deux versions (langue de l'examen) ; seuls les corrigés proposés sont traduits.

## Figures et schémas

- **Figures** : images extraites des PDF dans `public/figures/` (servies sous `/figures/<nom>.png`). Le nom indique la source : `fhh-p025-1.png` = `FHH.pdf`, page 25, première figure ; `examen-2026-p006-1.png` = sujet d'examen 2026, page 6. L'index complet est dans `contenu/figures.json`. Dans les fiches, chaque figure est suivie d'une légende avec la page source ; un clic sur l'image l'ouvre en grand.
- **Schémas Mermaid** : écrits dans le markdown des fiches (blocs ```` ```mermaid ````, types `flowchart`, `mindmap`, `timeline`) à partir du seul contenu du cours, et rendus dans le navigateur par `app/components/ContenuMarkdown.vue` (thème clair ou sombre selon le mode). Si un schéma est invalide, son code est affiché à la place.

## Prérequis

- **Node.js 22 ou plus récent**, avec npm.
- (Optionnel) Docker et Docker Compose.

## Installation et lancement en développement

```bash
npm install
npm run dev
```

Le site est disponible sur http://localhost:3000.

Autres commandes : `npm run build` (construction), `npm run preview` (aperçu du build), `npx nuxi typecheck` (vérification des types).

## Base de données

- Fichier SQLite : `.data/revision.sqlite` (modifiable avec la variable d'environnement `CHEMIN_BASE`).
- Au démarrage, les tables sont **créées automatiquement** (les colonnes manquantes sont ajoutées par `ALTER TABLE`) et le contenu de `contenu/` est **synchronisé** : les textes sont mis à jour depuis les JSON **sans effacer la progression**.
- **Réinitialiser** (tout recharger, en perdant progression, résultats et réponses) : arrêter le serveur, supprimer `.data/revision.sqlite` (et les éventuels `.data/revision.sqlite-wal` et `-shm`), puis relancer.

## Version en ligne (GitHub Pages)

Le site est publié en version statique à l'adresse **https://<compte>.github.io/finorevision/** (remplacer `<compte>` par le nom du compte GitHub qui héberge le dépôt).

- **Déploiement automatique** : à chaque push sur la branche `main`, le workflow `.github/workflows/deploy-pages.yml` génère le site (`npm run generate:pages`) puis le publie sur GitHub Pages. Il peut aussi être lancé à la main depuis l'onglet **Actions**.
- **Différence avec la version serveur** : en version statique, il n'y a ni API ni base SQLite. La progression, les statuts des flashcards et les réponses personnelles sont enregistrés **dans le navigateur** (localStorage). Elles sont donc propres à chaque navigateur et à chaque appareil. Effacer les données du site dans le navigateur les réinitialise.
- **Tester localement la version statique** :

  ```bash
  npm run generate:pages
  ```

  Le site statique est produit dans `.output/public`. Il suffit ensuite de le servir (par exemple avec `npx serve .output/public`) pour le prévisualiser.
- **Les PDF originaux ne sont pas dans le dépôt** : `FHH.pdf` et les sujets d'examen sont exclus par `.gitignore` (règle `*.pdf`) et ne doivent pas être ajoutés au dépôt.

## Lancement avec Docker

```bash
docker compose up --build
```

Le site est disponible sur http://localhost:3000. La base est stockée dans le volume nommé `donnees_revision` (monté sur `/donnees`) et survit aux redémarrages.

- Arrêter : `docker compose down` (conserve les données).
- **Réinitialiser** la base : `docker compose down -v` (supprime le volume ; le contenu est rechargé au prochain démarrage).

## API (préfixe `/api`)

Toutes les routes GET de contenu acceptent **`?langue=fr|en`** (français par défaut) et renvoient le contenu pédagogique dans cette langue, avec la même forme JSON.

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/sante` | Vérification : `{ ok, chapitres }` |
| GET | `/api/chapitres?langue=` | Liste des chapitres avec progression |
| GET | `/api/chapitres/:id?langue=` | Chapitre avec fiches et flashcards |
| GET | `/api/chapitres/:id/quiz?langue=` | Questions du quiz d'un chapitre |
| GET | `/api/revision-rapide?nombre=N&langue=` | Questions tirées au hasard (tous chapitres) |
| GET | `/api/resultats` | Historique des résultats |
| POST | `/api/resultats` | Enregistre un résultat `{ chapitreId, type, score, total }` |
| PATCH | `/api/flashcards/:id` | Change le statut `{ statut }` (`nouvelle`, `je_sais`, `a_revoir`) |
| GET | `/api/cas-pratiques?langue=` | Liste des cas pratiques avec avancement |
| GET | `/api/cas-pratiques/:id?langue=` | Détail d'un cas (contexte, annexes, parties, questions, corrigés) |
| PATCH | `/api/questions-cas/:id` | Enregistre la réponse personnelle `{ reponsePersonnelle }` |

## Tables

`chapitres`, `fiches`, `flashcards` (statut), `questions`, `reponses`, `resultats`, `cas_pratiques`, `questions_cas` (corrigé, réponse personnelle). Les textes pédagogiques existent en deux versions (colonnes françaises et colonnes `_en`). Schéma Drizzle : `server/database/schema.ts`.

## Arborescence

```
app/                 Interface Nuxt (pages, composants, composables, types)
  pages/             accueil, chapitres/[id], revision-rapide, cas-pratiques/
  components/        OngletFiche, PaquetFlashcards, QuizInteractif, ContenuMarkdown
  locales/           dictionnaires de l'interface (fr.ts, en.ts)
  composables/       useApi, useLangue
server/
  api/               routes de l'API
  database/          schéma Drizzle
  plugins/           création des tables et chargement du contenu au démarrage
  utils/             connexion SQLite, chargement du contenu
contenu/             contenu pédagogique en JSON, version française (chapitres, cas/, figures.json)
  en/                version anglaise (chapitres, cas/)
public/figures/      figures extraites des PDF
sources/             textes bruts extraits des PDF
Dockerfile, docker-compose.yml, .dockerignore
```

## Modifier le contenu

Éditer les fichiers `contenu/chapitre-0X.json` et `contenu/cas/*.json` **et leurs équivalents anglais** `contenu/en/...` (mêmes nombres de fiches, flashcards, questions et réponses), puis **redémarrer le serveur** (les JSON sont embarqués dans le build : après modification, relancer `npm run dev` ou reconstruire l'image). La synchronisation au démarrage met à jour les textes **sans effacer la progression**. Pour tout réinitialiser, supprimer `.data/revision.sqlite` (voir ci-dessus).
