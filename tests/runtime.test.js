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

const boot = (url = 'http://localhost/quote.html', basket = []) => {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  window.open = () => null;
  if (basket.length) window.localStorage.setItem('stayromax_cart', JSON.stringify({items:basket}));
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
  // Check actual picker choices and user data across both script directions.
  const localized = boot('http://localhost/quote.html?lang=en');
  localized.eval(fs.readFileSync(path.join(root,'public/languages.js'),'utf8'));
  const query = selector => localized.document.querySelector(selector);
  const choose = code => query('[data-language="' + code + '"]').click();
  fill(localized.document, { message: 'Keep these project notes' });
  for (const field of query('#request-form').elements) {
    if (field.name) field.dispatchEvent(new localized.Event('input', { bubbles:true }));
  }
  for (const [code,dir,heading] of [['ur','rtl','قیمت'],['hi','ltr','कोटेशन'],['ar','rtl','عرض سعر'],['en','ltr','quote']]) {
    choose(code);
    check(code + ' language and direction', localized.document.documentElement.lang === code &&
      localized.document.documentElement.dir === dir);
    check(code + ' quote draft survives',query('#request-message').value === 'Keep these project notes');
    check(code + ' persists',JSON.parse(localized.localStorage.getItem('stx-lang')) === code);
    check(code + ' URL', localized.location.pathname === '/' + (code === 'en' ? '' : code + '-') + 'quote');
    const preview = query('#quote-preview');
    preview.open = true;
    preview.dispatchEvent(new localized.Event('toggle'));
    check(code + ' preview is localized',preview.textContent.toLowerCase().includes(heading));
  }
  localized.close();

  // 1. Skip link must not be treated as a route.
  const w1 = boot();
  w1.location.hash = '#main';
  await tick();
  check('skip link keeps the current page', Boolean(w1.document.querySelector('main .route-page')) && !w1.document.querySelector('main .hero'));
  check('skip link keeps the quote form', Boolean(w1.document.getElementById('request-form')));

  // 2. Real hash routes still work (parsed at load; JSDOM's hashchange event is unreliable).
  const w2 = boot('http://localhost/quote.html#/products');
  check('hash route still renders products', Boolean(w2.document.getElementById('product-grades-title')));
  const w2b = boot('http://localhost/quote.html#main');
  check('skip-link hash at load keeps quote form', Boolean(w2b.document.getElementById('request-form')));

  // 3. Motion pause must not destroy Lenis.
  const w3 = boot();
  const navigation = w3.document.querySelector('[data-menu]');
  const companyMenu = w3.document.querySelector('.nav-details');
  companyMenu.open = true;
  companyMenu.querySelector('a').focus();
  w3.document.dispatchEvent(new w3.KeyboardEvent('keydown', {key:'Escape'}));
  check('Escape closes company links and restores focus', !companyMenu.open && w3.document.activeElement === companyMenu.querySelector('summary'));
  navigation.click();
  check('mobile menu names its action and panel', navigation.getAttribute('aria-label') === 'Close navigation menu' &&
    w3.document.getElementById(navigation.getAttribute('aria-controls')).classList.contains('open'));
  w3.document.querySelector('.locale-picker summary').click();
  check('language picker dismisses mobile navigation', navigation.getAttribute('aria-expanded') === 'false' &&
    !w3.document.querySelector('.mobile-panel.open'));
  navigation.click();
  w3.document.querySelector('.mobile-panel a').focus();
  w3.document.dispatchEvent(new w3.KeyboardEvent('keydown', {key:'Escape'}));
  check('Escape restores mobile navigation focus', w3.document.activeElement === navigation &&
    navigation.getAttribute('aria-expanded') === 'false');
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
  w4.document.getElementById('save-request').checked = true;
  submit(w4);
  check('storage failure is reported', w4.document.getElementById('form-status').textContent.includes('could not be saved'));
  check('storage failure is in the toast', !w4.document.getElementById('toast').textContent.includes('Request saved'));
  check('form is kept when saving fails', w4.document.getElementById('request-name').value === 'Ahmed Al-Rashid');
  proto.setItem = originalSetItem;

  // 5. Blocked popup must be reported with a fallback link.
  const w5 = boot();
  w5.open = () => null;
  fill(w5.document);
  w5.document.getElementById('save-request').checked = true;
  submit(w5);
  check('blocked popup is reported', w5.document.getElementById('form-status').textContent.includes('blocked'));
  check('blocked popup offers the link', Boolean(w5.document.querySelector('#form-status a[href^="https://wa.me/"]')));
  check('request still saved when popup is blocked', w5.StayromaxApp.getQuotes().length === 1);

  // 6. Successful popup is reported as opened.
  const w6 = boot();
  w6.open = () => ({ opener: null });
  fill(w6.document);
  w6.document.getElementById('request-email').value = '';
  submit(w6);
  check('phone alone works without saving', w6.localStorage.getItem('stayromax_quotes') === null);
  const recent = Array.from({length: 7}, (_, i) => ({name: String(i), timestamp: new Date().toISOString()}));
  w6.localStorage.setItem('stayromax_quotes', JSON.stringify([...recent, { timestamp: new Date(Date.now() - 31 * 86400000).toISOString() }, null]));
  check('expired and excess copies removed', w6.StayromaxApp.getQuotes().map(q => q.name).join() === '2,3,4,5,6' && JSON.parse(w6.localStorage.getItem('stayromax_quotes')).length === 5);
  check('opened popup is reported', w6.document.getElementById('form-status').textContent.includes('opened'));
  check('opened popup does not show the fallback link', !w6.document.querySelector('#form-status a'));

  const home = boot('http://localhost/index.html#/home');
  const detail = home.document.querySelector('button[data-macro]');
  detail.click();
  check('edge inspection preserves the homepage', home.document.body.dataset.inspect === 'true' && detail.isConnected && Boolean(home.document.getElementById('main')));
  home.document.dispatchEvent(new home.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  check('Escape restores the story view', home.document.body.dataset.inspect === 'false' && detail.isConnected);
  const inspectButton = home.document.querySelector('button[data-inspect]');
  inspectButton.click();
  home.scrollY = 160;
  home.dispatchEvent(new home.Event('scroll'));
  check('scroll exits board inspection and resets the control', home.document.body.dataset.inspect === 'false' &&
    inspectButton.textContent === 'Inspect in 360°');
  home.close();

  const range = boot('http://localhost/quote.html#/products');
  const product = query => range.document.querySelector(query);
  const thicknessSlider = product('#sample-thickness');
  thicknessSlider.value = '6';
  thicknessSlider.dispatchEvent(new range.Event('input', { bubbles: true }));
  check('slider picks a supported thickness and saves it for configuration',
    thicknessSlider.getAttribute('aria-valuetext') === '75 mm' &&
    JSON.parse(range.localStorage.getItem('stayromax:config:xps-board')).thickness === 75);
  product('[data-sample="insert"]').click();
  check('insert has no board thickness slider', !product('#sample-thickness'));
  check('insert shows its own sample and quote path', product('xps-sample').getAttribute('kind') === 'insert' &&
    product('.range-copy .btn').href.includes('product=block-insert') &&
    product('#product-grades-title').parentElement.hidden);
  product('[data-sample="board"]').click();
  check('board returns to configuration and grade comparison', product('xps-sample').getAttribute('kind') === 'board' &&
    !product('#product-grades-title').parentElement.hidden);
  check('switching products retains board thickness', product('#sample-thickness').value === '6');
  range.close();

  const guide = boot('http://localhost/solutions#/solutions');
  const select = (id, value) => {
    const field = guide.document.getElementById(id);
    field.value = value;
    field.dispatchEvent(new guide.Event('change', { bubbles: true }));
  };
  check('no grade assumed before choosing a load', !guide.document.querySelector('.selector-grade'));
  const chooseChallenge = i => guide.document.querySelector('[data-challenge="'+i+'"]').click();
  chooseChallenge(3);
  check('below-grade guidance links to foundation water view',
    guide.document.querySelector('#challenge-detail a').href.includes('application=foundation&view=water') &&
    guide.document.getElementById('selector-application').value === 'foundation');
  chooseChallenge(5);
  check('insert guidance bypasses board grading',
    guide.document.querySelector('#challenge-detail a').href.includes('sample=insert') &&
    guide.document.getElementById('selector-load').disabled && !guide.document.querySelector('.selector-grade'));
  select('selector-application', 'floor');
  check('solutions focuses on grade review', !guide.document.querySelector('.assembly-list') && guide.document.querySelectorAll('[data-challenge]').length === 6);
  select('selector-load', 'moderate');
  guide.document.querySelector('[data-language="ar"]').click();
  const reviewURL = new URL(guide.document.querySelector('#selector-result a').href);
  check('grade review opens on the Arabic route with the selected load and application',
    reviewURL.pathname === '/ar-quote' && reviewURL.searchParams.get('application') === 'floor' &&
    reviewURL.searchParams.get('load') === 'moderate' && reviewURL.searchParams.get('grade') === 'VI');
  const technicalValues = [...guide.document.querySelectorAll('.grade-table td bdi[dir=ltr]')].map(node => node.textContent);
  check('technical ranges and inequalities keep their direction', technicalValues.includes('22–28') && technicalValues.includes('≥24'));
  guide.close();
  const review = boot(reviewURL.href);
  const reviewField = () => review.document.getElementById('request-message');
  check('review includes grade, load and application', reviewField().value.includes('Floor · Moderate loads · Type VI'));
  review.document.querySelector('[data-language="ar"]').click();
  check('automatic review message translates', reviewField().value.includes('الأرضية · أحمال متوسطة'));
  reviewField().value = 'Keep the project notes';
  reviewField().dispatchEvent(new review.Event('input', { bubbles: true }));
  review.document.querySelector('[data-language="en"]').click();
  check('custom review text survives language changes', reviewField().value === 'Keep the project notes');
  review.close();

  const building = boot('http://localhost/applications#/applications');
  building.document.querySelector('[data-application=foundation]').click();
  const discussion = boot(building.document.querySelector('[data-discuss]').href);
  check('discussion includes the active application', discussion.document.getElementById('request-message').value.includes('Foundation'));
  discussion.close();
  building.close();

  const library = boot('http://localhost/resources.html#/resources');
  const doc = library.document;
  const filter = doc.getElementById('resource-type');
  filter.value = 'technical';
  doc.getElementById('resource-search').value = 'XPS TDS';
  filter.dispatchEvent(new library.Event('change', { bubbles: true }));
  check('technical filter finds the XPS datasheet request', doc.querySelectorAll('#resource-list article').length === 1 &&
    doc.querySelector('.request-card a').hash.includes('document=tds'));
  doc.getElementById('resource-search').value = '';
  for (const type of ['technical', 'approval', 'factory']) {
    filter.value = type;
    filter.dispatchEvent(new library.Event('change', { bubbles: true }));
    check(type + ' filter shows two request options', doc.querySelectorAll('#resource-list .request-card').length === 2);
  }
  check('XPS resources exclude catalogue and register downloads', !doc.querySelector('#resource-list a[download], #resource-type option[value="pdf"]'));
  doc.querySelector('[data-reset-library]').click();
  const search = doc.getElementById('resource-search');
  search.value = 'ISO 9001';
  search.dispatchEvent(new library.Event('input', { bubbles: true }));
  check('standard search finds the company request', doc.querySelectorAll('#resource-list article').length === 1 && doc.querySelector('.request-card a').href.includes('document=company'));
  doc.querySelector('[data-reset-library]').click();
  const libraryProduct = doc.getElementById('resource-product');
  libraryProduct.value = 'block-insert';
  libraryProduct.dispatchEvent(new library.Event('change', { bubbles: true }));
  check('insert filter isolates product requests', doc.querySelectorAll('.request-card').length === 4 && doc.getElementById('company-profile').hidden);
  const insertForm = boot(doc.querySelector('.request-card a').href);
  const insertFields = insertForm.document.getElementById('request-form').elements;
  check('insert preview matches Type 13 inquiry', insertFields.grade.value === '13' && insertFields.application.value === 'block-insert' &&
    insertFields.message.value === doc.querySelector('.request-card details p').textContent && insertFields.message.value.includes('Rough finish'));
  insertForm.close();
  const insertQuote = boot('http://localhost/quote.html?product=block-insert', [{config:{thickness:75},quantity:37}]);
  fill(insertQuote.document);
  insertQuote.document.getElementById('request-product').value = 'block-insert';
  insertQuote.document.getElementById('save-request').checked = true;
  let draftUrl = '';
  insertQuote.open = url => { draftUrl = url; return null; };
  submit(insertQuote);
  check('Type 13 draft excludes basket boards', decodeURIComponent(draftUrl).includes('Type 13') && !decodeURIComponent(draftUrl).includes('Board selection'));
  check('saved insert omits boards and preserves basket', insertQuote.StayromaxApp.getQuotes()[0]?.selection.length === 0 &&
    JSON.parse(insertQuote.localStorage.getItem('stayromax_cart')).items[0].quantity === 37);
  insertQuote.close();
  const contactWindow = boot('http://localhost/contact.html#/contact');
  const family = contactWindow.document.getElementById('inquiry-family');
  const contactFields = contactWindow.document.getElementById('request-form').elements;
  family.value = 'block-insert';
  family.dispatchEvent(new contactWindow.Event('change', {bubbles:true}));
  check('contactWindow contact limits insert inquiries to Type 13', contactFields.grade.value === '13' && contactFields.grade.options.length === 1);
  contactWindow.document.querySelector('[data-language="ur"]').click();
  const translated = contactWindow.document.getElementById('request-form').elements;
  check('insert selection survives a language change', translated.family.value === 'block-insert' && translated.grade.value === '13');
  translated.family.value = 'xps-board';
  translated.family.dispatchEvent(new contactWindow.Event('change',{bubbles:true}));
  check('board inquiry restores board grades', translated.grade.value === 'advise' && !translated.grade.querySelector('option[value="13"]'));
  contactWindow.close();
  doc.querySelector('[data-reset-library]').click();
  check('reset restores the profile preview', libraryProduct.value === 'all' && !doc.getElementById('company-profile').hidden && doc.querySelectorAll('.library-pages img').length === 2);
  const requests = Array.from(doc.querySelectorAll('.request-card a'));
  check('six request categories use redirect-safe links', requests.length === 6 && requests.every(a => a.hash.startsWith('#/contact?document=')));
  const inquiry = boot(requests.find(a => a.href.includes('document=reports')).href);
  const fields = () => inquiry.document.getElementById('request-form').elements;
  check('test report request opens with the correct topic', fields().topic.value === 'documents' && fields().message.value.includes('test reports'));
  fields().grade.value = 'VII';
  fields().message.value = 'Please include the specific project report.';
  inquiry.document.querySelector('[data-language="ar"]').click();
  check('changing language preserves edited requests', fields().grade.value === 'VII' && fields().message.value === 'Please include the specific project report.');
  inquiry.close();
  library.close();

  const portfolio = boot('http://localhost/projects.html#/projects');
  const register = portfolio.document;
  const records = register.querySelectorAll('[data-record]');
  check('register preserves all 29 source rows in order', records.length === 29 &&
    Array.from(records).every((row, index) => Number(row.dataset.record) === index + 1));
  const locationFilter = register.querySelector('#project-filters [name=place]');
  locationFilter.value = 'qiddiya';
  locationFilter.dispatchEvent(new portfolio.Event('change', { bubbles: true }));
  check('Qiddiya retains separate package records', register.querySelectorAll('[data-record]:not([hidden])').length === 4);
  register.querySelector('[data-clear-projects]').click();
  register.querySelector('[data-area="qiddiya"]').click();
  check('map selects the four Qiddiya records', locationFilter.value === 'qiddiya' && register.querySelectorAll('[data-record]:not([hidden])').length === 4);
  register.querySelector('[data-feature="21"]').click();
  register.querySelector('[data-show-record="21"]').click();
  check('feature reveals the selected record despite a previous location filter', locationFilter.value === '' && register.querySelector('[data-record="21"]').open && !register.querySelector('[data-record="21"]').hidden);
  const reference = register.querySelector('[data-record="21"]');
  reference.open = true;
  register.querySelector('[data-language="ar"]').click();
  check('language changes keep project details open', register.querySelector('[data-record="21"]').open);
  const quoteLink = register.querySelector('[data-record="21"] a[href^="ar-quote#/quote?"]');
  check('Arabic quote link retains the selected language', quoteLink && quoteLink.hash.includes('lang=ar'));
  const similar = boot(quoteLink.href);
  check('project quote includes the record and XPS product', similar.document.getElementById('request-message').value.includes('MAT-000033') &&
    similar.document.getElementById('request-product').value === 'xps-board');
  similar.close();
  portfolio.close();

  const xps = boot('http://localhost/contact.html#/contact?document=tds');
  const direct = xps.document.querySelector('.factory-contact');
  check('official XPS contact links', direct.querySelector('a[href="tel:+966508886726"]') &&
    direct.querySelector('a[href="mailto:info@spf-xps.com"]') &&
    direct.querySelector('a[href="https://wa.me/966508886726"]'));
  const inquiryForm = xps.document.getElementById('request-form');
  inquiryForm.elements.namedItem('name').value = 'Local Test';
  inquiryForm.elements.email.value = 'test@example.com';
  submit(xps);
  check('email draft goes to XPS', xps.document.getElementById('email-request').href.startsWith('mailto:info@spf-xps.com?'));
  inquiryForm.elements.message.dispatchEvent(new xps.Event('input', {bubbles:true}));
  check('editing invalidates the old email draft', !xps.document.getElementById('email-request'));
  xps.close();

  const previewWindow = boot('http://localhost/quote.html?lang=ar');
  let target;
  previewWindow.open = url => { target = new URL(url); return null; };
  fill(previewWindow.document, { phone: '+٩٦٦ ٥٠ ١٢٣ ٤٥٦٧' });
  const preview = previewWindow.document.getElementById('quote-preview');
  preview.open = true;
  preview.dispatchEvent(new previewWindow.Event('toggle'));
  const message = preview.querySelector('pre').textContent;
  submit(previewWindow);
  check('Arabic number and preview match the WhatsApp draft', message.includes('+966 50 123 4567') && target.searchParams.get('text') === message);
  previewWindow.close();

  console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})();
