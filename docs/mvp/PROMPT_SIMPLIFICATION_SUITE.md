# Mission : finir de simplifier l'application Haies (MVP, jury du 23/11)

> Prompt à donner tel quel à l'agent de développement. Rédigé le 12/11/2026 après l'audit complet des textes affichés (Grand public, Expert, carte).

## 1. Contexte

- Dépôt `datathon-haies`, application dans `05_application/`, branche `refonte/lisibilite-90s`.
- Déjà fait sur cette branche :
  - `9c76e00` : textes Grand public, sélecteur « Colorer les haies selon : », sources.
  - `b652a1f` : retrait des encadrés de carte et du bloc « Préparer la visite terrain ».
  - Commit du 12/11 au soir : Expert simplifié, carte à droite regroupée, Explorer allégé.
- Lire avant de coder : `AGENTS.md`, `GUIDE_PROJET.md` (état courant et tableau « Démonstration (90 secondes) »), `docs/mvp/ORDRE_DEVELOPPEMENT.md`.
- Pas de fusion dans `main` sans l'accord de Rayan.

## 2. Objectif

C'est un **MVP** : un outil pour experts, mais compréhensible en un coup d'œil par quelqu'un qui ne connaît pas l'écologie du paysage.

- Chaque élément affiché doit servir la démo de 90 s ou apporter une vraie connaissance. Sinon, on le retire, **Expert compris**.
- L'onglet Expert garde la méthode, les chiffres utiles et les limites, en phrases simples. Pas de JSON, d'empreinte, de chemin de fichier, de code de décision (D01, D02, D03), de code de fonction (F01…), de statistique nommée (Jaccard, Spearman) ni de nombre à plus de 3 décimales.
- Seule exception : la partie Expert de **Sources**. Elle peut garder les empreintes et les traitements, car ce sont des informations de traçabilité.

## 3. Règles à ne pas enfreindre

- Ne pas modifier les calculs, les données, les scores, les pondérations, les seuils, les contrats JSON, les identifiants complets dans les exports, ni la mention Licence Ouverte 2.0.
- Une précaution peut être raccourcie ou regroupée, jamais supprimée sur le fond. Une seule précaution visible par vue en Grand public.
- Phrases de 15 mots au plus en Grand public, 25 en Expert.
- Un seul mot par objet :
  - « haie » ;
  - « bois » (pas « boisement ») ;
  - « liaison entre bois » (pas « paire de bois ») ;
  - « carte de 1947 » (pas « cliché » ni « millésime ») ;
  - « haie ancienne » (pas « liaison candidate » ni « tracé candidat »).
- Contrôle automatique : `tests/integration/lisibilite.test.ts` doit rester à 0 code interdit sur les 8 écrans Grand public. L'étendre aux onglets Expert, sauf Sources.

## 4. Ce qui reste à retirer ou simplifier

### 4.1 Carte (tout ce qui flotte à droite, à gauche, en haut, en bas)

1. **Fiche sur mobile : deux boutons de fermeture.** « Fermer la fiche ✕ » et « ← Retour » sont tous deux visibles. Garder « ← Retour » sur mobile et masquer la barre `.barre-fermeture-fiche` sous 768 px. Adapter les specs e2e qui cliquent « Fermer la fiche » en mobile.
2. **Pastilles en haut de carte :**
   - renommer « Liaisons candidates affichées » en « Haies anciennes affichées » ;
   - vérifier qu'il n'y a jamais plus de deux pastilles.
3. **Boutons « Recentrer la carte » et « Fond IGN » :** les regrouper avec un style discret. Ne garder que les messages d'état de fond utiles (chargement, erreur).
4. **Encadré de droite (sélecteur et légende) et « Couches affichées » :**
   - vérifier dans un vrai navigateur, à 1440 × 900 et à 390 px, qu'ils ne se chevauchent pas ;
   - sur mobile, replier « Couches affichées » et la légende par défaut.
5. **Cases à cocher par classe dans la légende « Note de la haie » :** décision d'équipe.
   - Elles filtrent aussi les exports (`classesActives`).
   - Soit on les garde, avec l'aide « Décochez une classe pour la masquer », soit on les retire pour le MVP.
