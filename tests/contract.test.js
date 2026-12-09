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
check('migrated cart renders', Boolean(wLegacy.document.querySelector('.cart-item')));

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
