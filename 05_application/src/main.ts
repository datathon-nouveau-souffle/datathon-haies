import './styles/tokens.css';
import './styles/base.css';
import { mountWelcome } from './app/welcome';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Point de montage #app introuvable.');
mountWelcome(root);