6. **Grille par carré de 1 km :** son encadré de légende a été retiré. Remettre trois pastilles (vert, brun, gris) dans l'encadré de droite quand la grille est affichée, ou renvoyer vers Historique.
7. **Attribution Leaflet et IGN :** à garder (licence). Ne rien ajouter d'autre en bas de carte.

### 4.2 Explorer

1. **Trop de blocs empilés** : recherche, chiffres, « Comment sont calculés ces chiffres ? », numéro de haie, filtres, comparaison, tri, liste. Ordre proposé :
   1. recherche de commune ;
   2. trois chiffres ;
   3. tri et liste ;
   4. « Filtrer la liste » replié ;
   5. « Comparer deux haies » replié.
2. **Onglets Grand public / Expert imbriqués** dans « Comment sont calculés ces chiffres ? ». Les supprimer et garder deux questions-réponses et une phrase de méthode.
3. **« Objets cartographiés » (15 057)** contredit les 15 520 haies de la liste : les deux comptes portent sur deux zones différentes. Retirer ce chiffre, ou écrire « dans le site Natura 2000 » à côté.
4. **Tableau :**
   - les colonnes « Sélection » (« Ajouter Haie N ») et « Comparaison » (« Comparer ») alourdissent chaque ligne ; garder un seul bouton d'action par ligne, l'autre passe dans la fiche ;
   - la liste fait 78 pages : afficher les 20 premières, avec « Afficher plus ».
5. **Comparaison :**
   - « 0 haie sur 2. » devient « Choisissez 2 haies. » ;
   - garder l'exemple « Comparer les haies 6271 et 15590 » seulement s'il sert la démo.
6. **Panneau « Réseau associé »** (filtre par réseau) : vérifier qu'il se lit sans jargon.

### 4.3 Haies clés

1. Le Grand public est bon. Décider l'ordre des haies à égalité : 6271 et 6621 sont toutes deux au rang 1, et la démo cite 6621.
2. En Expert, « Mettre en évidence sur la carte » et « Trier la liste par liaisons coupées » sont utiles. Vérifier que le tableau « Le classement est-il fiable ? » (5 lignes) se lit sans aide.

### 4.4 Restaurer

1. **Grand public :** 13 cartes l'une sous l'autre. Afficher les 5 premières, puis « Voir les 8 autres ».
2. **Expert :**
   - le menu « Choisir un scénario… » fait doublon avec les cartes Grand public ; garder un seul moyen de choisir ;
   - renommer les boutons « Référence » et « Avec la liaison » en « Sans la haie ancienne » et « Avec la haie ancienne », en adaptant les specs.
3. **Code mort à supprimer :** `features/f12/fiche-terrain.ts` (plus appelé), `RESERVE_ACTUEL`, `couvertureTexte` et `gainTexte` s'ils restent inutilisés.

### 4.5 Historique

1. **Même précaution trois fois** (« différence terrain ou relevé ») en Grand public. N'en garder qu'une.
2. **Menu « Année de la carte » :** il propose « 2016 (carte de référence) » et « 2016 », deux paquets différents. Ne garder qu'une entrée 2016, ou les nommer clairement (« 2016 — calculs » / « 2016 — même découpage que 1947 »).
3. **Liste « Choisir un carré… »** (environ 300 options « Carré E485 N6854 ») : à supprimer, puisqu'un clic sur la carte suffit. Garder seulement le détail du carré cliqué.

### 4.6 Ma sélection

1. **Quatre boutons d'export** (CSV, JSON, fiche HTML, impression) : en Grand public, garder « Télécharger le tableau (CSV) » et « Imprimer » ; JSON et fiche HTML passent en Expert.
2. **Menu « Portée »** (jargon) : le remplacer par deux boutons radio, « Ma sélection » et « Toute la liste filtrée ».
3. **« 0 objet(s), 0 scénario(s). »** devient « 0 haie, 0 scénario ».
4. **Menu « Choisir un scénario… » de 13 entrées :** le retirer ; on ajoute un scénario depuis Restaurer.

