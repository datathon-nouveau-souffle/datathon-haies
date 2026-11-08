# État courant et reprise autonome

Dernière préparation : 8 novembre 2026, Codex. **Documentation de conception livrée ; code applicatif de ces 19 fiches non commencé par cette mission.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication de la conception

[PR de conception et coordination](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/16), branche `docs/conception-mvp-19`. Vérifier son statut avant reprise : publication ne signifie pas fusion dans main. Les repères de calcul ci-dessous sont inchangés.

## Prochaine action

Prendre C0 : examiner les PR de contrats, d’exports et de pipeline ; choisir le point de départ intégré sans fusion aveugle ; préparer un squelette consommant une fixture v0.2 et un état réel sans indicateur. Les autres interfaces peuvent ensuite avancer sur les contrats figés. Lire [mission C0](missions/C0.md).

## Révisions observées pendant la rédaction

| Travail | Révision | Où et limite |
|---|---|---|
| Socle sur main | 54a447c | Documentation et scripts du socle, pas l’ensemble des autres branches |
| Pipeline et carte Axel | 1ecdee0 | branche claude/project-thread-f9xtgf, PR pipeline ; premiers calculs H11 réels, paramètres non validés |
| Contrats MVP | ea8081f | branche mvp/contrats-lots, PR contrats |
| Exports et segmentation L2 | 0c5cfb9 | branche l2/diagnostic-h11-2016 ; 15 520 haies/610 bois, dpc null et scénarios vides dans exports du site |
| Collecte régionale | bec9064 | branche codex/donnees-mvp ; réception distincte du pilote, pas validation d’un modèle régional |

Ces révisions sont des repères de lecture, pas des dépendances déjà fusionnées. Commandes depuis la racine : `git status --short`, `git fetch origin`, `git log -1 --oneline origin/main`, puis inspecter la PR du lot. Reconstituer les données selon GUIDE_SOCLE seulement si absentes.

## Tableau des lots

| Lot | État | Propriétaire | Branche / preuve | Prochaine étape |
|---|---|---|---|---|
| C0 | prêt à prendre | non réservé | mission et contrats spécifiés | revue et squelette |
| C1 | attend C0 ; travail L2–L4 existant | coordonner avec responsables existants | voir révisions ci-dessus | adaptateur et décisions D01–D03 |
| C2 | attend contrat C0 | non réservé | F01–F08 spécifiées | lecture fixture, carte/liste |
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : métrique principale, dénominateur, distances et représentation des bois. Rayan/équipe valident ; C1 prépare comparaison des options. Bloque classement réel F09 et résultats dépendants, pas carte/fiche.
- D02 : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. C1 documente ; bloque qualification des candidats et certaines variations historiques.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et API communes, extensions de contrat, commande de lancement/test. À résoudre par C0 avec justification ; pas besoin d’une nouvelle décision utilisateur pour chaque choix réversible ordinaire.

## Bilan de cette préparation

19 spécifications, 7 missions, processus de coordination, règles communes, manifeste des skills et quatre guides métier dans `.agents/skills/`. Huit skills externes installés sur l’environnement de Rayan uniquement ; les autres IA doivent les préparer elles-mêmes. Ni tests applicatifs ni calculs scientifiques relancés pendant cette rédaction.

## Format du prochain passage de relais

Remplacer ce bloc par le point courant : lot et statut ; branche/dernier commit ; fichiers modifiés/non committés ; résultat observable ; vérifications réellement exécutées ; décision ou erreur restante ; prochaine action exacte et répertoire. L’historique va au journal commun, pas dans des sections datées ajoutées ici.
