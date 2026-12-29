# SenDev Vision

[![CI](https://github.com/Bouba6/SenDevVision/actions/workflows/ci.yml/badge.svg)](https://github.com/Bouba6/SenDevVision/actions/workflows/ci.yml)

Le site de SenDev Vision, une équipe de développeurs à Dakar : sites web, applications mobiles, solutions sur mesure, IA et cloud.

**En ligne : [sendevvision.com](https://sendevvision.com)**

![Page d'accueil](docs/accueil.jpg)

## Ce qu'il y a d'intéressant

**Des thèmes qui changent tout seuls.** Le site suit le calendrier : Noël, Nouvel An, Indépendance, Ramadan, Korité, Tabaski, Magal, Gamou, Octobre Rose et la CAN. Les fêtes musulmanes sont calculées avec le calendrier lunaire du navigateur, sans bibliothèque. Le reste de l'année, le site suit le mode clair ou sombre du visiteur.
→ [`src/lib/theme.js`](src/lib/theme.js), testé dans [`tests/theme.test.js`](tests/theme.test.js)

**Une ouverture qu'on traverse.** Pendant certaines fêtes, on entre dans le site en passant à travers le triangle du logo, au rythme du défilement.
→ [`FestiveOpening.jsx`](src/components/theme/FestiveOpening.jsx)

![Ouverture du Nouvel An](docs/nouvel-an.jpg)

**Un globe dessiné à la main.** Un canvas 2D avec projection, avions et trajets, sans moteur 3D. Les cartes qui tournent autour sont en CSS 3D, empilées à la main parce que Safari se trompait dans l'ordre de profondeur.
→ [`Globe.jsx`](src/components/effects/Globe.jsx), [`OrbitCards.jsx`](src/components/effects/OrbitCards.jsx)

**Quatre applications à essayer.** Un logiciel de gestion, un service de rendez-vous, une application de livraison et le site d'un lodge, sur la page `/demos`. Chacune a son identité, ses données d'exemple, ses versions téléphone et ordinateur, et n'est chargée que lorsqu'on la regarde. Les aperçus du site sont les vraies applications, réduites, qui se jouent toutes seules.
→ [`src/demos`](src/demos), [`DemoStage.jsx`](src/components/sections/DemoStage.jsx)

**Des animations qui restent légères.** Elles s'arrêtent hors de l'écran et respectent le réglage « réduire les animations ».
→ [`useCanvas.js`](src/lib/useCanvas.js)

**Deux langues, sans bibliothèque.** Le site s'affiche en français ou en anglais, dessins compris, et retient le choix du visiteur. Les phrases des composants s'écrivent côte à côte, `t("français", "English")` ; les textes de `src/data` ont leur version anglaise dans `src/data/en`. Un test signale tout texte de `src/data` sans traduction.
→ [`src/lib/language.js`](src/lib/language.js), testé dans [`tests/language.test.js`](tests/language.test.js)

**Lisible par Google.** À la construction, chaque page reçoit son fichier HTML, avec son texte, son titre, sa description et son image de partage : Google et les assistants d'IA lisent tout sans exécuter le site. Le plan du site est généré à partir de la même liste.
→ [`src/data/pages.js`](src/data/pages.js), [`server/sitePages.js`](server/sitePages.js), [`server/pageText.js`](server/pageText.js), testés dans [`tests/pages.test.js`](tests/pages.test.js)

**Une politique de sécurité stricte.** Tout est bloqué par défaut (`default-src 'none'`), puis autorisé au cas par cas.
→ [`vercel.json`](vercel.json)

## Technique

React 19, Vite 6, Tailwind CSS 4, Framer Motion, React Router 7. Formulaire de contact avec Web3Forms. Hébergé sur Vercel.

```
src/
  pages/         une page par route
  components/
    effects/     globe, orbite, titres animés
    theme/       fêtes et ouvertures
    sections/    blocs des pages
    ui/          boutons, champs, onglets
  demos/         applications à essayer, un dossier chacune
  data/          textes, services, équipe ; en/ pour l'anglais
  lib/           calendrier, canvas, formulaire
api/             fonctions Vercel : session, photos et textes de l'équipe
server/          code partagé par ces fonctions, pages HTML pour Google
tests/           calendrier des fêtes, traductions, pages, admin de l'équipe
```

## Lancer le projet

Il faut Node.js 22 ou plus.

```bash
npm install
cp .env.example .env.local
npm run dev
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | site en local |
| `npm run lint` | vérifie le code |
| `npm test` | teste le calendrier des fêtes, les traductions, les pages et l'admin |
| `npm run build` | prépare la version en ligne |

Sans la clé `WEB3_FORMS_API_KEY`, tout fonctionne sauf l'envoi du formulaire.

## Modifier l'équipe

La page `/admin`, protégée par mot de passe, permet de changer la photo, le titre et le descriptif de chaque membre sans toucher au code. Un texte modifié ici s'affiche tel quel dans les deux langues. En ligne, il faut un stockage Vercel Blob **privé** relié au projet et la variable `ADMIN_PASSWORD` (16 caractères au moins) ; sans elle, l'admin reste fermé. En local, `ADMIN_PASSWORD` se met dans `.env.local` et tout est enregistré dans `.photos/`.

## Travailler à plusieurs

Une branche par sujet, une pull request, la CI, puis `main`. Les règles sont dans [CONTRIBUTING.md](CONTRIBUTING.md).

L'équipe : [les contributeurs](https://github.com/Bouba6/SenDevVision/graphs/contributors). Une partie des animations est adaptée de [21st.dev](https://21st.dev) et de Trove ; l'origine est notée en tête des fichiers concernés.
