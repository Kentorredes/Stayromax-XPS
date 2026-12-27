const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..', 'public');
const read = name => readFileSync(join(root, name), 'utf8');

test('search and social previews work without JavaScript in all languages', () => {
  const sitemap = new JSDOM(read('sitemap.xml'), {contentType: 'text/xml'}).window.document;
  const pending = new Set([...sitemap.querySelectorAll('loc')].map(node => node.textContent));
  const titles = new Set();
  const descriptions = new Set();
  for (const file of readdirSync(root).filter(name => name.endsWith('.html'))) {
    const doc = new JSDOM(read(file)).window.document;
    const hidden = doc.querySelector('meta[name=robots]').content.includes('noindex');
    if (file === 'scroll-preview.html') {
      assert.ok(hidden);
      continue;
    }
    const lang = doc.documentElement.lang;
    const canonical = doc.querySelector('link[rel=canonical]').href;
    const { origin, pathname } = new URL(canonical);
    assert.equal((pathname.slice(1) || 'index') + '.html', file);
    assert.equal(hidden, doc.body.dataset.page === 'cart');
    assert.equal(Boolean(doc.querySelector('link[rel="modulepreload"][href="assets/three-r143.js"]')),
      ['home','products','product','applications'].includes(doc.body.dataset.page), file);
    assert.equal(pending.delete(canonical), !hidden);
    assert.ok(read('robots.txt').includes(origin + '/sitemap.xml'));
    assert.equal(doc.querySelector('link[hreflang="' + lang + '"]').href, canonical);
    for (const locale of ['en', 'ar', 'ur', 'hi', 'x-default']) {
      const url = new URL(doc.querySelector('link[hreflang="' + locale + '"]').href);
      const target = read((url.pathname.slice(1) || 'index') + '.html');
      assert.ok(target.includes('<html lang="' + (locale === 'x-default' ? 'en' : locale) + '"'));
      assert.ok(target.includes('hreflang="' + lang + '" href="' + canonical + '"'));
    }
    const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
    assert.equal(schema.inLanguage, lang);
    assert.equal(schema.url, canonical);
    assert.equal(schema.name, doc.title);
    assert.equal(schema.description, doc.querySelector('meta[name=description]').content);
    assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical);
    assert.equal(doc.querySelector('meta[name="twitter:title"]').content, doc.title);
    assert.ok(!titles.has(doc.title) && !descriptions.has(schema.description), file);
    titles.add(doc.title);
    descriptions.add(schema.description);
    const image = new URL(doc.querySelector('meta[property="og:image"]').content);
    assert.equal(image.href, doc.querySelector('meta[name="twitter:image"]').content);
    const png = readFileSync(join(root, image.pathname.slice(1)));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  }
  assert.equal(pending.size, 0);
});
