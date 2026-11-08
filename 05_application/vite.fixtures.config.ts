// Serveur de développement qui expose fixtures/ (jamais inclus dans le build de production).
// Ouvrir http://127.0.0.1:5173/?paquet=valid/complet/
import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config';

export default mergeConfig(base, defineConfig({ publicDir: 'fixtures' }));
