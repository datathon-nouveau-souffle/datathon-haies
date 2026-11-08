/** Écran de démarrage uniquement ; aucun chargement de données métier. */
export function mountWelcome(root: HTMLElement): void {
  const main = document.createElement('main');
  main.className = 'page';
  main.innerHTML = `
    <p class="project-name">Haies / Bocage normand</p>
    <h1>Comprendre les connexions du bocage</h1>
    <section aria-labelledby="startup-title">
      <h2 id="startup-title">Le prototype démarre</h2>
      <p>La base de l’application est prête à accueillir les prochaines étapes.</p>
      <p class="notice">Aucune carte ni donnée d’analyse n’est affichée à ce stade.</p>
    </section>
    <p class="scope">Projet Haies et connectivité du bocage normand</p>
  `;
  root.replaceChildren(main);
}
