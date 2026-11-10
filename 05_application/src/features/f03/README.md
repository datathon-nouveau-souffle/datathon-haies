# F03 — Couches de contexte

Fonction livrée : boisements H11 et communes ; complément après audit : routes et hydrographie IGN activables à la demande via contexte1.0. Couches de lecture, sans calcul de franchissement ni altération de sélection, scénario ou gains. Aucun import Leaflet ici ; MapPort gère l’activation, l’adaptateur crée les deux couches à leur première demande.

Sources, licence, date d’extraction et observation non datée sont explicites ; fichier refusé = contexte indisponible, carte/fiche maintenues. Voir 04_pipeline/contexte/README.md et les contrats. Les autres données du socle restent justifiées dans docs/mvp/audit/UTILISATION_DONNEES.md.

PR41 : lecture JSON différée à la première activation, validation hors rendu, cache par paquet et réessai après erreur. Les couches Leaflet ne sont créées qu’après validation. La préparation hors connexion explicite conserve le fichier dans la copie complète ; le démarrage ordinaire ne le demande pas.