### 4.7 Sources

1. **Grand public :** bon.
2. **Expert :** les textes de traitement viennent du fichier `sources.json` produit par le pipeline et contiennent encore H11, D02, D03, C1, CR et EPSG. Deux options :
   - réécrire ces textes à la source (pipeline, sans changer les données mesurées) ;
   - laisser tel quel, puisque c'est la seule zone autorisée.
3. **« Limites déclarées par le producteur »** (« Pas de dPC ni de dispersion », « CR testé séparément ») viennent des métadonnées du paquet : même décision.

### 4.8 Navigation (rail de gauche)

1. Sept entrées : Explorer, Haies clés, Restaurer, Historique, Ma sélection, Sources, Hors ligne. Proposition : fusionner « Hors ligne » dans Sources pour passer à six. Les sous-titres du rail doivent tenir en 5 mots.
2. **Hors ligne :** « Copie hors connexion indisponible depuis cette adresse. » s'affiche en développement. Vérifier le texte dans le paquet local.

### 4.9 Fiche d'une haie

1. **Grand public :** bon.
2. **Expert :**
   - « Attributs source / Nature : Haie » n'apporte rien : à retirer ;
   - dans « Autres informations », remplacer « Contacts avec des routes en plan » et « Inventaire humide » par « Routes touchées » et « Zones humides inventoriées à proximité ».

## 5. Tests

- Playwright n'a jamais été exécuté sur cette branche. Lancer `npx playwright test` sur le Mac (Node 24.16 ou plus, npm 11) et corriger.
- Specs qui vont échouer, parce qu'elles vérifient des éléments retirés exprès :
  - `exploration/sensibilite.spec.ts` : tableau Jaccard/Spearman, menu « Tolérance à examiner », tableau « Haies examinées ». Les remplacer par le tableau en 5 lignes.
  - `exploration/candidats.spec.ts` : liste des 6 224 tracés, « Cas indéterminés », « Afficher 50 tracés de plus ». La liste ne contient plus que les tracés à gain positif.
  - `exploration/priorites.spec.ts` : empreinte et JSON de « Méthode et paramètres », libellés « paires de bois ».
  - `exploration/pilote-reel.spec.ts` : définitions (`#definition-troncon`), « dPC » dans la fiche.
  - `smoke/paquet.spec.ts` : lignes `tr[data-fonction=…]` (tableau F01–F24 supprimé).
  - `exploration/contexte-reseau.spec.ts`, `recette/recette-18.spec.ts`, `export/exports.spec.ts`, `offline/hors-ligne.spec.ts` : libellés renommés.
- Ajouter un test : le sélecteur reste lisible avec la légende des couches ouverte (pas de chevauchement à 1440 et à 390 px).

## 6. Critères de fin

1. 0 code interdit sur les 8 écrans Grand public et les onglets Expert (Sources Expert exclu).
2. Aucune valeur calculée modifiée : comparer les exports CSV avant et après sur Ma sélection (haies 6621, 6271 et un scénario).
3. `npx tsc --noEmit`, `npx vitest run`, `npm run build` et `npx playwright test` passent. Dire ce qui n'est pas testé.
4. Démo chronométrée en 90 s à 1440 × 900 et à 390 px, en suivant `GUIDE_PROJET.md`.
5. Une ligne datée dans `DATATHON_2026_journal_decisions.md`, dans le même commit.
6. Compte rendu : par écran, ce qui a été retiré, 3 exemples avant/après, ce qui n'a pas été testé et les décisions laissées à l'équipe.

## 7. Décisions à prendre par l'équipe (ne pas trancher seul)

- Garder ou retirer les cases à cocher par classe de note (elles filtrent aussi les exports).
- Ordre des haies à égalité au rang 1 (6271 ou 6621 en tête).
- Fusion de « Hors ligne » dans Sources.
- Réécriture des textes de `sources.json` dans le pipeline.
- Réintroduire une précaution « Scénario calculé, pas observé » sur la carte en mode restauration (elle est aujourd'hui dans le panneau).
