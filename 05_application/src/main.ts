import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/print.css';
import { mountWelcome } from './app/welcome';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Point de montage #app introuvable.');
// Sans paramètre : écran de démarrage, aucune requête de données.
// `?paquet=<dossier>` : application ; `?composants` : galerie. Chargés à la demande pour garder l’accueil léger.
const params = new URLSearchParams(location.search);
const paquet = params.get('paquet');
if (paquet) void import('./app/coquille').then(m => m.mountCoquille(root, paquet));
else if (params.has('composants')) void import('./app/galerie').then(m => m.mountGalerie(root));
else mountWelcome(root);
