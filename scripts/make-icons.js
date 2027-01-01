// Renders public/icons/icon.svg to the PNG sizes the manifest lists.
// Run with `npm run icons` after changing the SVG.
import { readFile } from 'node:fs/promises';
import { firefox } from 'playwright';

const folder = new URL('../public/icons/', import.meta.url);
const svg = await readFile(new URL('icon.svg', folder), 'utf8');

const browser = await firefox.launch();
for (const size of [192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body { margin: 0 } svg { display: block }</style>${svg}`);
  await page.screenshot({ path: new URL(`icon-${size}.png`, folder).pathname });
}
await browser.close();
