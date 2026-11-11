# Quartier local v3

Le réseau associé est la composante précalculée H11 de contacts exacts entre haies et boisements. La fiche indique sa composante. La proximité visuelle seule ne suffit pas.

Le quartier du score est un sous-ensemble : autres haies en intersection directe avec la haie courante ET de composante_id identique non nulle. Un saut seulement, aucun raccourci via les bois. Les IDs sont conservés dans voisins_ids ; leur présence dans la même composante peut être vérifiée. Les scores propres sont figés avant toutes les moyennes de voisinage.

La combinaison reste 80 % propre et 20 % moyenne pondérée des scores propres voisins. effet_voisinage = score_combine - score_propre, avant min-max. Une haie sans voisine conserve sa note propre. Une évolution d'un voisin peut modifier cette contribution ; aucun effet ne se propage récursivement aux scores des voisins suivants. Un changement de la haie elle-même peut aussi modifier son score propre et donc sa note globale. Ce prototype ne simule pas encore des interventions dynamiques.

Le critère structurel propre C conserve sa définition sur tout le réseau H11. Seule la contribution supplémentaire de voisinage est locale. Le min-max reste calculé lors de la production de la référence complète, jamais selon les filtres. Refaire toute une référence avec des extrema différents peut changer l'échelle de toutes les notes ; on ne doit pas présenter cela comme une propagation locale d'intervention.
