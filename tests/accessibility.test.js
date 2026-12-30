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
  window.open = () => ({ opener: null });
  if (!window.HTMLDialogElement || !window.HTMLDialogElement.prototype.showModal) {
    window.HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
    window.HTMLDialogElement.prototype.close = function close() { this.removeAttribute('open'); };
  }
  if (setup) { setup(window); }
  window.eval(app);
  return window;
};

const fill = doc => {
  doc.getElementById('request-role').value = 'contractor';
  doc.getElementById('request-name').value = 'Ahmed Al-Rashid';
  doc.getElementById('request-phone').value = '+966 50 123 4567';
  doc.getElementById('request-email').value = 'ahmed@example.com';
  doc.getElementById('request-product').value = 'xps-board';
  doc.getElementById('request-city').value = 'Riyadh';
  doc.getElementById('request-quantity').value = '5000 m²';
  doc.getElementById('request-message').value = 'Q2 delivery';
};
const submit = w => w.document.getElementById('request-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));

const w = boot('quote.html', 'http://localhost/quote.html');
const doc = w.document;

// L1: localized language button label.
doc.querySelector('[data-language="ar"]').click();
check('language button label localized in Arabic', (doc.querySelector('.locale-picker summary').getAttribute('aria-label') || '').includes('اللغة'));

// M8: saved requests are visible and manageable.
fill(doc);
doc.getElementById('save-request').checked = true;
submit(w);
check('saved panel appears after submit', !doc.getElementById('saved-quotes').hidden && doc.querySelectorAll('.saved-quote').length === 1);
check('saved panel shows the name', doc.querySelector('.saved-quote strong').textContent === 'Ahmed Al-Rashid');
check('no toast used on quote success (L5)', doc.getElementById('toast').textContent === '');
check('status has the success message', doc.getElementById('form-status').textContent.length > 0);

fill(doc);
doc.getElementById('save-request').checked = true;
submit(w);
check('second saved request listed', doc.querySelectorAll('.saved-quote').length === 2);

doc.querySelector('[data-quote-remove]').click();
check('delete removes one saved request', JSON.parse(w.localStorage.getItem('stayromax_quotes')).length === 1);
check('delete updates the list', doc.querySelectorAll('.saved-quote').length === 1);
check('delete announces via status', doc.getElementById('form-status').textContent.includes('حُذف الطلب المحفوظ'));
check('delete focuses status', doc.activeElement === doc.getElementById('form-status'));

// A failed delete must not claim success.
const proto = Object.getPrototypeOf(w.localStorage);
const originalSetItem = proto.setItem;
proto.setItem = () => { throw new Error('QuotaExceededError'); };
doc.querySelector('[data-quote-remove]').click();
check('failed delete keeps the request', JSON.parse(w.localStorage.getItem('stayromax_quotes')).length === 1);
check('failed delete is reported', doc.getElementById('form-status').textContent.includes('تعذّر حذف'));
proto.setItem = originalSetItem;

w.confirm = () => false;
doc.querySelector('[data-quote-clear]').click();
check('cancel keeps saved requests', JSON.parse(w.localStorage.getItem('stayromax_quotes')).length === 1);

w.confirm = () => true;
doc.querySelector('[data-quote-clear]').click();
check('clear removes all saved requests', JSON.parse(w.localStorage.getItem('stayromax_quotes')).length === 0);
check('panel hides when empty', doc.getElementById('saved-quotes').hidden);

// L2: basket count is part of the accessible name and updates.
const wCart = boot('product.html', 'http://localhost/product.html');
wCart.document.querySelector('[data-add]').click();
const basketLabel = wCart.document.querySelector('[data-open-cart]').getAttribute('aria-label');
check('basket label includes the count', basketLabel.endsWith(' 10'));

// L3: error summary is visible with content when validation fails.
const wErr = boot('quote.html', 'http://localhost/quote.html');
wErr.document.getElementById('request-form').dispatchEvent(new wErr.Event('submit', { bubbles: true, cancelable: true }));
const errors = wErr.document.getElementById('form-errors');
check('error summary visible and populated', !errors.hidden && errors.querySelectorAll('li').length > 0);
check('first invalid field focused', wErr.document.activeElement === wErr.document.getElementById('request-role'));

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
