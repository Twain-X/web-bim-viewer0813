import { cp, mkdir, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
// web-ifc-three@0.0.126 was built against web-ifc 0.0.39. Its JavaScript
// imports must always be paired with WASM from the same version.
const source = join(root, 'node_modules', 'web-ifc-three', 'node_modules', 'web-ifc');
const destination = join(root, 'public', 'wasm');
await mkdir(destination, { recursive: true });
for (const file of await readdir(source)) {
  if (file.endsWith('.wasm')) await cp(join(source, file), join(destination, file));
}
console.log('Copied web-ifc WASM files to public/wasm/.');
