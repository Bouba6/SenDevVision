# Contribuer

`main` est la version en ligne. On n'y pousse pas directement : chaque changement passe par une branche et une pull request.

1. Partir de `main` à jour : `git switch main && git pull`
2. Créer une branche pour **un seul sujet** : `git switch -c feat/mon-sujet`
3. Vérifier : `npm run lint && npm test && npm run build`
4. Pousser et ouvrir une pull request vers `main`
5. Fusionner quand la CI est verte et qu'une autre personne a relu

| Préfixe | Pour |
| --- | --- |
| `feat/` | une nouveauté visible |
| `fix/` | une correction |
| `chore/` | l'outillage, la documentation, les dépendances |

Les messages de commit sont en français, au présent, et disent ce que le changement apporte : « Corrige le globe dans Safari : les cartes du fond restent derrière ».
