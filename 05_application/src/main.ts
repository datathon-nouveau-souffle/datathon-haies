import './styles/tokens.css';
import './styles/base.css';
import { mountWelcome } from './app/welcome';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Point de montage #app introuvable.');
// Sans paramètre : écran de démarrage, aucune requête de données.
// `?paquet=<dossier>` : contrôle du paquet (étape 2), chargé à la demande pour garder l’accueil léger.
const paquet = new URLSearchParams(location.search).get('paquet');
if (paquet) void import('./app/controle-paquet').then(m => m.mountControlePaquet(root, paquet));
else mountWelcome(root);
