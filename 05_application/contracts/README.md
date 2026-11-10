# Contrats d’échange — v0.2 (cœur) et v0.3 (extensions proposées)

Étape 2, lot C0. Source de vérité exécutable : `src/core/data/valider.ts` (règles) et `src/core/contracts/` (types). Les fixtures de `fixtures/` montrent chaque cas. Ce document explique les choix ; il ne remplace pas les tests.

## Statut des versions

| Version | Fichiers | Statut |
|---|---|---|
| **0.2 (cœur)** | `troncons.geojson`, `boisements.geojson`, `scenarios.json`, `metadata.json` | Contrat existant (PLAN_MVP, PR #14 ; exports L2, PR #15). **Inchangé.** |
| **0.3 (extensions)** | `paquet.json` + `sources.json`, `communes.geojson`, `historique.json`, `variantes.json` | Adoptées par C0. Le paquet réel fournit `paquet.json` et `sources.json` depuis l’étape 5 ; les autres extensions attendent leurs étapes. |

Compatibilité : la v0.3 est **purement additive**. Un dossier sans `paquet.json` (cas des exports L2 actuels) est lu comme un paquet v0.2 « hérité ». Les quatre extensions y sont `absente` : les fonctions concernées s’affichent « indisponibles », sans erreur. Aucune migration des fichiers v0.2 n’est nécessaire.

## Règles vérifiées à l’exécution (codes dans `src/core/errors/problemes.ts`)

| Règle | Code | Gravité |
|---|---|---|
| Clé obligatoire absente (≠ valeur `null`) | `champ_manquant` | erreur |
| `schema_version` inconnue : migration explicite requise | `version_inattendue` | erreur |
| Identifiant dupliqué (y compris boisement = tronçon) | `id_duplique` | erreur |
| `id ≠ source_uid` (objet source entier en v0.2) | `id_different_source` | erreur |
| Scénario ou extension référençant un tronçon absent | `reference_orpheline` | erreur |
| Retrait sur candidat / restauration sur existant | `etat_incompatible` | erreur |
| Longueur/surface incohérente avec la géométrie (> 10 %), plusieurs unités de scénario, unité ≠ indicateur | `unite_incoherente` | erreur |
| Empreinte SHA-256 des paramètres différente | `empreinte_incoherente` | erreur |
| `dpc` ou valeur d’indicateur alors que `metadata.indicateur = null` | `valeur_sans_indicateur` | erreur |
| Scénario non « fictif » dans un paquet fictif, ou l’inverse ; `paquet.json` ≠ `metadata.fictif` | `fictif_mal_signale` | erreur |
| Coordonnées hors longitude/latitude (EPSG:2154 exporté par erreur) | `coordonnees_hors_lonlat` | erreur |
| Chemin du manifeste hors du dossier (`..`, `/`, URL) | `valeur_interdite` | erreur |
| Longueur de scénario ≠ somme des tronçons (> 1 %) | `longueur_scenario_differente` | avertissement |
| Web Crypto indisponible : empreinte non vérifiée | `empreinte_non_verifiable` | avertissement |

**null, zéro et liste vide sont distincts.** `dpc: null` = non calculé ; `dpc: 0` = résultat calculé nul (n’est accepté que si un indicateur est défini) ; `scenarios: []` = aucun scénario précalculé, ce n’est pas un échec ; une clé absente est une erreur.

**Précision de la v0.2 (proposée)** : `metadata.indicateur` vaut `null` ou un objet `{ id, unite, libelle? }`. Le contrat v0.2 ne fixait pas cette forme. Les exports L2 actuels (`null`) restent valides.

**Empreinte** : JSON canonique (clés triées à tous les niveaux, sans espaces, UTF-8 non échappé), puis SHA-256, le champ `parametres_hash` étant exclu. Le résultat est identique à `json.dumps(..., sort_keys=True, ensure_ascii=False, separators=(',', ':'))` : vérifié sur l’empreinte réelle L2 `cb423ff2…`. Limite : un flottant entier s’écrit `1.0` en Python et `1` en JavaScript, donc éviter les flottants entiers dans les paramètres.

## Extensions v0.3 proposées

```json
// paquet.json — index : évite de deviner l’existence d’un fichier par des requêtes 404
{ "schema_version": "0.3", "contrat_coeur": "0.2", "fictif": false,
  "fichiers": { "troncons": "troncons.geojson", "boisements": "boisements.geojson",
                "scenarios": "scenarios.json", "metadata": "metadata.json",
                "sources": "sources.json" } }
```

| Fichier | Champs | Règles | Consommateurs |
|---|---|---|---|
| `sources.json` | `sources[]` : source_id, titre, producteur, licence, statut (`controlee`/`candidate`), url, millesime, date_recuperation (≠ millésime), empreinte_sha256, transformations[], couches[] (facultatif, ajouté à l’étape 5) | source_id unique ; une couche présente sans source est signalée par F21 | F21, F19 |
| `communes.geojson` | FeatureCollection + `schema_version` ; code INSEE (texte, 5 car.), nom, couverture (`complete`/`partielle`) | code unique, lon/lat | F02, F06 |
| `historique.json` | annees[], methode {id, description, tolerance_m}, appariements[] {groupe_id, membres[{annee, source_uid}], statut `apparie`/`ambigu`/`apparu`/`disparu`} | année déclarée ; membre du millésime présent au catalogue ; **pas d’ID persistant entre années supposé** | F07, F12 (D02) |
| `variantes.json` | metric_id, unite, reference_id, variantes[] {variante_id, libelle, parametres, parametres_hash, valeurs[{source_uid, valeur, rang}]} | mêmes identifiants dans toutes les variantes ; référence présente ; rang ⇒ valeur ; empreinte vérifiée | F17 (D03) |

Une extension en panne ou invalide n’empêche pas le reste du paquet : seule la fonction qui en dépend passe « en erreur » (erreur partielle). Les autres besoins du tableau de `docs/mvp/CONTRATS_ET_REGLES.md` (catalogue des couches, statistiques de secteur, mailles, priorités, réseau associé) seront ajoutés **à leur étape**, sous la même règle : version, fixture, validateur et test de compatibilité.

## Faire évoluer le contrat

1. Proposer le changement à C0 (PR) avec un exemple et la règle des valeurs absentes.
2. Nouvelle `schema_version` ; ajouter le cas au générateur `scripts/generer-fixtures.mjs` en conservant l’ancienne version tant que des producteurs l’utilisent.
3. Règle dans `valider.ts`, avec son code et son test ; mettre à jour ce tableau.
4. Mettre à jour les consommateurs, puis `npm test` et `npm run test:smoke`.

## API pour les autres lots (exemples exécutés dans les tests)

```ts
import { chargerPaquet } from './src/core/data/charger';
import { creerMagasin, chargerDans } from './src/core/state/magasin';
import { selectIdsFiltres, selectObjetSelectionne, selectScenarioActif, selectEmprise, selectExportScope } from './src/core/state/selecteurs';
import { entreesFonction, resumerChargement, LIBELLES_STATUT_SCENARIO } from './src/features/f22';

// Chargement seul : 'pret' | 'invalide' (problèmes listés) | 'echec' (fichier, cause réseau/http/json, message)
const r = await chargerPaquet('./data/');
if (r.etat === 'pret' && r.paquet.fictif) { /* afficher BANNIERE_FICTIVE partout, exports compris */ }

// État partagé : carte, liste, fiche et export lisent le même magasin
const m = creerMagasin();
m.abonner((etat) => rendre(etat));
await chargerDans(m, './data/');
m.envoyer({ type: 'objet/selectionne', id: 'fixture_haies:1' });          // identifiant inconnu → ignoré
m.envoyer({ type: 'filtres/modifies', filtres: { natures: ['haie'], texte: '061' } });
m.envoyer({ type: 'scenario/choisi', id: 'fixture_retrait_1' });
m.envoyer({ type: 'scenario/vue', vue: 'apres' });
selectIdsFiltres(m.lire());          // → string[] (vide ≠ paquet absent)
selectScenarioActif(m.lire());       // → { scenario, vue, troncons, valeur: number | null }
selectExportScope(m.lire(), 'filtered'); // → { mode, ids, fictif, version, filtres }
entreesFonction(paquet, 'F09');      // → { etat: 'indisponibles', raison: 'Indicateur principal non défini (décision D01 ouverte)…' }
```

La carte (étape 4) implémente `MapPort` (`src/core/contracts/ports.ts`) : cadrer, sélectionner, surligner, activer une couche et libérer. Aucun module n’importe Leaflet directement.

## Étape 6 — statistiques de secteurs v1.0 (addition compatible)

Le manifeste v0.3 accepte une entrée facultative `secteurs: "secteurs.json"`. Les quatre fichiers du cœur v0.2 et les extensions v0.3 existantes sont inchangés. Les anciens paquets restent lisibles : `extensions.secteurs.etat = absente`, sans chiffres inventés. Les fixtures `valid/complet` et `valid/sans-indicateur` restent sans statistiques pour tester cette compatibilité ; `valid/secteurs` illustre le nouveau format fictif.

`secteurs.json` : `schema_version="1.0"`, `millesime` identique au cœur, `projection_calcul="EPSG:2154"`, `regle="union-geometrique-frontiere-code-croissant-v1"`, `sources_ids[]` et `secteurs[]`. Chaque secteur a `id` (`pilote` ou code communal), `nom`, `couverture`, `emprise=[ouest,sud,est,nord]`, `longueur_haies_m`, `nombre_objets`, `surface_boisee_m2` (nombres ≥0 ou null), `surface_couverte_m2` (>0), `troncons_ids[]` distincts et `fragmentation=null`. Les règles de mesure et de frontière sont décrites dans `04_pipeline/secteurs/README.md`.

Validation : version, projection, millésime, unités, emprise, références de tronçons, unicité, comptage et surface boisée bornée par la surface du secteur. Après lecture parallèle, références des sources et des communes vérifiées ; une extension invalide reste isolée et n’empêche pas la carte/fiche. Aucun chiffre réel ne provient des fixtures.

API : `creerIndex(paquet)(texte)` (F02) retourne les communes exactes avant les préfixes, triées par nom/code, et les IDs de haies exacts. `secteurDe(paquet, code|null)` (F06) retourne les statistiques ou null ; `secteur/choisi` alimente l’état partagé, les IDs de la liste et l’atténuation de la carte. Le tableau reste indépendant des filtres et du zoom. `null` comme secteur signifie pilote ; les statistiques de pilote sont limitées au périmètre officiel, même si le catalogue contient des objets entiers qui le traversent.

## Chronologie descriptive — étape 8

Extension facultative `chronologie` (schema_version 1.0, mode descriptif) : trois états distincts 1947/2010/2016, dossier local fermé `etats/<année>/`, archive `h11-<année>.json.gz`, effectifs haies/bois, longueur de l’union des haies en m, surface boisée d’union en m², IDs des anomalies 2000. Le build extrait les six fichiers du contrat par archive ; le chargeur valide chaque paquet avant remplacement atomique. Aucun seuil, appariement ou scénario réel ajouté. Propriétés additionnelles des objets : nature_source, annee_appa_brute, annee_disp_brute (string|null), conservées et consultables. Champs source non interprétés ; null/vide/0 ne sont pas des années. Les paquets précédents restent acceptés sans chronologie.

## Mailles descriptives — étape 9

Extension facultative `mailles` : GeoJSON schema_version1.0, mode descriptif, taille_m1000, origine[0,0], projection_calcul EPSG:2154, règle `x-puis-y-croissants`. Chaque polygone (4326) porte un ID unique stable, couverture complete/partielle, surface_couverte_m2 positive ≤1km² et longueurs_m {1947,2010,2016} finies positives ou nulles au sens numérique (zéro calculé ; valeur manquante refusée). Les comparaisons sont dérivées sans arrondi : delta2016−avant, pourcentage null si référence0. Couche indépendante du réseau et absente des paquets historiques ; changer de paquet la retire. Les anciens paquets restent compatibles.

## Priorités structurelles — étape 12 (D01)

Extension facultative `priorites` (fichier `priorites.json`, schema_version 1.0), copie **octet pour octet** du produit `04_pipeline/priorite/reference/priorites.json` (test d’empreinte SHA-256). Champs : `fictif`, `millesime`, `metric_id` = `influence_paires_bois_v1` (seule métrique acceptée), `unite` = `pourcent_paires_reference`, `reference_paires` (entier ≥ 0, dénominateur global fixe), `parametres` + `parametres_hash`, `valeurs[] = {source_uid, paires_perdues, valeur, rang}`.

Règles exécutées au chargement (`valider.ts`, `charger.ts`) : version 1.0 ; millésime égal à celui du paquet (sinon `reference_orpheline`) ; métrique dPC ou autre refusée (`version_inattendue`) ; `source_uid` unique et présent dans `troncons.geojson` ; `paires_perdues` entier entre 0 et la référence ; `valeur` = 100 × paires_perdues / référence (tolérance 1e-9 relative), `null` obligatoire si la référence vaut 0 ; `rang` entier ≥ 1, `null` si et seulement si la valeur est `null`, dense et décroissant sur `paires_perdues` (ex æquo = même rang ; sinon `rang_incoherent`) ; empreinte des paramètres recalculée (`empreinte_incoherente`) ; `fictif` identique au cœur (`fictif_mal_signale`). Un objet du catalogue absent du produit donne un avertissement `resultat_absent` et s’affiche « non calculé », jamais 0.

Le cœur v0.2 est inchangé : `dpc` et `metadata.indicateur` restent `null` ; la nouvelle métrique n’y est jamais copiée. F09/F10 sont « disponibles » seulement si l’extension est valide ; un `dpc` fictif seul ne suffit plus (changement de comportement assumé, D01). Paquets historiques : extension absente, F09/F10 indisponibles avec la raison. Lecture : `indexPriorites(paquet)` (`src/core/data/priorites.ts`), tri `influence-decroissante` (paires décroissantes, puis ID, non calculés en dernier) et filtre `effet` (`tous`/`positif`/`nul`/`non_calcule`) dans l’état partagé. Fixtures fictives : `valid/priorites` (liaison unique, alternative, isolée, objet absent) et trois cas refusés.

## Liaisons candidates à restaurer — étape 13 (D02, complément)

Extension facultative `candidats` (fichier `candidats.json`, schema_version 1.0, `mode: descriptif`), produit du pipeline D02. Champs : `millesime_reference` (= millésime du paquet), `parametres` {`tolerance_m`, `seuil_couverture` ∈ ]0,1], `source_annees`, `parametres_hash`}, `candidats[] = {id, source_annee, source_uid, statut, raison, longueur_m, couverture, gain_paires, geometry}`.

