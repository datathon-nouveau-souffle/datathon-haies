# Sélection locale — stockage v1

Clé `haies.selection.v1`, registre JSON {schema_version:1, jeux:{clé:{version,objets,scenarios}}}. Clé jeu = JSON [metadata.source, millésime, fictif] ; version = empreinte des paramètres. Aucune métrique copiée : les résumés sont relus dans le paquet. Les jeux/millésimes/fictifs et scénarios homonymes restent distincts. La validité géométrique d’un objet n’est pas déduite de la sauvegarde.

Référence absente : conservée et signalée dans la sélection, pas réattribuée. Empreinte modifiée : ancienne sauvegarde non restaurée, références affichées et remplacement seulement après une action de sélection explicite. Schéma inconnu/malformé : invalidation expliquée, pas d’écrasement à l’ouverture. Pas de migration implicite d’IDs. Stockage refusé/plein : état utilisable en mémoire et message de non-persistance. Aucun serveur ni partage. Les export scopes gardent les scénarios dans des champs distincts des objets.
