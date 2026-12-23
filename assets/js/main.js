/* =============================================================
   RZD · main.js
   Ponto de entrada. Só amarra os módulos.
   ============================================================= */

import { iniciarUI } from './ui.js';
import { iniciarVisualizadores } from './viz.js';
import { player } from './player.js';
import { iniciarTopo } from './topo.js';

iniciarUI();
iniciarVisualizadores(player);
iniciarTopo();

// atalho de teclado para o console: window.rzd expõe o player
window.rzd = player;
