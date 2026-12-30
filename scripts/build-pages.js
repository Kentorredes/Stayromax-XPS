// Render static social metadata and all four languages from the same copy as the browser.
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync('public/' + file, 'utf8');
const write = (file, source) => {
  const path = 'public/' + file;
  if (fs.existsSync(path) && read(file).replace(/\r\n/g, '\n') === source.replace(/\r\n/g, '\n')) return;
  fs.writeFileSync(path, source);
};
const app = read('site.js');
// Reject divergence in the existing configurator while it shares data with the new routes.
const {board} = require('../public/product-data.js');
assert.deepEqual(JSON.parse(app.match(/const thicknesses=(\[[^;]+\]);/)[1]),board.thicknesses);
assert.ok(read('selection-pdf.js').includes(board.lengthMm+' × '+board.widthMm));
const urls = new Set();
const titles = new Set();
let origin;
const familyPages = ['block-insert','geofoam'];
const guides = ['roof','wall','floor','foundation','coldroom','panels','inserts','geofoam'];
const files = fs.readdirSync('public').filter(f => f.endsWith('.html') && !/^(ar|hi|ur)[-.]|^scroll-preview/.test(f) && !/^application-|^meeting\.html/.test(f) && !familyPages.includes(f.slice(0,-5)));
for (const name of [...files,...familyPages.map(key=>key+'.html'), ...guides.map(key=>'application-'+key+'.html'), 'meeting.html']) {
  const family = familyPages.includes(name.slice(0,-5)) ? name.slice(0,-5) : '';
  const guide = name.startsWith('application-') ? name.slice(12,-5) : name === 'meeting.html' ? 'meeting' : '';
  const original = guide ? read(guide === 'meeting' ? 'contact.html' : 'applications.html').replace('<body ', '<body data-guide="'+guide+'" ') : family ? read('products.html').replace('<body ', '<body data-family="'+family+'" ') : read(name);
  for (const lang of ['en', 'ar', 'ur', 'hi']) {
    const { window } = new JSDOM(original, {
      url: 'http://localhost/' + name + '?lang=' + lang, runScripts: 'outside-only', pretendToBeVisual: true
    });
    window.matchMedia = () => ({matches: false, addEventListener() {}});
    window.eval(read('languages.js'));
    window.eval(read('product-data.js'));
    window.eval(read('portfolio.js'));
    window.eval(app);
    const doc = window.document;
    const canonical = new URL(doc.querySelector('link[rel=canonical]').href);
    origin = canonical.origin;
    const target = (canonical.pathname.slice(1) || 'index') + '.html';
    assert.equal(doc.documentElement.lang, lang);
    assert.ok(!titles.has(doc.title), doc.title);
    titles.add(doc.title);
    assert.ok(doc.querySelector('main h1'), name);
    const card = new URL(doc.querySelector('meta[property="og:image"]').content);
    assert.ok(fs.existsSync('public' + card.pathname), card.pathname);
    if (!doc.querySelector('meta[name=robots]').content.includes('noindex')) urls.add(canonical.href);
    const head = doc.head.cloneNode(true);
    head.querySelectorAll('style, link[rel=preload], link[rel=modulepreload]').forEach(node => node.remove());
    const font = { en:'manrope-400-latin', ar:'ibm-plex-sans-arabic-400-arabic', hi:'noto-devanagari', ur:'noto-arabic' }[lang];
    const css = head.querySelector('link[rel=stylesheet]');
    css.insertAdjacentHTML('beforebegin', '<link rel="preload" as="font" href="assets/fonts/' + font + '.woff2" type="font/woff2" crossorigin>');
    if (['home', 'product', 'applications', 'products'].includes(doc.body.dataset.page)) {
      css.insertAdjacentHTML('beforebegin', '<link rel="modulepreload" href="assets/three-r143.js">');
    }
    const startup = doc.createElement('style');
    startup.dataset.startup = '';
    startup.textContent = fs.readFileSync('scripts/startup.css', 'utf8');
    if (doc.body.dataset.page === 'home') startup.textContent += fs.readFileSync('scripts/chapters.css', 'utf8');
    if (doc.body.dataset.page === 'products') startup.textContent += fs.readFileSync('scripts/product-view.css', 'utf8');
    if (['manufacturing','quality'].includes(doc.body.dataset.page)) startup.textContent += fs.readFileSync('scripts/factory.css','utf8');
    if (doc.body.dataset.page === 'projects') startup.textContent += fs.readFileSync('scripts/portfolio.css','utf8');
    if (doc.body.dataset.page === 'resources') startup.textContent += fs.readFileSync('scripts/library.css','utf8');
    if (['solutions','applications'].includes(doc.body.dataset.page)) startup.textContent += fs.readFileSync('scripts/guide.css','utf8');
    startup.textContent += read('portfolio.css');
    head.appendChild(startup);
    if (!family && ['home','products'].includes(doc.body.dataset.page)) {
      css.insertAdjacentHTML('beforebegin', '<link rel="preload" as="image" href="assets/images/xps-board-preview.webp">');
    }
    let html = original.replace(/<head>[\s\S]*?<\/head>/, () => head.outerHTML);
    html = html.replace(/<html [^>]+>/, '<html lang="' + lang + '" dir="' + doc.documentElement.dir + '">')
      .replace(/<script src="(?:languages|product-data|portfolio)\.js"><\/script>\s*/g,'')
      .replace('<script src="site.js"></script>', '<script src="languages.js"></script>\n<script src="product-data.js"></script>\n<script src="portfolio.js"></script>\n<script src="site.js"></script>');
    for (const id of ['site-header', 'main', 'site-footer', 'motion-control', 'skip-link', 'cart-dialog']) {
      const node = doc.getElementById(id);
      const tag = node.localName;
      const pattern = new RegExp('<' + tag + '[^>]*id="' + id + '"[^>]*>[\\s\\S]*?</' + tag + '>');
      assert.ok(pattern.test(html), id);
      html = html.replace(pattern, () => node.outerHTML);
    }
    // Each route already contains localized content. Keep the fallback in its language.
    const fallback = {
      en: 'Enable JavaScript to use the 3D views, product options and request forms.',
      ar: 'فعّل JavaScript لاستخدام العروض ثلاثية الأبعاد وخيارات المنتج ونماذج الطلب.',
      ur: 'تھری ڈی منظر، مصنوعات کے انتخاب اور درخواست فارم کے لیے JavaScript فعال کریں۔',
      hi: '3D दृश्य, उत्पाद विकल्प और अनुरोध फ़ॉर्म के लिए JavaScript चालू करें।'
    };
    html = html.replace(/<noscript><section[^]*?<\/section><\/noscript>/, '<noscript><section class="wrap"><p>' + fallback[lang] + '</p></section></noscript>');
    if (family === 'geofoam' || guide === 'meeting') html = html.replace(/^[ \t]+$/gm, '');
    write(target, html.replace(/\r?\n/g, '\n'));
    window.close();
  }
}
for (const dir of fs.readdirSync('public', {withFileTypes:true})) {
  if (!dir.isDirectory() || !fs.existsSync('public/'+dir.name+'/index.html')) continue;
  for (const locale of ['index','ar','hi','ur']) {
    const page = new JSDOM(read(dir.name+'/'+locale+'.html')).window.document;
    urls.add(page.querySelector('link[rel=canonical]').href);
  }
}
write('sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...urls].sort().map(url => '  <url><loc>' + url + '</loc></url>'), '</urlset>', ''].join('\n'));
write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
console.log(titles.size + ' localized pages, ' + urls.size + ' indexable URLs');
