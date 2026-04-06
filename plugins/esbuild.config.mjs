import esbuild from 'esbuild';

const prod = process.argv[2] === 'production';

const context = await esbuild.context({
  entryPoints: ['src/main.js'],
  bundle: true,
  external: ['obsidian', 'electron', 'keytar'],
  format: 'cjs',
  target: 'es2020',
  outfile: 'main.js',
  logLevel: 'info',
  sourcemap: prod ? false : 'inline',
  treeShaking: true,
  minify: prod,
});

if (prod) {
  await context.rebuild();
  process.exit(0);
} else {
  await context.watch();
}
