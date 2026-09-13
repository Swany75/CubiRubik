import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
async function walk(dir, prefix = '') {
  const result = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = prefix + entry.name
    if (entry.isDirectory()) result.push(...await walk(join(dir, entry.name), name + '/'))
    else if (entry.name !== 'sw.js') result.push(name)
  }
  return result.sort()
}
const files = await walk('dist')
const hash = createHash('sha256')
for (const file of files) hash.update(await readFile(join('dist', file)))
const cache = 'cubirubik-' + hash.digest('hex').slice(0, 16)
await writeFile('dist/sw.js', `
const CACHE = ${JSON.stringify(cache)};
const FILES = ${JSON.stringify(files.map(file => './' + file))};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('cubirubik-') && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    if (event.request.mode === 'navigate') return (await cache.match('./index.html')) || fetch(event.request);
    return (await cache.match(event.request)) || fetch(event.request);
  }));
});
`)
console.log('PWA: precached ' + files.length + ' local files, including the solver worker.')
