# Développer à plusieurs IA et transmettre la reprise

## Ordre piloté par Rayan

Le [plan de 18 étapes](ORDRE_DEVELOPPEMENT.md) fixe désormais la séquence. Une demande « étape N » autorise le travail de cette étape, puis compte rendu et arrêt. Les lots ci-dessous répartissent les responsabilités, sans autoriser un enchaînement autonome. Les sous-tâches parallèles restent limitées à l’étape active et aux autorisations de la session.

## Objectif et règle de coordination

Rendre les lots remplaçables et vérifiables sans dépendre d’une conversation. Ce processus décrit le travail de code uniquement. Il complète les lots L0–L7 existants : C1 s’articule avec L2–L4, C2–C6 découpent L5, sans changer les responsabilités humaines de Yann/Rayan/Marius/Axel. Les rôles ci-dessous sont des missions, pas des affectations imposées.

Une IA coordinatrice tient le tableau courant REPRISE et intègre les interfaces partagées. Une autre IA peut reprendre ce rôle à tout moment en lisant ce dossier et Git. Sans coordination active, exécuter les lots séquentiellement plutôt que modifier des fichiers communs simultanément.

## Lots et périmètres

| Lot | Résultat attendu | Écriture principale | Dépendances |
|---|---|---|---|
| C0 | Contrats relus, pile choisie, squelette, état partagé, fixtures et commandes de contrôle | core/shared, configuration, contrats | En premier |
| C1 | Adaptation et contrôle des données réelles, calculs et provenance | pipeline avec L2–L4, data réservé, fixtures de référence en coordination | C0 ; D01–D03 selon calcul |
| C2 | Carte, recherche, couches, réseau associé, tableau et historique F01–F08 | map/, features/f01–f08 | C0 ; fixtures puis C1 |
| C3 | Fiches, priorités, explications, candidats, filtres, sensibilité F04/F09/F10/F12/F15/F17 | features/f04,f09,f10,f12,f15,f17 | C0 ; C1 pour réel |
| C4 | Lecture et bascule du scénario F13 | features/f13 | C0 ; F12 et résultats C1 |
| C5 | Sélection, export et sources F18/F19/F21 | features/f18,f19,f21 | C0 ; interfaces C2/C3 |
| C6 | Assemblage, états F22, hors ligne F24, vérification finale | tests intégration, build/cache, changements partagés coordonnés | Progressif puis tous les lots |

F04 appartient à C3 ; C2 l’appelle par interface. F21 est produit par C1 et présenté par C5. F22 est défini par C0 et vérifié par C6. C1 est le seul producteur des exports réels. Les fichiers de dépendances, schémas, état global, composant carte racine et points d’entrée appartiennent à C0/coordinatrice. Les autres proposent une évolution par PR au lieu d’éditer simultanément.

## Phases et portes de sortie

**P0 — Reprise et réservation.** Vérifier branche, état Git, PR ouvertes et données réellement disponibles. Lire mission, fiches et skills. Réserver le lot dans REPRISE via un petit commit relu/intégré par la coordinatrice, ou une issue/PR de réservation si l’on ne peut pas mettre à jour main. Nommer propriétaire, branche, périmètre et prochain résultat. Une PR ouverte ne signifie pas lot libre. Vérifier les demandes déjà ouvertes avant de commencer.

**P1 — Conception du lot.** Décrire modules/interfaces, entrées/sorties, cas vides/erreurs, méthode et critères de fin. C0 livre un chemin vertical minimal : fixture→validation→carte/liste→sélection. À la sortie, les consommateurs peuvent coder sans deviner les champs. Les commandes de lancement et de test sont vérifiées et inscrites ; aucune commande npm fictive dans un rapport.

**P2 — Développement sur fixtures.** Une branche et, de préférence, un worktree par lot. Les fixtures sont synthétiques ou extraits autorisés et explicitement qualifiés. C2–C5 avancent en parallèle après P1 ; ils chargent les mêmes versions de contrats et implémentent les états indisponibles. Un changement d’API partagée doit être convenu avant propagation.

