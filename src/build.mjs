// From src, install three@0.174.0 and esbuild@0.25.12 with npm, then run node build.mjs.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const license = await readFile(new URL('./node_modules/three/LICENSE', import.meta.url), 'utf8');
const result = await build({
  write: false,
  entryPoints: ['demand.js'], bundle: true, minify: true, legalComments: 'inline',
  target: 'es2020', outfile: '../assets/demand.js', banner: {js:'/*!\n'+license.replace(/\r\n/g,'\n').trimEnd()+'\n*/'}
});

// Remove trailing spaces in bundled GLSL directives to keep the generated file diff-clean.
const { path, text } = result.outputFiles[0];
await writeFile(path, text.replace(/[ \t]+$/gm, ''));
