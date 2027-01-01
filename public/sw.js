// Only what installing needs: a page to show when a navigation fails offline.
// Nothing is cached, so a new deployment is never hidden by an old copy.
// The page is inline because Cloudflare Pages redirects /offline.html to /offline,
// and browsers refuse a redirected response for a navigation.
const OFFLINE_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>Offline · Guitar Trainer</title>
  </head>
  <body style="font-family: system-ui, sans-serif; padding: 1rem">
    <h1>You are offline</h1>
    <p>Guitar Trainer needs a connection for now. Connect and open it again.</p>
  </body>
</html>`;

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }),
    ),
  );
});