Règles exécutées au chargement (`valider.ts`, `charger.ts`) : version 1.0 et mode descriptif ; `millesime_reference` = millésime du paquet (sinon `reference_orpheline`) ; `source_annee` ∈ `source_annees` ; `id` unique ; `source_uid` non vide (traçabilité source) ; `longueur_m` > 0 ; `statut` ∈ {`candidat`, `indetermine`, `exclu`} ; **`raison` null pour un `candidat` retenu, texte obligatoire pour `indetermine`/`exclu`** ; `couverture` ∈ [0,1] ou null ; **un `candidat` doit porter sa couverture et elle doit être < `seuil_couverture`** (un tracé ≥ seuil est maintenu, pas « disparu ») ; `gain_paires` entier ≥ 0 ou null (non calculé) ; empreinte des paramètres recalculée. Liste vide → avertissement `resultat_absent`.

Conforme au complément D02 (couverture par objet, pas d'appariement 1-à-1 ; T et seuil paramétrés ; cas ambigus → `indetermine` avec raison ; pas de regroupement automatique). F12 est « disponible » si l'extension est valide ; sinon repli sur l'ancien état `candidat_restauration` du catalogue, sinon indisponible avec la raison (producteur en attente du socle EPSG:2154). Aucun calcul dans le navigateur : gains et couvertures viennent du produit. Fixtures fictives : `valid/candidats` (candidat, candidat multi-tronçons sans gain, indéterminé, exclu) et quatre cas refusés.

## Scénarios de restauration — étape 14 (F13)

Aucun nouveau contrat : F13 lit `scenarios.json` v0.2 déjà validé (IDs de tronçons présents au catalogue, type compatible avec l'état `candidat_restauration`, unité égale à celle de `metadata.indicateur`, valeurs refusées sans indicateur défini, longueur cohérente). Seuls les scénarios `restauration` sont proposés ; les `retrait` sont comptés mais non affichés (F11 exclue). La bascule référence/résultat est un style de carte (`afficherScenario` via le port) : aucune donnée du paquet n'est modifiée.

Point de contrat à trancher avec C1 avant des scénarios réels : en v0.2, `indicateur_avant/apres` exigent un `metadata.indicateur` non nul, alors que D01 publie sa métrique dans l'extension `priorites` et garde `indicateur` à null. Pour des scénarios mesurés avec `influence_paires_bois_v1`, il faudra soit déclarer cet indicateur dans `metadata` (avec son unité), soit une extension versionnée. Choix technique, sans effet sur l'interface actuelle.

## Sensibilité aux raccords — étape 15 (F17 / D03)

Extension facultative **`sensibilite: "sensibilite.json"`**, format indépendant **1.0**, dans le manifeste v0.3. Les anciennes `variantes` v0.3 restent lisibles mais ne suffisent plus à rendre F17 disponible : elles n’ont ni dénominateurs ni provenance de raccord ni coefficients D03. Aucun changement du cœur v0.2, de `dpc` ou de `metadata.indicateur`. Les paquets existants sans cette extension indiquent « Stabilité non évaluée ». Extension refusée → erreur partielle F17, la carte reste disponible.

Format complet typé dans `src/core/contracts/sensibilite.ts` :

- `schema_version: "1.0"`, `fictif` égal au cœur, `millesime: 2016`, `metric_id: "influence_paires_bois_v1"`, `unite: "pourcent_paires_reference"`.
- `paquet_parametres_hash` = empreinte des paramètres du cœur ; `reference_id` désigne la variante à 0 m.
- `provenance: {producteur, entree_sha256, regle_raccord}` : producteur/version et règle explicite, SHA-256 de l’entrée C1 avant ajout des comparaisons. Ces champs tracent la production, sans certifier la précision ni l’authenticité des sources. La règle réelle reste à définir par C1 ; aucune règle n’est adoptée par cette livraison.
- `variantes[]: {variante_id, tolerance_m, reference_paires, valeurs[], comparaison}`. IDs et tolérances uniques ; seules les tolérances D03 0/1/2/5/10 m sont acceptées. La référence 0 m est obligatoire. Une variante centrale manquante donne « stabilité non évaluée » ; 10 m est rapportée séparément.
- `reference_paires` : nombre entier sûr ≥0 ou null. Chaque variante conserve son propre dénominateur, toujours visible.
- `valeurs[]: {source_uid, paires_perdues, valeur, rang}`. Même univers complet que les haies existantes Nature=haie du catalogue ; aucun CR/ZB ni candidat de restauration. Identifiants uniques, conservés même si le calcul manque. `paires_perdues` entier sûr entre 0 et `reference_paires`, ou null ; `valeur` = 100 × paires / dénominateur (tolérance relative 1e-9), null si dénominateur nul ou calcul manquant ; rang dense décroissant, null si valeur null. Zéro de paires perdues calculé avec un dénominateur positif ≠ null.
- `comparaison: {jaccard, spearman}` : nombres précalculés ou null. Vérification indépendante au chargement depuis les valeurs alignées, sans calcul de graphe. Top = 50 premières haies positives, égalités comprises ; Jaccard = intersection / union. Spearman sur l’union des haies positives de la référence et de la variante, rangs moyens ; pas de formule sans correction des égalités. Série constante, moins de deux éléments, dénominateur nul, univers vide ou résultat manquant → coefficients indisponibles selon le cas (Spearman null si constant ; les deux null si calcul incomplet). Groupe vide des deux côtés → Jaccard null.

En réel, l’extension `priorites` valide est obligatoire : valeurs, rangs et dénominateur de 0 m doivent être identiques au produit D01 du même paquet. Les coefficients sont contrôlés avant toute qualification. « Classement stable dans la plage testée » exige Jaccard ≥0,80 ET Spearman ≥0,90 pour chacune des variantes 1, 2 et 5 m. Une série manquante/indéfinie empêche la qualification globale. Aucun statut « robuste » ni confiance statistique ; sur fixtures, seul le fonctionnement de l’écran est illustré et le pilote reste non évalué.

Production du rapport hors navigateur : `04_pipeline/sensibilite/rapporter.py` (bibliothèque standard Python, aucun raccord). Les entrées et sorties du groupe, changements de rang dense, passages nul ↔ positif et plages de paires perdues sont des vues des résultats précalculés ; aucun changement du réseau ou des priorités F09 sur la carte. Les plages portent sur les variantes effectivement fournies et signalent les valeurs manquantes. Les scénarios ne figurent pas dans ce rapport : aucun résultat réel de restauration n’est disponible.

Fixtures D03 : `npm run fixtures` génère deux paquets fictifs (60 haies, groupe de tête de 56 à 0 m, dénominateurs distincts, cas incomplet) et huit refus ciblés. Ces paquets répétitifs sont ignorés par Git et régénérés avant `npm test` et `npm run test:smoke` ; Python 3.9+ requis pour cette génération, aucune dépendance ajoutée. Le générateur préserve les fichiers locaux supplémentaires des dossiers. Les autres fixtures versionnées restent inchangées.

## Restitution — étape 16 (F19)

Aucun nouveau contrat d’entrée. Exports en sortie `schema_version: "1.0"` depuis `selectExportScope` : sélection personnelle (objets même filtrés et scénarios choisis) ou résultats filtrés complets (pas seulement les 200 lignes de l’écran, sans scénario ajouté implicitement). Le JSON conserve IDs, géométries d’affichage, valeurs exactes et nulls, état fictif, millésime, filtres/secteur, paramètres/empreintes, sources/licences/statuts, définitions et limites. Les géométries des scénarios choisis sont un contexte séparé, sans ajout silencieux à la liste d’objets. Aucune somme de gains.

CSV UTF-8 avec BOM, séparateur `;`, guillemets doublés et CRLF : lignes `contexte`, `troncon`/`boisement`, `scenario`, `source`, `definitions`. Les nombres ne sont pas arrondis ; null = « non calculé ». Les unités sont explicites en en-tête et dans la ligne de contexte. Chaînes commençant par une formule (`=`, `+`, `-`, `@`, éventuellement après espaces/contrôles), tabulation ou retour de ligne : préfixe apostrophe. La colonne `id_json` contient l’identifiant exact sérialisé en JSON, à relire avec JSON.parse si une cellule `id` a été protégée. Le JSON de sortie conserve toujours les valeurs sources exactes.

La fiche HTML autonome inclut une carte SVG des seules géométries de la portée et des scénarios choisis, sans Leaflet ni tuiles distantes. Transformation schématique d’affichage seulement, nord en haut ; aucun métrage sur les pixels. Les trous des polygones sont conservés par remplissage pair/impair. Les explications détaillées F10 et les champs de chaque phrase sont repris sur une fiche à un objet ; les listes complètes incluent les définitions et toutes les valeurs. Prévisualisation dans un cadre isolé sans scripts ; impression navigateur/PDF avec règles A4, en-têtes de tableau répétés et retour clavier. Les liens externes de provenance restent du texte dans la fiche, sans ressource distante nécessaire.

## Complément C1 réel — `restaurations` 1.0 (9 novembre 2026)

Résout le point de contrat de l’étape 14 : nouvelle entrée facultative du manifeste v0.3, **sans modifier le cœur v0.2**, ses contraintes ni son indicateur null. Type dans `src/core/contracts/restaurations.ts`, validation dans `valider-restaurations.ts` et liens croisés dans `charger.ts`.

En-tête : `schema_version="1.0"`, `fictif`, `millesime`, `metric_id="paires_bois_reliees_v1"`, `unite="paires_bois"`, `reference_paires`, empreintes `paquet_parametres_hash` et `candidats_parametres_hash`, `parametres` avec `parametres_hash` vérifié et `tolerance_raccord_m=0`. Scénario : identifiants uniques `id` et `candidat_id`, `gain_paires` entier sûr ≥ 0, `paires_apres=reference_paires+gain_paires`, longueur positive et `statut="calcule"`.

Après lecture parallèle, refus si : mélange réel/fictif, référence D01 ou paramètres étrangers, candidat absent/indéterminé/exclu, gain ou longueur différents du candidat, collision avec un scénario du cœur. Une extension refusée ne bloque pas la carte ; F13 indique son indisponibilité. La vue interne unifie les scénarios du cœur et ceux de l’extension : `ScenarioAffichable.candidat` porte la liaison historique ; `troncons_ids=[]` pour ce cas, **sans ajouter de faux objet 2016 au catalogue**. Géométrie et métrique conservées dans les exports ; bascule réversible par une couche de carte séparée.

La livraison réelle sélectionne les 13 scénarios à gain positif ; 6 211 candidats à gain nul restent en F12. Chaque scénario est isolé, aucun gain global par somme. `metadata.indicateur` et tous les `dpc` restent null. Les anciens paquets/fixtures v0.2 restent lisibles.

Candidats 1.0 : `bilan` optionnel par année (haies examinées, effectifs par statut), contrôlé contre les objets chargés, permet d’omettre les géométries maintenues. Les 6 389 tracés candidats/indéterminés sont consultables progressivement et filtrables par année. La couverture/gain est calculée par le producteur ; simplification 1 m réservée au dessin.

Sensibilité 1.0 : contrat de l’étape 15 inchangé, désormais alimenté par les cinq variantes réelles. Référence 0 m égale exactement D01, critères D03 non satisfaits ; message « classement sensible aux raccords ». Provenance et méthode dans `04_pipeline/c1/README.md`. Archives `data/c1-{candidats,restaurations,sensibilite}.json.gz` déterministes, décompressées automatiquement au build ; aucun graphe calculé dans le navigateur.

## Corrections après audit final — géométrie (9 novembre 2026)

Les géométries du cœur, candidats, communes et mailles passent désormais une validation structurelle partagée avant le parcours des positions : lignes à au moins deux positions, multi-lignes non vides, anneaux fermés à au moins quatre positions, bonne profondeur, positions numériques finies à2/3coordonnées puis plage longitude/latitude. Aucun tracé n’est réparé par le navigateur. Les contre-exemples de l’audit (ligne plate et point seul) sont refusés avant affichage.


Les sources historiques sont spécifiques à chaque année et à leur limite de découpe. Les exports décrivent séparément le réseau d’étude H11 entier et les statistiques/historiques découpés au périmètre officiel. Les paramètres et valeurs de D01/D03, candidats et restaurations sont inchangés.

## PR41 : lecture différée du contexte

Le paquet validé reste immuable : `extensions.contexte` signale la lecture différée, `chargerContexte()` renvoie une disponibilité indépendante gelée après validation de structure, IDs, provenance/source/date/empreinte et fictif. Aucun graphe navigateur. La méthode optionnelle préserve les consommateurs construisant un paquet sans contexte. Deux appels concurrents partagent la même lecture ; un échec n’est pas mis en cache définitivement. La carte reçoit seulement le produit validé via son port ; une ancienne vue détruite n’active aucune couche. L’absence d’extension reste compatible. La préparation hors connexion est une demande explicite de copie complète, distincte du démarrage ordinaire sans lecture de contexte.