**P3 — Branchement réel.** C1 fournit un paquet validé avec provenance ; revue par une IA autre que le producteur si possible. Les interfaces doivent accepter les vrais nulls/listes vides. Calculs : recalcul complet sur petit réseau et cas réels contrôlés ; géométrie : cardinalité, unités, conservation de longueurs et références. Une validation d’interface ne valide pas l’écologie.

**P4 — Revue et intégration.** PR avec problème résolu, fonctions concernées, données utilisées, commandes réellement exécutées, résultats, limites et décisions ouvertes. Relecteur différent recommandé. Sans relecteur disponible : conserver la PR et son état explicite ; ne pas écrire « validé ». Intégration par ordre de dépendance après accord de revue, jamais fusion automatique de tous les travaux existants. **Exception décidée par Marius le 8 novembre 2026 pour l’IA développeuse (C0)** : push et PR automatiques, fusion de sa propre PR quand tous les contrôles passent, puis étape suivante sans attendre ; détail dans [REPRISE.md](REPRISE.md#mode-de-travail-décision-de-marius-8-novembre-2026). Cette exception ne couvre pas les PR des autres lots.

**P5 — Livraison.** C6 vérifie le parcours réel de consultation/restauration/export, clavier, erreurs, réseau coupé et changements de version. Mesurer poids initial et total, temps de chargement/calcul sur matériel documenté. Remettre code, données exactes utilisées, licences, métadonnées et mode de lancement. F23 reste reportée : aucune fonction de visite guidée n’est ajoutée.

## Mise à jour à chaque étape significative

Faire un point après conception, premier chemin fonctionnel, branchement réel, série de contrôles, blocage, revue et interruption de session. Un point n’est pas nécessaire après chaque frappe : il doit permettre de reprendre une étape concrète.

1. Sauvegarder les changements dans un commit clair, limité au lot ; conserver les modifications préexistantes.
2. Ajouter une entrée au **journal commun unique** : date, IA/lot, action, décision et raison, fichiers, contrôles exécutés et résultats, limites, prochaine action.
3. Mettre REPRISE à jour : état courant, propriétaire, branche/commit, preuve, décision requise et prochaine commande/action. REPRISE est un tableau courant, pas un second historique.
4. Pousser la branche et lier la PR si publication autorisée ; le présent mandat autorise la publication de la documentation, pas toutes les futures fusions ou mises en production.

Les branches parallèles peuvent ajouter des entrées différentes au journal. À l’intégration, conserver toutes les entrées et les décisions utiles ; ne pas prendre « notre version » du journal en bloc. Si deux IA modifient REPRISE, la coordinatrice combine leurs lignes par lot.

## Interruption ou reprise sans contexte de chat

À la fin d’une session, ne pas laisser « continuer » comme seule instruction. Noter : résultat exact, dernier commit, changements locaux non committés, fichiers touchés, commandes avec répertoire, sorties utiles, hypothèses non tranchées et première action suivante. Ne pas enregistrer secrets, chemins personnels indispensables ou jetons.

La nouvelle IA : lire entrée→REPRISE→journal récent→mission ; comparer le commit documenté à Git actuel ; inspecter la PR et les modifications depuis ce commit ; reproduire le dernier contrôle utile avant changement ; reprendre la prochaine action. Ne pas refaire la recherche de sujet, retélécharger tout le socle ou réécrire le moteur si les artefacts existent.

Si un lot attend D01/D02/D03, préparer une proposition avec preuves et continuer un lot indépendant. Demander à l’équipe seulement la décision indispensable ; ne pas choisir de distance d’espèce ou poids pour débloquer un écran.

## Définition de terminé

Code livré et relu ; critères de la fiche vérifiés ; données et fixtures qualifiées ; contrats compatibles ; pas de changement hors lot non expliqué ; journal et tableau à jour ; aucune fonction exclue introduite ; résultat réel reproductible lorsque revendiqué. « Spécifié », « implémenté », « testé sur fixture », « vérifié réel », « relu » et « intégré » restent des états différents.
