import { build } from 'esbuild';
import { mkdir, rm, writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const pkg = path.join(root, 'packages/app-sdk');
const outdir = path.join(pkg, 'dist');
if (path.dirname(outdir) !== pkg || path.basename(outdir) !== 'dist') throw new Error('Invalid build output directory');
await rm(outdir, { recursive: true, force: true });
await mkdir(outdir, { recursive: true });
await build({ absWorkingDir: root, entryPoints: { index: 'packages/app-sdk/src/index.js', react: 'packages/app-sdk/src/react.jsx' },
  outdir, bundle: true, splitting: true, format: 'esm', target: 'es2020', jsx: 'automatic',
  packages: 'external', minify: true, sourcemap: true, metafile: true,
}).then(async result => writeFile(path.join(outdir, 'build-meta.json'), JSON.stringify(result.metafile, null, 2)));
await copyFile(path.join(pkg, 'src/styles.css'), path.join(outdir, 'styles.css'));
await copyFile(path.join(root, 'platform.d.ts'), path.join(outdir, 'platform.d.ts'));
await writeFile(path.join(outdir, 'index.d.ts'), "export * from '@cloudgatedevs/cloudgate-client';\nexport * from './platform.js';\n");
await copyFile(path.join(root, 'LICENSE'), path.join(pkg, 'LICENSE'));
console.log('Built the lightweight app SDK and optional React controls from shared platform source.');
