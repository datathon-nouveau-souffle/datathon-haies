import { installerRechargeCoherente } from './offline';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/print.css';

installerRechargeCoherente();

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Point de montage #app introuvable.');
// Par défaut : le pilote réel (copie d’affichage `data/`, générée par `npm run donnees`).
// `?paquet=<dossier>` : un autre paquet (fixtures) ; `?composants` : galerie ; `?accueil` : écran sans données.
// Chaque vue est chargée à la demande.
const params = new URLSearchParams(location.search);
if (params.has('accueil')) void import('./app/welcome').then(m => m.mountWelcome(root));
else if (params.has('composants')) void import('./app/galerie').then(m => m.mountGalerie(root));
else void import('./app/coquille').then(m => m.mountCoquille(root, params.get('paquet') ?? 'data/'));
