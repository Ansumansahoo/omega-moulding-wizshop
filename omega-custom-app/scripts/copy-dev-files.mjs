// Copies the local test page and sample products from the connect kit into public/ (not committed).
// Usage: npm run dev-files -- "/path/to/Omega_Custom_App_Connect_Kit"
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const kit = process.argv[2];
if (!kit) throw new Error('Give the path of the connect kit folder');
mkdirSync('public', { recursive: true });
for (const file of ['host-harness.html', 'omega_fixtures.json']) copyFileSync(join(kit, file), join('public', file));
console.log('Copied. Run "npm run dev" and open /host-harness.html');
