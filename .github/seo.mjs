import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://qasimawan-finnovative-automations.vercel.app';
const verification = 'google4620744d7d729cc7.html';
const sitemap = join(root, 'sitemap.xml');
const titles = new Set();
const descriptions = new Set();
const pages = new Map();

function scan(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['api', 'node_modules'].includes(entry.name)) continue;
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      scan(file);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const html = readFileSync(file, 'utf8');
    if (!/<meta name="robots" content="index, follow, max-image-preview:large">/i.test(html)) continue;

    const path = '/' + relative(root, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1');
    const url = origin + path;
    assert.equal([...html.matchAll(/<link rel="canonical" href="([^"]+)">/gi)].length, 1, path);
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'), 'Invalid canonical: ' + path);
    assert.ok(!/<meta\b[^>]*content="[^"]*\bnoindex\b/i.test(html), 'Conflicting robots directives: ' + path);
    assert.ok(/<html\b[^>]*\blang="en"/i.test(html), path);
    assert.ok(/<meta name="viewport" content="[^"]+"/i.test(html), path);
    assert.equal([...html.matchAll(/<h1(?:\s[^>]*)?>/gi)].length, 1, 'Expected a single H1: ' + path);

    for (const [pattern, seen] of [
      [/<title>([^<]+)<\/title>/gi, titles],
      [/<meta name="description" content="([^"]+)">/gi, descriptions],
    ]) {
      const matches = [...html.matchAll(pattern)];
      assert.equal(matches.length, 1, path);
      assert.ok(!seen.has(matches[0][1]), 'Duplicate metadata: ' + path);
      seen.add(matches[0][1]);
    }
    const scripts = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/gi)];
    assert.ok(scripts.some(([, json]) => JSON.parse(json)['@context'] === 'https://schema.org'), path);
    for (const [, json] of scripts) JSON.parse(json);
    assert.ok(html.includes('<meta property="og:url" content="' + url + '">'), path);
    pages.set(path, html);
  }
}

scan(root);
assert.ok(pages.has('/'), 'Missing homepage');
assert.equal(readFileSync(join(root, verification), 'utf8').trim(), 'google-site-verification: ' + verification);
assert.ok(readFileSync(join(root, 'robots.txt'), 'utf8').includes('Sitemap: ' + origin + '/sitemap.xml'));

const failures = new Set();
const reachable = new Set(['/']);
for (const path of reachable) {
  const html = pages.get(path);
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)) {
    const target = new URL(href.replaceAll('&amp;', '&'), origin + path);
    if (target.origin !== origin) continue;
    const pathname = target.pathname;
    const file = join(root, decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : '');
    if (!existsSync(file)) failures.add(path + ' → ' + href);
    if (!pages.has(pathname)) continue;
    reachable.add(pathname);
    if (target.hash && !pages.get(pathname).includes('id="' + decodeURIComponent(target.hash.slice(1)) + '"')) {
      failures.add(path + ' → ' + href);
    }
  }
}
for (const path of pages.keys()) {
  if (!reachable.has(path)) failures.add('No crawlable link from homepage: ' + path);
}
assert.equal(failures.size, 0, [...failures].join('\n'));

const urls = [...pages.keys()].sort().map(path => '  <url><loc>' + origin + encodeURI(path).replaceAll('&', '&amp;') + '</loc></url>');
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(sitemap, 'utf8').replaceAll('\r\n', '\n'), xml, 'Regenerate sitemap with node .github/seo.mjs');
} else {
  writeFileSync(sitemap, xml);
}
console.log('Validated ' + pages.size + ' indexable pages, local links, robots and Google verification.');
