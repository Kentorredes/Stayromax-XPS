const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/site.js'), 'utf8');

let failures = 0;
const check = (label, value) => {
  if (value) {
    console.log('PASS', label);
  } else {
    failures += 1;
    console.log('FAIL', label);
  }
};

const boot = (page, url, setup) => {
  const html = fs.readFileSync(path.join(root, `public/${page}`), 'utf8');
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  window.open = () => null;
  if (!window.HTMLDialogElement || !window.HTMLDialogElement.prototype.showModal) {
    window.HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
    window.HTMLDialogElement.prototype.close = function close() { this.removeAttribute('open'); };
  }
  if (setup) { setup(window); }
  window.eval(app);
  return window;
};

// Language priority: URL > storage > browser > en
const wLangParam = boot('quote.html', 'http://localhost/quote.html?lang=ar');
check('?lang=ar wins', wLangParam.document.documentElement.lang === 'ar');
check('?lang=ar is persisted to stx-lang', JSON.parse(wLangParam.localStorage.getItem('stx-lang')) === 'ar');
check('hash ?lang=ar wins', boot('quote.html', 'http://localhost/quote.html#/quote?lang=ar').document.documentElement.lang === 'ar');
check('?lang=en beats stored ar', boot('quote.html', 'http://localhost/quote.html?lang=en', w => w.localStorage.setItem('stx-lang', JSON.stringify('ar'))).document.documentElement.lang === 'en');
check('stored stx-lang used without URL', boot('quote.html', 'http://localhost/quote.html', w => w.localStorage.setItem('stx-lang', JSON.stringify('ar'))).document.documentElement.lang === 'ar');
check('legacy language key migrated', boot('quote.html', 'http://localhost/quote.html', w => w.localStorage.setItem('stayromax-language', JSON.stringify('ar'))).document.documentElement.lang === 'ar');
check('browser language used as fallback', boot('quote.html', 'http://localhost/quote.html', w => Object.defineProperty(w.navigator, 'language', { value: 'ar-SA', configurable: true })).document.documentElement.lang === 'ar');

// Switching language updates the URL parameter instead of being overridden on reload.
const wLang = boot('quote.html', 'http://localhost/quote.html?lang=ar');
wLang.document.querySelector('[data-language]').click();
check('switch updates document language', wLang.document.documentElement.lang === 'en');
check('switch updates the URL lang param', new URLSearchParams(wLang.location.search).get('lang') === 'en');
check('switch saves stx-lang', JSON.parse(wLang.localStorage.getItem('stx-lang')) === 'en');

// Config storage key + legacy migration.
const wCfg = boot('product.html', 'http://localhost/product.html', w => w.localStorage.setItem('stayromax-config', JSON.stringify({ thickness: 75 })));
check('legacy config is read', wCfg.StayromaxApp.getConfig().thickness === 75);
const thickness = wCfg.document.getElementById('thickness');
thickness.value = '100';
thickness.dispatchEvent(new wCfg.Event('change', { bubbles: true }));
check('config saved under spec key', JSON.parse(wCfg.localStorage.getItem('stayromax:config:xps-board')).thickness === 100);
check('old config key is not overwritten', JSON.parse(wCfg.localStorage.getItem('stayromax-config')).thickness === 75);

// Cart state + CartItem contract.
const wCart = boot('product.html', 'http://localhost/product.html');
wCart.document.querySelector('[data-add]').click();
let state = JSON.parse(wCart.localStorage.getItem('stayromax_cart'));
check('cart stored under spec key as CartState', Boolean(state) && Array.isArray(state.items) && typeof state.updatedAt === 'string' && typeof state.version === 'number');
const item = state && state.items[0];
check('cart item has contract fields', Boolean(item) && ['id', 'productId', 'productName', 'variantId', 'variantName', 'quantity', 'currency', 'addedAt'].every(k => k in item));
check('cart item currency is SAR', item && item.currency === 'SAR');
check('cart item keeps the configuration', item && item.config && item.config.thickness === 50 && item.config.quantity === 10);

wCart.document.querySelector('[data-add]').click();
state = JSON.parse(wCart.localStorage.getItem('stayromax_cart'));
check('same variant is upserted', state.items.length === 1 && state.items[0].quantity === 20);

const qty = wCart.document.querySelector('[data-cart-quantity]');
qty.value = '3';
qty.dispatchEvent(new wCart.Event('change', { bubbles: true }));
state = JSON.parse(wCart.localStorage.getItem('stayromax_cart'));
check('cart quantity updates by id', state.items[0].quantity === 3);
const afterQty = wCart.localStorage.getItem('stayromax_cart');
const wReload = boot('cart.html', 'http://localhost/cart.html', w => w.localStorage.setItem('stayromax_cart', afterQty));
check('edited quantity survives reload', wReload.document.querySelector('[data-cart-quantity]').value === '3');

wCart.document.querySelector('[data-remove]').click();
state = JSON.parse(wCart.localStorage.getItem('stayromax_cart'));
check('cart remove works by id', state.items.length === 0);
check('cart version increments', state.version > 1);

