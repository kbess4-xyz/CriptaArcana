import { readFileSync, writeFileSync } from 'node:fs';

import {packMonsters} from './pack-monsters.mjs';
import {packCourtyard} from './pack-courtyard.mjs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const order = JSON.parse(read('src/ordem.json'));
const css = read('src/interface/jogo.css');
const game = order.map(file => read('src/' + file)).join('').replace('__KAYKIT_COURTYARD__',packCourtyard).replace('__MOB_ASSETS__',packMonsters).replace('__MOB_LOADER__', () => 'data:text/javascript;base64,' + Buffer.from(read('vendor/three-gltf.min.mjs')).toString('base64'));
const template = read('src/index.template.html');
for (const marker of ['<!-- GAME_STYLE -->', '<!-- GAME_MODULE -->']) {
  if (template.split(marker).length !== 2) throw new Error('Marcador inválido: ' + marker);
}
const html = template
  .replace('<!-- GAME_STYLE -->', () => css)
  .replace('<!-- GAME_MODULE -->', () => game);
writeFileSync(new URL('index.html', import.meta.url), html);
