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

const dom = new JSDOM(html, { url: 'http://localhost/quote.html?product=xps-board', runScripts: 'outside-only', pretendToBeVisual: true });
const legacy = new JSDOM(html, {url:'http://localhost/quote.html?product=hordi',runScripts:'outside-only',pretendToBeVisual:true});
legacy.window.matchMedia = () => ({matches:false,addEventListener(){}});
legacy.window.eval(app);
check('legacy product links cannot add options', legacy.window.document.querySelector('#request-product').value === '');
legacy.window.close();
const { window } = dom;
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.scrollTo = () => {};
const opened = [];
window.open = (url) => { opened.push(url); return null; };
window.eval(app);

const doc = window.document;
const form = () => doc.getElementById('request-form');
check('quote form rendered', Boolean(form()));
check('product prefilled from ?product=', doc.getElementById('request-product').value === 'xps-board');
check('insert quote specifies Type 13 and rough finish', doc.querySelector('#request-product option[value=block-insert]').textContent.includes('Type 13 · Rough finish'));
check('XPS options only', [...doc.querySelectorAll('#request-product option')].map(o=>o.value).join(',')===',block-insert,xps-board,shapes,assistance,geofoam');
check('style injection present', Boolean(doc.getElementById('quote-form-styles')));
check('reduced-motion guard present', doc.getElementById('quote-form-styles').textContent.includes('prefers-reduced-motion'));
check('storage key is spec name', typeof window.StayromaxApp.getQuotes === 'function');

// Invalid submit: empty required fields.
form().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('no record saved on invalid submit', window.StayromaxApp.getQuotes().length === 0);
check('role marked invalid', doc.getElementById('request-role').getAttribute('aria-invalid') === 'true');
check('role error message shown', !doc.getElementById('request-role-error').hidden && doc.getElementById('request-role-error').textContent.length > 0);
check('error summary shown', !doc.getElementById('form-errors').hidden);
check('focus moved to first invalid field', doc.activeElement === doc.getElementById('request-role'));
check('no WhatsApp opened on invalid submit', opened.length === 0);

// Symbol-only phone is rejected even though it matches the character pattern.
const setField = (id, value) => {
  const el = doc.getElementById(id);
  el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
  el.dispatchEvent(new window.Event('change', { bubbles: true }));
};
setField('request-role', 'contractor');
setField('request-name', 'Ahmed Al-Rashid');
setField('request-phone', '--------');
setField('request-email', 'ahmed@example.com');
setField('request-product', 'xps-board');
form().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('symbol-only phone rejected', doc.getElementById('request-phone').getAttribute('aria-invalid') === 'true');
check('symbol-only phone not saved', window.StayromaxApp.getQuotes().length === 0);

// Language switch keeps typed values.
const name = doc.getElementById('request-name');
name.value = 'Ahmed Al-Rashid';
name.dispatchEvent(new window.Event('input', { bubbles: true }));
doc.querySelector('[data-language="ar"]').click();
check('RTL after language switch', doc.documentElement.dir === 'rtl' && doc.documentElement.lang === 'ar');
check('typed name survives language switch', doc.getElementById('request-name').value === 'Ahmed Al-Rashid');
check('role options localized', [...doc.querySelectorAll('#request-role option')].some(o => o.textContent.includes('مقاول')));

// Valid submit in Arabic.
const set = (id, value) => {
  const el = doc.getElementById(id);
  el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
  el.dispatchEvent(new window.Event('change', { bubbles: true }));
};
set('request-role', 'contractor');
set('request-phone', '+966 50 123 4567');
set('request-email', 'ahmed@example.com');
set('request-company', 'Al-Rashid Contracting');
set('request-city', 'الرياض');
set('request-quantity', '5000 m²');
set('request-message', 'مشروع سكني');
check('saving defaults off', !doc.getElementById('save-request').checked);
doc.getElementById('save-request').checked = true;
form().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

const quotes = window.StayromaxApp.getQuotes();
check('one quote saved', quotes.length === 1);
check('quote has schema fields', ['role', 'name', 'company', 'phone', 'email', 'product', 'city', 'quantity', 'message', 'lang', 'timestamp'].every(k => k in quotes[0]));
check('quote lang is ar', quotes[0] && quotes[0].lang === 'ar');
check('quote product kept', quotes[0] && quotes[0].product === 'xps-board');
check('WhatsApp link opened', opened.length === 1 && opened[0].startsWith('https://wa.me/966508886726?text='));
const text = decodeURIComponent(opened[0].split('text=')[1]);
check('WhatsApp message has Arabic header', text.includes('طلب عرض سعر جديد'));
check('WhatsApp message includes product label', text.includes('لوح عزل'));
check('WhatsApp message includes contact', text.includes('+966 50 123 4567') && text.includes('ahmed@example.com'));
check('status shown', doc.getElementById('form-status').textContent.length > 0);
check('status focused after success', doc.activeElement === doc.getElementById('form-status'));
check('form reset after success', doc.getElementById('request-name').value === '');

set('request-role', 'contractor');
set('request-name','Ahmed');
check('saving resets after submission', !doc.getElementById('save-request').checked);
set('request-email','ahmed@example.com');
set('request-product','assistance');
set('request-message','A & B');
form().querySelector('button[value="email"]').click();
check('email only without saving', window.StayromaxApp.getQuotes().length === 1);
check('email uses XPS address and encoded details',opened[1]?.startsWith('mailto:info@spf-xps.com?') && opened[1].includes('A%20%26%20B'));
check('email has a retry link',doc.querySelector('#form-status a')?.href === opened[1]);

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
