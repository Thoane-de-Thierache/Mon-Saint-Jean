# Mon Saint Jean

**La trousse numérique libre du typographe traditionnel.**

Un projet personnel de **Thoane**, né de la pratique de la composition au plomb. Un Saint Jean désigne aussi, en France, la trousse d'outils du typographe : composteur, typomètre, pince Bruxelles et autres instruments personnels.

## Version 0.1.0 — prototype d'atelier

- Le typomètre : conversions métriques, Didot, Pica historique, DTP/PostScript et pouces ; notation composée en cicéros ou picas.
- La calculatrice : addition, soustraction, multiplication et division de mesures.
- La galée : hauteur de composition et nombre de lignes selon le corps et le blanc entre lignes.
- Le composteur : blanc à répartir et répartition selon un pas de 1, ½ ou ¼ de point.

L'application est une PWA en HTML, CSS et JavaScript, sans dépendance d'exécution ni serveur de données. Elle est conçue pour être installable et utilisable hors connexion après le premier chargement, sur un navigateur compatible. Elle ne contient pas de suivi publicitaire ; le choix clair/sombre est stocké localement.

## Utilisation

Le site peut être publié avec GitHub Pages (Settings → Pages → Deploy from a branch → main / (root)). Le lien attendu, après publication, est https://thoane-de-thierache.github.io/Mon-Saint-Jean/ .

Dans Chrome Android, utiliser le menu d'installation ou d'ajout à l'écran d'accueil. Sur iOS, utiliser Safari → Partager → Sur l'écran d'accueil.

Le séparateur décimal peut être une virgule ou un point. Avec l'unité cicéro ou pica, la notation `15:7` indique 15 unités plus 7 points du même système.

## Développement

Aucune compilation ni installation de dépendance n'est nécessaire. Pour tester en local :

```sh
python3 -m http.server 8000
# Puis ouvrir http://localhost:8000/
node --test tests/calculs.test.mjs
```

Le service worker nécessite HTTPS ou localhost. Voir [les conventions de mesure](docs/mesures.md) pour les facteurs utilisés et les limites physiques. Le calcul de justification fournit des combinaisons mathématiques, ne vérifie pas le matériel réellement disponible en casse.

## Contributions

Les retours de typographes sont bienvenus via [les issues](../../issues). Indiquer la version, l'outil, les unités, les valeurs saisies, le résultat attendu et le résultat obtenu. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Le code et les créations originales du projet sont distribués sous licence GPL-3.0-only. Voir [LICENSE](LICENSE). © 2027 Thoane.

Les noms et marques des tiers servent uniquement à identifier les systèmes de mesure ou navigateurs.
