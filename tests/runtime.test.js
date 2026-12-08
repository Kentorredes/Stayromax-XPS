const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'public/quote.html'), 'utf8');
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

const boot = (url = 'http://localhost/quote.html') => {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  window.open = () => null;
  window.eval(app);
  return window;
};

const fill = (doc, values = {}) => {
  const set = (id, value) => { doc.getElementById(id).value = value; };
  set('request-role', values.role || 'contractor');
  set('request-name', values.name || 'Ahmed Al-Rashid');
  set('request-phone', values.phone || '+966 50 123 4567');
  set('request-email', values.email || 'ahmed@example.com');
  set('request-product', values.product || 'xps-board');
  set('request-city', values.city || 'Riyadh');
  set('request-quantity', values.quantity || '5000 m²');
  set('request-message', values.message || 'Need delivery in Q2');
};
const submit = (w) => w.document.getElementById('request-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
const tick = () => new Promise(resolve => setTimeout(resolve, 30));

(async () => {
  // 1. Skip link must not be treated as a route.
  const w1 = boot();
  w1.location.hash = '#main';
  await tick();
  check('skip link keeps the current page', Boolean(w1.document.querySelector('main .route-page')) && !w1.document.querySelector('main .hero'));
  check('skip link keeps the quote form', Boolean(w1.document.getElementById('request-form')));

  // 2. Real hash routes still work (parsed at load; JSDOM's hashchange event is unreliable).
  const w2 = boot('http://localhost/quote.html#/products');
  check('hash route still renders products', Boolean(w2.document.getElementById('product-search')));
  const w2b = boot('http://localhost/quote.html#main');
  check('skip-link hash at load keeps quote form', Boolean(w2b.document.getElementById('request-form')));

  // 3. Motion pause must not destroy Lenis.
  const w3 = boot();
  const calls = { stop: 0, start: 0, destroy: 0 };
  w3.stayromaxLenis = { stop: () => { calls.stop += 1; }, start: () => { calls.start += 1; }, destroy: () => { calls.destroy += 1; } };
  w3.document.getElementById('motion-control').click();
  w3.document.getElementById('motion-control').click();
  check('pause stops Lenis', calls.stop === 1);
  check('resume starts Lenis', calls.start === 1);
  check('Lenis is never destroyed', calls.destroy === 0);

  // 4. Storage failure must not claim success or reset the form.
  const w4 = boot();
  const proto = Object.getPrototypeOf(w4.localStorage);
  const originalSetItem = proto.setItem;
  proto.setItem = () => { throw new Error('QuotaExceededError'); };
  w4.open = () => ({ opener: null });
  fill(w4.document);
  submit(w4);
  check('storage failure is reported', w4.document.getElementById('form-status').textContent.includes('could not be saved'));
  check('storage failure is in the toast', !w4.document.getElementById('toast').textContent.includes('Request saved'));
  check('form is kept when saving fails', w4.document.getElementById('request-name').value === 'Ahmed Al-Rashid');
  proto.setItem = originalSetItem;

  // 5. Blocked popup must be reported with a fallback link.
  const w5 = boot();
  w5.open = () => null;
  fill(w5.document);
  submit(w5);
  check('blocked popup is reported', w5.document.getElementById('form-status').textContent.includes('blocked'));
  check('blocked popup offers the link', Boolean(w5.document.querySelector('#form-status a[href^="https://wa.me/"]')));
  check('request still saved when popup is blocked', w5.StayromaxApp.getQuotes().length === 1);

  // 6. Successful popup is reported as opened.
  const w6 = boot();
  w6.open = () => ({ opener: null });
  fill(w6.document);
  submit(w6);
  check('opened popup is reported', w6.document.getElementById('form-status').textContent.includes('opened'));
  check('opened popup does not show the fallback link', !w6.document.querySelector('#form-status a'));

  console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})();
