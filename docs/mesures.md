# Conventions de mesure et hypothèses (0.1.0)

Les facteurs sont explicitement définis dans `src/calculs.mjs`, en millimètres.
Les calculs conservent leur précision numérique et arrondissent uniquement l'affichage.

| Unité | Convention du prototype |
|---|---|
| mm, cm | 1 cm = 10 mm |
| Pouce | 25,4 mm |
| Point Didot (dd) | 1000/2660 mm, soit environ 0,37593985 mm |
| Cicéro (cc) | 12 points Didot |
| Point anglo-américain historique (pt hist.) | 0,013837 pouce, soit 0,3514598 mm |
| Pica historique | 12 points anglo-américains historiques |
| Point DTP (pt DTP) | 25,4/72 mm |
| Pica DTP | 12 points DTP |

Ces valeurs sont des conventions de calcul documentées, non des mesures garanties des caractères ou instruments conservés en atelier. Les définitions historiques varient légèrement. La convention Didot a été choisie pour le prototype et reste à vérifier avec les typomètres utilisés dans les ateliers. Le point Fournier et les autres variantes seront envisagés après validation des sources.

Références de comparaison :
- [Unitarium, Font Size Converter](https://www.unitarium.com/font) : convention Didot 1/2660 m ; attention à sa convention Pica historique qui diffère légèrement de celle utilisée ici.
- [Peter Wilson, The Memoir Class, Terminology](https://www.cs.cmu.edu/afs/cs/misc/tex/common/teTeX-3.0-distrib/share/texmf/doc/latex/memoir/memman.pdf) : Didot arrondi à 0,3759 mm, point anglo-américain de 0,013837 pouce, et point PostScript.
- [mp-units, système typographique](https://mpusz.github.io/mp-units/HEAD/reference/systems_reference/systems/typographic/) : distinction des systèmes historiques et DTP.

## Galée
Une composition de N lignes de corps C et de blanc entre lignes B occupe `N*C + (N-1)*B`.
Pas entre les lignes : C + B. On ne compte aucun blanc de tête ni de pied. Calcul inverse : partie entière de (H+B)/(C+B), bornée à zéro.

## Composteur
Blanc disponible = justification − longueur occupée, où longueur occupée exclut uniquement les espaces à répartir.
Le blanc idéal par espace est le blanc disponible divisé par le nombre d'espaces. Pour la répartition à un pas fixé, le nombre de pas entiers disponibles est réparti aussi régulièrement que possible. Le reste inférieur au pas est affiché séparément. Cela ne garantit pas la disponibilité physique des espaces en casse et ne prend pas en compte la lisibilité ou la qualité du blanc.