// Cart survives moving to another page.
const wCart2 = boot('product.html', 'http://localhost/product.html');
wCart2.document.querySelector('[data-add]').click();
const savedCart = wCart2.localStorage.getItem('stayromax_cart');
const wCartPage = boot('cart.html', 'http://localhost/cart.html', w => w.localStorage.setItem('stayromax_cart', savedCart));
check('cart renders on another page', Boolean(wCartPage.document.querySelector('.cart-item')));
check('cart count in header', wCartPage.document.querySelector('[data-count]').textContent === '10');

// Legacy cart migration.
const wLegacy = boot('cart.html', 'http://localhost/cart.html', w => w.localStorage.setItem('stayromax-cart', JSON.stringify([{ thickness: 75, finish: 'rough', edge: 'square', grade: 'V', quantity: 2 }])));
const migrated = JSON.parse(wLegacy.localStorage.getItem('stayromax_cart'));
check('legacy cart migrated', migrated && migrated.items.length === 1 && migrated.items[0].quantity === 2 && migrated.items[0].config.thickness === 75);
check('legacy rough boards become smooth', migrated.items[0].config.finish === 'smooth' && !migrated.items[0].variantName.includes('rough'));
check('migrated cart renders', Boolean(wLegacy.document.querySelector('.cart-item')));

// Viewing another assembly should not change an existing specification.
const chooser = boot('index.html', 'http://localhost/index.html');
const pick = selector => chooser.document.querySelector(selector).click();
pick('[data-application="floor"]');
pick('[data-configure-use]');
pick('[data-grade="VII"]');
check('selected grade shows the matching flexural strength', chooser.document.querySelector('.grade-summary').textContent.includes('517 kPa'));
pick('[data-add]');
pick('[data-application="wall"]');
check('browsing preserves the intended use', chooser.StayromaxApp.getConfig().use === 'floor');
pick('[data-configure-use]');
pick('[data-add]');
const selections = JSON.parse(chooser.localStorage.getItem('stayromax_cart')).items;
check('different applications remain separate in a quote', selections.length === 2 &&
  selections[0].config.use === 'floor' && selections[1].config.use === 'wall' &&
  selections.every(entry => entry.config.grade === 'VII'));
pick('[data-grade="recommend"]');
check('grade advice clears the previous selection', chooser.StayromaxApp.getConfig().grade === 'recommend');
chooser.close();
const listing = boot('products.html','http://localhost/products.html', w =>
  w.localStorage.setItem('stayromax:config:xps-board', JSON.stringify({thickness:150})));
check('Products starts at 100 mm independently of the homepage', listing.StayromaxApp.getConfig().thickness === 100 &&
  listing.document.getElementById('sample-thickness').value === '7');
const field = selector => listing.document.querySelector(selector);
field('[data-grade="VII"]').click();
field('[data-edge="square"]').click();
field('#sample-thickness').value = '7';
field('#sample-thickness').dispatchEvent(new listing.Event('input',{bubbles:true}));
field('#sample-count').value = '12';
field('#sample-count').dispatchEvent(new listing.Event('input',{bubbles:true}));
check('live product settings preserve the comparison table',field('.grade-table') && field('.grade-summary').textContent.includes('517 kPa'));
check('product coverage tracks quantity',field('[data-coverage]').textContent.includes('9 m²'));
field('[data-add]').click();
const board = JSON.parse(listing.localStorage.getItem('stayromax_cart')).items[0];
check('configured sample reaches basket',board.quantity===12 && board.config.thickness===100 &&
  board.config.grade==='VII' && board.config.edge==='square' && board.config.finish==='smooth');
field('[data-close-cart]').click();
field('[data-sample="insert"]').click();
check('Type 13 insert excludes board settings',!field('[data-grade]') && !field('[data-measure]') && field('.range-copy dl').textContent.includes('13'));
field('[data-sample="board"]').click();
check('returning to board retains settings',field('#sample-thickness').value==='7' && field('[data-edge="square"]').getAttribute('aria-pressed')==='true');
listing.close();
const estimate = boot('products.html','http://localhost/products.html');
const input = selector=>estimate.document.querySelector(selector);
input('[data-more-area]').click();
input('#board-area').value='100';
input('.estimate-line:last-child input').value='50';
input('#cutting').value='5';
input('[data-calculate]').click();
check('allowance applied once to total',input('#sample-count').value==='210');
input('[data-drop-area]').click();
input('#board-area').value='0.76';
input('#cutting').value='';
input('[data-calculate]').click();
check('round incomplete boards up',input('#sample-count').value==='2');
input('#board-area').value='7499.25';
input('#cutting').value='1';
input('[data-calculate]').click();
check('too many boards never silently truncated',input('#sample-count').value==='2' && input('#area-result').textContent.includes('9,999'));
estimate.close();
const shared=boot('cart.html','http://localhost/cart.html?boards=1903005u0130004');
check('share preview has mixed thickness volume',shared.document.querySelector('main .board-totals').textContent.includes('31.575 m³'));
check('shared link does not change basket until requested',!shared.localStorage.getItem('stayromax_cart'));
shared.document.querySelector('[data-import-boards]').click();
const recovered=JSON.parse(shared.localStorage.getItem('stayromax_cart')).items;
check('QR import restores configurations',recovered.length===2 && recovered[0].quantity===210 && recovered[1].config.edge==='square');
shared.close();
const broken=boot('cart.html','http://localhost/cart.html?boards=19030000');
check('cannot import invalid quantity',!broken.document.querySelector('[data-import-boards]'));
broken.close();



console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
