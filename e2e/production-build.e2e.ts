import { firefox, type Browser, type Page } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { builtInShapes } from '../src/music/shapes';

let browser: Browser;
let server: PreviewServer;
let origin: string;

beforeAll(async () => {
  server = await preview({ preview: { port: 0, host: '127.0.0.1' } });
  const address = server.httpServer.address();
  if (!address || typeof address === 'string') throw new Error('The preview server has no port');
  origin = `http://127.0.0.1:${address.port}`;
  browser = await firefox.launch();
});

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

async function withPage(width: number, run: (page: Page) => Promise<void>) {
  const context = await browser.newContext({ viewport: { width, height: 740 } });
  try {
    await run(await context.newPage());
  } finally {
    await context.close();
  }
}

/** Firefox has no service workers in private browsing, which is what `newContext` gives. */
async function withOrdinaryProfile(run: (page: Page) => Promise<void>) {
  const context = await firefox.launchPersistentContext('');
  try {
    await run(await context.newPage());
  } finally {
    await context.close();
  }
}

const serviceWorkerReady= (page: Page) =>
  page.evaluate(async () => {
    const { active } = await navigator.serviceWorker.ready;
    return active?.scriptURL;
  });

describe('the production build', () => {
  it.concurrent('loads a Shape from its URL directly', () =>
    withPage(360, async (page) => {
      await page.goto(`${origin}/shapes/g-barre-e-shape`);
      await page.getByRole('heading', { level: 1, name: 'G barre' }).waitFor();
    }));

  it.concurrent.each([360, 1280])('fits every page at %i px wide, with touch targets of 44 px', (width) =>
    withPage(width, async (page) => {
      for (const path of ['/', '/nowhere', ...builtInShapes.map(({ id }) => `/shapes/${id}`)]) {
        await page.goto(origin + path);
        await page.getByRole('heading', { level: 1 }).waitFor();
        const layout = await page.evaluate(() => ({
          contentWidth: document.documentElement.scrollWidth,
          targets: [...document.querySelectorAll('a, button')].map((target) => {
            const { width, height } = target.getBoundingClientRect();
            return Math.min(width, height);
          }),
          clippedLabels: [...document.querySelectorAll('svg text')]
            .filter((label) => {
              const inner = label.getBoundingClientRect();
              const outer = label.closest('svg')!.getBoundingClientRect();
              return inner.left < outer.left || inner.right > outer.right;
            })
            .map((label) => label.textContent),
        }));
        expect(layout.clippedLabels, path).toEqual([]);
        expect(layout.contentWidth, path).toBeLessThanOrEqual(width);
        expect(layout.targets.length, path).toBeGreaterThan(0);
        expect(Math.min(...layout.targets), path).toBeGreaterThanOrEqual(44);
      }
    }),
  );

  // The criteria at https://web.dev/articles/install-criteria
  it.concurrent('has the manifest, icons and service worker that Android needs to install it', () =>
    withOrdinaryProfile(async (page) => {
      await page.goto(origin);
      const { manifest, realSizes } = await page.evaluate(async () => {
        const link = document.querySelector<HTMLLinkElement>('link[rel=manifest]');
        const manifest = (await (await fetch(link!.href)).json()) as {
          name: string;
          short_name: string;
          start_url: string;
          display: string;
          prefer_related_applications?: boolean;
          icons: { src: string; sizes: string; type: string; purpose: string }[];
        };
        const realSizes = await Promise.all(
          manifest.icons.map(async (icon) => {
            const image = new Image();
            image.src = icon.src;
            await image.decode();
            return `${image.naturalWidth}x${image.naturalHeight}`;
          }),
        );
        return { manifest, realSizes };
      });

      expect(manifest).toMatchObject({
        name: 'Guitar Trainer',
        short_name: 'Guitar',
        start_url: '/',
        display: 'standalone',
      });
      expect(manifest.prefer_related_applications).toBeUndefined();
      expect(realSizes).toEqual(manifest.icons.map((icon) => icon.sizes));
      expect(realSizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
      expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
      expect(await serviceWorkerReady(page)).toBe(`${origin}/sw.js`);
    }));

  // Stops the server, so it has to stay last and not run concurrently.
  it('shows the offline page when a navigation cannot reach the server', () =>
    withOrdinaryProfile(async (page) => {
      await page.goto(origin);
      await serviceWorkerReady(page);
      await server.close();
      await page.goto(`${origin}/shapes/g-open`);
      await page.getByRole('heading', { name: 'You are offline' }).waitFor();
    }));
});
