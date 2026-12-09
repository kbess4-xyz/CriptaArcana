import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function packMonsters() {
  const root = fileURLToPath(new URL('./MODELOS MOB/', import.meta.url));
  const assets = {};
  for (const entry of readdirSync(root, {recursive:true})) {
    const file = join(root, entry);
    if (entry.endsWith('.glb')) {
      assets[basename(entry, '.glb')] = readFileSync(file).toString('base64');
    } else if (/Skeleton_(Blade|Crossbow|Staff|Axe|Shield_Large_A)\.gltf$/.test(entry)) {
      const doc = JSON.parse(readFileSync(file));
      for (const resource of [...doc.buffers, ...doc.images]) {
        const data = readFileSync(join(dirname(file), resource.uri));
        resource.uri = 'data:' + (resource.mimeType || 'application/octet-stream') + ';base64,' + data.toString('base64');
      }
      assets[basename(entry, '.gltf')] = Buffer.from(JSON.stringify(doc)).toString('base64');
    }
  }
  return JSON.stringify(assets);
}
