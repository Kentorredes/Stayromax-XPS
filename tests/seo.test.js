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
    assert.notEqual(file, 'scroll-preview.html');
    const lang = doc.documentElement.lang;
    if (doc.body.dataset.page === 'quality') {
      const links = [...doc.querySelectorAll('#board-epds .epd-list a')];
      assert.deepEqual(links.map(a => a.href), [28907,28906,28908,28909].map(id => 'https://www.environdec.com/library/epd' + id));
      for (const a of links) assert.ok(a.textContent.includes('EPD-IES-00' + a.href.slice(-5) + ':001'));
      assert.equal(doc.querySelector('#board-epds time').dateTime,'2031-03-22');
    }
    if (doc.body.dataset.family) {
      const family = doc.body.dataset.family;
      assert.ok(doc.querySelector(family === 'geofoam' ? '#fill-form' : 'xps-sample[kind="insert"]'));
      assert.ok(!doc.querySelector('.grade-table'));
    } else if (['products','solutions'].includes(doc.body.dataset.page)) {
      const table = doc.querySelector('.grade-table');
      assert.doesNotMatch(table.textContent, /Class A/);
      for (const method of ['D1621','D1622','C203','C518','C272','D2863','E84','UL 723']) assert.ok(table.textContent.includes(method));
    }
    const footer = doc.querySelector('footer');
    assert.ok(footer.textContent.includes('SPF Company Limited'), file);
    for (const href of ['tel:+966508886726','mailto:info@spf-xps.com','https://wa.me/966508886726']) {
      assert.ok(footer.querySelector('a[href="' + href + '"]'), file);
    }
    assert.ok(footer.querySelector('a[download][href="assets/stayromax-xps-profile.pdf"]'), file);
    assert.match(footer.querySelector('address a').href, /google.com\/maps\/search.*Second%20Industrial%20City/);
    const terms = lang === 'en' ? 'terms.html' : lang + '-terms';
    assert.ok(doc.querySelector('footer a[href="' + terms + '"]'), file);
    if (doc.body.dataset.page === 'quote') {
      assert.ok(doc.querySelector('#request-form a[href="' + terms + '"][target="_blank"][rel~="noopener"]'), file);
    }
    if (doc.body.dataset.page === 'terms') {
      assert.equal(doc.querySelectorAll('main article h2').length, 5);
      assert.ok(doc.querySelector('main a[href*="privacy"]'));
    }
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
  for (const section of ['knowledge','export','faq','articles','news','installation-guides','energy-conservation']) {
    for (const locale of ['index','ar','hi','ur']) {
      const doc = new JSDOM(read(section+'/'+locale+'.html')).window.document;
      assert.ok(pending.delete(doc.querySelector('link[rel=canonical]').href),section+'/'+locale);
    }
  }
  assert.equal(pending.size, 0);
});

test('public build contains only registered public PDFs and no internal handoff files', () => {
  const files = readdirSync(root, {recursive:true}).map(file => file.split('\\').join('/'));
  assert.deepEqual(files.filter(file => /\.pdf$/i.test(file)).sort(), [
    'Projects/Completed Projects List.pdf',
    'assets/docs/xps-block-insert-technical-data.pdf',
    'assets/docs/xps-company-profile.pdf',
    'assets/docs/xps-msds.pdf',
    'assets/docs/xps-technical-data.pdf',
    'assets/stayromax-xps-profile.pdf'
  ]);
  assert.deepEqual(files.filter(file => /\.md$|scroll-preview/i.test(file)), []);
});
