import { build as esbuild } from 'esbuild';
import { build as viteBuild } from 'vite';
import { readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { buildManifest } from './manifest.config.ts';

const dev = process.argv.includes('--dev');
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });

// O WA-JS tem um `eval("require")` que só roda no Node; removido para o pacote não ter eval (regra da loja).
const noEval = {
  name: 'no-eval',
  setup(b) {
    b.onLoad({ filter: /wppconnect-wa\.js$/ }, (args) => {
      const src = readFileSync(args.path, 'utf8').replaceAll('eval("require")', '(()=>{throw new Error("node-only")})');
      return { contents: src, loader: 'js' };
    });
  },
};

await esbuild({
  plugins: [noEval],
  entryPoints: { content: 'src/content/index.ts', injected: 'src/wa/injected.ts', background: 'src/background/index.ts' },
  outdir: 'dist',
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  minify: !dev,
  sourcemap: false,
  logLevel: 'warning',
});

await viteBuild({ configFile: 'vite.config.ts', logLevel: 'warn' });

writeFileSync('dist/manifest.json', JSON.stringify(buildManifest(version, { store: !dev }), null, 2));
console.log(`AtendeAI v${version} (${dev ? 'dev' : 'store'}) -> dist/`);
