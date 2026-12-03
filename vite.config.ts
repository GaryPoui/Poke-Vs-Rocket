import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const publicFiles = ['pvr.webmanifest', 'pvr-192.png', 'pvr-512.png'];
const workerSource = new URL('./src/pwa/service-worker.js', import.meta.url);

export default defineConfig({
  plugins: [{
    name: 'pvr-kanto-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const buildFiles = Object.keys(bundle).filter((path) =>
        path.startsWith('assets/') && !path.startsWith('assets/PlayerAccount-')).sort();
      const files = ['index.html', ...publicFiles, ...buildFiles];
      const source = readFileSync(workerSource, 'utf8');
      const hash = createHash('sha256').update(source).update(JSON.stringify(files));
      hash.update(readFileSync(new URL('./index.html', import.meta.url)));
      for (const file of publicFiles) hash.update(readFileSync(new URL(`./public/${file}`, import.meta.url)));
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const BUILD_VERSION = ${JSON.stringify(hash.digest('hex').slice(0, 12))};\n`
          + `const PRECACHE = ${JSON.stringify(files)};\n${source}`,
      });
    },
  }],
});
