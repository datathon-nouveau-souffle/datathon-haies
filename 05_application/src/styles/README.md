# src/styles

- `tokens.css` : **seule source** des couleurs, tailles, espacements et dimensions (DESIGN.md). Une retouche de palette se fait ici, puis `npm test` remesure les contrastes (`tests/unit/design/contrastes.test.ts`).
- `base.css` : éléments et composants communs, focus visible, mouvement réduit.
- `layout.css` : barre haute, panneau latéral (400 px), carte dominante ; bascule carte/liste sous 760 px ; galerie.
- `print.css` : fond blanc, contrôles et carte masqués, tous les onglets imprimés (provenance comprise), bannière fictive conservée.
