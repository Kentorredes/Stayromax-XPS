const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {JSDOM} = require('jsdom');
const {board,insert,fillEstimate,geofoam,insertDesigns,insertDensities} = require('../public/product-data');
const read = file => fs.readFileSync('public/' + file,'utf8');
const locales = ['', 'ar-', 'ur-', 'hi-'];
const boot = (file, url) => {
  const dom = new JSDOM(read(file), {url, runScripts: 'outside-only', pretendToBeVisual: true});
  const w = dom.window;
  w.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}});
  w.scrollTo = () => {};
  w.open = () => null;
  w.eval(read('site.js'));
  return w;
};
test('legacy board selection, comparison and PDF agree with the planning register', () => {
  const app = read('site.js');
  const grades = JSON.parse(app.match(/const productGrades = (\[[^;]+\]);/)[1]
    .replace(/(\w+):/g,'"$1":').replaceAll("'",'"').replace(/,\s*\]/,']'));
  assert.deepEqual(grades,board.grades);
  assert.deepEqual(JSON.parse(app.match(/const thicknesses=(\[[^;]+\]);/)[1]),board.thicknesses);
  assert.ok(read('products.html').includes(board.size));
  assert.ok(read('selection-pdf.js').includes(board.lengthMm+' × '+board.widthMm));
  assert.equal(board.area,0.75);
  assert.deepEqual(insert,{type:'13',finish:'rough'});
  const fn = Function('return '+app.match(/function estimateBoards[^]*?\n\}/)[0])();
  for (const area of [0.01,0.75,1,15,7499.25]) {
    assert.equal(fn([area],0).boards,Math.ceil(area/board.area));
  }
  assert.equal(fn([10,5],5).boards,21);
});
test('fill volume, exact boundaries, range checks and standard Geofoam dimensions', () => {
  const fixture=[2500,700,400];
  assert.deepEqual(fillEstimate(7,1,1,0),{volume:7,adjusted:7,unit:0.7,count:'10'});
  assert.equal(fillEstimate(7,1,1,0,fixture).count,'10');
  assert.equal(fillEstimate(7,1,1,5).count,'11');
  assert.equal(fillEstimate(.1,.2,.3,0,[100,200,300]).count,'1');
  for (const bad of [0,-1,Infinity,NaN,'','1e3',0.0001,10001]) assert.throws(()=>fillEstimate(1,bad,1,0));
  for (const bad of [-1,101,0.001,'']) assert.throws(()=>fillEstimate(1,1,1,bad));
});
test('four localized homepages preserve the factory and link the product range',()=>{
  for(const key of ['index','ar','hi','ur']) {
    const d=new JSDOM(read(key+'.html')).window.document;
    assert.equal(d.querySelectorAll('.final-chapter .family-links a').length,3);
    assert.ok(d.querySelector('#spf-factory a[href*="projects"]'));
    assert.ok(d.querySelector('.factory-photo img'));
    assert.equal(d.querySelectorAll('[data-scene]').length,9);
  }
});
test('family page names, breadcrumbs and Arabic terminology',()=>{
  for (const key of ['','ar-','hi-','ur-']) for (const route of ['geofoam','block-insert']) {
    const doc=new JSDOM(read(key+route+'.html')).window.document;
    const schema=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
    assert.equal(schema.breadcrumb.itemListElement.at(-1).item,schema.url);
    assert.ok(schema.url.endsWith('/'+key+route));
    assert.doesNotMatch(doc.querySelector('main').textContent,/\bG3\b/);
    if(route==='geofoam') assert.equal(doc.querySelector('.block-standard bdi').textContent,'2500 × 700 × 400 mm');
    if(key==='ar-')assert.doesNotMatch(doc.body.textContent,/إكس بي إس/);
  }
});
test('built documents load each script once and reference existing local files',()=>{
  for (const file of fs.readdirSync('public').filter(name=>name.endsWith('.html'))) {
    const doc=new JSDOM(read(file),{url:'https://local.test/'+file}).window.document;
    const scripts=[...doc.querySelectorAll('script[src]')].map(node=>node.src);
    assert.equal(scripts.length,new Set(scripts).size,file);
    for(const node of doc.querySelectorAll('[src],[href]')){
      const url=new URL(node.getAttribute('src')||node.getAttribute('href'),doc.URL);
      if(url.origin!=='https://local.test')continue;
      let target=decodeURIComponent(url.pathname.slice(1))||'index.html';
      if(!target.split('/').at(-1).includes('.'))target+='.html';
      assert.ok(fs.existsSync('public/'+target),file+' → '+target);
    }
  }
});

test('each product has one localized three-way selector and the corresponding 3D viewer', () => {
  for (const prefix of ['', 'ar-', 'hi-', 'ur-']) {
    const routes = ['products', 'block-insert', 'geofoam'];
    for (const [i, route] of routes.entries()) {
      const doc = new JSDOM(read(prefix + route + '.html')).window.document;
      const links = [...doc.querySelectorAll('.range-heading nav a')];
      assert.deepEqual(links.map(link => link.href), routes.map(slug => '/' + prefix + slug));
      assert.equal(doc.querySelectorAll('.range-heading [aria-current="page"]').length, 1);
      assert.equal(links[i].getAttribute('aria-current'), 'page');
      assert.equal(doc.querySelector('.range-switch'), null);
      assert.equal(doc.querySelectorAll('xps-sample').length, 1);
      assert.equal(doc.querySelector('xps-sample').getAttribute('kind'), ['board','insert','geofoam'][i]);
      assert.ok(doc.querySelector('xps-sample canvas[tabindex="0"]'));
    }
  }
});

test('Revision 1 and 2 data follow the approved register and proposed grades stay non-orderable', () => {
  assert.equal(board.lambda, 0.03);
  assert.equal(board.rValue(100), 100 / 1000 / 0.03);
  assert.equal(insertDesigns.length, 9);
  assert.equal(insertDensities.length, 4);
  assert.deepEqual([...geofoam.blockMm], [2500, 700, 400]);
  assert.equal(fillEstimate(2500 / 1000, 700 / 1000, 400 / 1000, 0).unit, 0.7);
  assert.equal(fillEstimate(2.5, 0.7, 0.4, 0).count, '1');
  assert.equal(geofoam.grades.find(grade => grade.id === 'G3').proposed, true);
  for (const prefix of locales) {
    const quote = new JSDOM(read(prefix + 'quote.html')).window.document;
    assert.ok(quote.querySelector('#request-product option[value="geofoam"]'));
    assert.deepEqual([...quote.querySelectorAll('#geo-grade option')].map(option => option.value), ['', 'G1', 'G2', 'G4']);
    const geofoamDoc = new JSDOM(read(prefix + 'geofoam.html')).window.document;
    assert.ok(geofoamDoc.getElementById('fill-form'));
    assert.ok(geofoamDoc.getElementById('geo-grades'));
    assert.match(geofoamDoc.getElementById('geo-proposed-row').innerHTML, /\bG3\b/);
    assert.doesNotMatch(geofoamDoc.querySelector('main').textContent, /\bG3\b/);
    for (const route of ['products', 'block-insert']) {
      const insertDoc = new JSDOM(read(prefix + route + '.html')).window.document;
      assert.equal(insertDoc.querySelectorAll('#insert-config input[name="profile"]').length, 10);
      assert.ok(insertDoc.querySelector('#insert-config input[value="other"]'));
      assert.equal(insertDoc.querySelectorAll('#insert-config select[name="density"] option').length, 4);
    }
    const contact = new JSDOM(read(prefix + 'contact.html')).window.document;
    assert.ok(contact.querySelector('#meeting-form #meeting-type'));
    assert.ok(contact.querySelector('#meeting-form #meeting-date'));
    assert.equal(contact.querySelectorAll('#meeting-form #meeting-time option').length, 5);
    const resources = new JSDOM(read(prefix + 'resources.html')).window.document;
    assert.ok(resources.getElementById('board-datasheet'));
    assert.ok(resources.querySelector('[data-download-datasheet="board"]'));
    assert.ok(resources.querySelector('[data-download-datasheet="insert"]'));
  }
});

test('new interface strings have Urdu and Hindi translations', () => {
  const ctx = {window: {}};
  vm.createContext(ctx);
  vm.runInContext(read('languages.js'), ctx);
  const map = ctx.window.xpsLanguages;
  const app = read('site.js');
  const allowedPreexisting = new Set([' | STAYROMAX XPS', 'ar_SA']);
  const pattern = /\bt\(\s*'((?:[^'\\]|\\.)*)'/g;
  const missing = [];
  let match;
  while ((match = pattern.exec(app))) {
    const raw = match[1];
    if (/[\u0600-\u06FF]/.test(raw)) continue;
    let key;
    try { key = vm.runInNewContext("'" + raw + "'"); } catch { continue; }
    if (!Object.prototype.hasOwnProperty.call(map, key) && !allowedPreexisting.has(key)) missing.push(key);
  }
  assert.deepEqual(missing, []);
  for (const key of [
    'Request a meeting',
    'Geofoam fill estimate (editable)',
    'Configure a Type 13 block insert',
    'Download board data summary',
    'Please review this XPS block insert request for my project.\nBlock dimensions (mm) — \nCavity dimensions (mm) — \nQuantity — ',
  ]) {
    assert.ok(Array.isArray(map[key]) && map[key].length === 2 && map[key].every(Boolean), key);
  }
});

test('roof comparison, application routes, Geofoam prefill and draft-only forms work together', () => {
  const app = boot('applications.html', 'http://localhost/applications.html#/applications');
  const appDoc = app.document;
  assert.equal(appDoc.querySelectorAll('.application-tabs [data-application]').length, 9);
  assert.equal(appDoc.querySelector('.application-sheet').dataset.applicationSheet, 'roof');
  assert.equal(appDoc.querySelectorAll('.roof-system-card').length, 2);
  assert.match(appDoc.querySelector('.application-sheet').textContent, /illustrative/i);
  appDoc.querySelector('[data-application="coldroom"]').click();
  assert.equal(appDoc.querySelector('.application-sheet').dataset.applicationSheet, 'coldroom');
  assert.ok(appDoc.querySelector('.application-sheet .application-figure'));
  assert.equal(appDoc.querySelectorAll('#application-copy .assembly-list li').length, 4);
  assert.match(appDoc.querySelector('[data-discuss]').getAttribute('href'), /application=coldroom/);
  appDoc.querySelector('[data-application="roof"]').click();
  appDoc.querySelector('[data-roof-system="conventional"]').click();
  assert.equal(appDoc.querySelector('.roof-system-card.is-active').dataset.systemCard, 'conventional');
  assert.equal(appDoc.querySelector('[data-roof-system="conventional"]').getAttribute('aria-pressed'), 'true');
  assert.match(appDoc.querySelector('[data-discuss]').getAttribute('href'), /system=conventional/);
  assert.match(app.location.href, /application=roof/);
  assert.match(app.location.href, /system=conventional/);

  const direct = boot('applications.html', 'http://localhost/applications.html?application=roof&system=conventional');
  assert.equal(direct.document.querySelector('.roof-system-card.is-active').dataset.systemCard, 'conventional');
  assert.match(direct.document.querySelector('[data-discuss]').getAttribute('href'), /system=conventional/);

  const quote = boot('quote.html', 'http://localhost/quote.html?product=geofoam&length=6&width=12&depth=0.8&allowance=10&grade=G2');
  const qDoc = quote.document;
  assert.equal(qDoc.getElementById('request-product').value, 'geofoam');
  assert.equal(qDoc.getElementById('geo-quote-fields').hidden, false);
  assert.equal(qDoc.getElementById('geo-length').value, '6');
  assert.equal(qDoc.getElementById('geo-width').value, '12');
  assert.equal(qDoc.getElementById('geo-depth').value, '0.8');
  assert.equal(qDoc.getElementById('geo-allowance').value, '10');
  assert.equal(qDoc.getElementById('geo-grade').value, 'G2');
  assert.match(qDoc.getElementById('geo-quote-fields').textContent, /2500 × 700 × 400|2500 x 700 x 400/);
  assert.match(qDoc.getElementById('request-message').value, /57\.6/);

  const insert = boot('block-insert.html', 'http://localhost/block-insert.html');
  const iDoc = insert.document;
  const iForm = iDoc.getElementById('insert-config');
  iForm.querySelector('input[name="profile"][value="08"]').checked = true;
  iForm.querySelector('input[name="profile"][value="08"]').dispatchEvent(new insert.Event('change', {bubbles: true}));
  iForm.elements.density.value = '32–35';
  iForm.elements.density.dispatchEvent(new insert.Event('change', {bubbles: true}));
  for (const [name, value] of [['qty', '500'], ['sketch', 'A-102 rev B']]) {
    iForm.elements[name].value = value;
    iForm.elements[name].dispatchEvent(new insert.Event('input', {bubbles: true}));
  }
  assert.match(iDoc.getElementById('insert-draft-preview').textContent, /08/);
  assert.match(iDoc.getElementById('insert-draft-preview').textContent, /A-102 rev B/);
  const storedInsert = JSON.parse(insert.localStorage.getItem('stayromax:insert-draft'));
  assert.equal(storedInsert.profile, '08');
  assert.equal(storedInsert.qty, '500');

  const contact = boot('contact.html', 'http://localhost/contact.html#/contact');
  const cDoc = contact.document;
  const opened = [];
  contact.open = url => { opened.push(url); return null; };
  const mForm = cDoc.getElementById('meeting-form');
  const setMeeting = (name, value) => {
    const el = mForm.elements[name];
    el.value = value;
    el.dispatchEvent(new contact.Event('input', {bubbles: true}));
    el.dispatchEvent(new contact.Event('change', {bubbles: true}));
  };
  setMeeting('meetingType', 'video');
  setMeeting('meetingDate', '2027-01-12');
  setMeeting('meetingTime', '09:00–11:00');
  setMeeting('name', 'Browser Test');
  setMeeting('email', 'test@example.com');
  setMeeting('phone', '0508886726');
  setMeeting('purpose', 'Review project drawings');
  mForm.dispatchEvent(new contact.Event('submit', {bubbles: true, cancelable: true}));
  assert.deepEqual(opened, []);
  assert.match(mForm.elements['meeting-output'].value, /not sent/i);
  assert.match(mForm.elements['meeting-output'].value, /UTC\+3/);
});

test('board and insert datasheets are real HTML summaries with pending issued-PDF requests', () => {
  const doc = new JSDOM(read('resources.html')).window.document;
  const boardSheet = doc.getElementById('board-datasheet');
  assert.match(boardSheet.textContent, /ASTM D1621|Compressive resistance/);
  assert.match(boardSheet.textContent, /R-value|0\.030/);
  assert.match(boardSheet.textContent, /not.*allowable|long-term/i);
  assert.ok(doc.getElementById('insert-datasheet'));
  const pending = [...doc.querySelectorAll('a[href*="document=tds"]')];
  assert.ok(pending.length >= 2);
  assert.ok(pending.every(link => /contact\.html#\/contact\?document=tds/.test(link.getAttribute('href') || '')));
});


test('localized library preserves both printable summaries and anchored links', () => {
  for (const prefix of locales) {
    const file = prefix+'resources.html';
    const w = boot(file,'https://example.org/'+file+'#board-datasheet');
    const d = w.document;
    w.eval(read('assets/xps-content.js'));
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
    assert.equal(d.querySelectorAll('main h1').length,1);
    assert.equal(d.querySelectorAll('#board-datasheet,#insert-datasheet').length,2);
    assert.equal(d.querySelectorAll('[data-print-datasheet]').length,2);
    assert.ok(d.querySelectorAll('[data-xps-preview]').length >= 4);
    const search=d.querySelector('#xps-resource-search');
    search.value='zzzzzzz';
    search.dispatchEvent(new w.Event('input',{bubbles:true}));
    assert.equal(d.querySelectorAll('[data-xps-preview]').length,0);
    assert.ok(d.getElementById('board-datasheet'));
    w.close();
  }
});

test('standalone applications and meeting pages preserve the selected language and request context', () => {
  for (const prefix of locales) {
    const index = new JSDOM(read(prefix+'applications.html')).window.document;
    const links = [...index.querySelectorAll('.guide-directory a')];
    assert.equal(links.length,8);
    for (const a of links) {
      const path = a.getAttribute('href');
      assert.ok(path.startsWith('/'+prefix+'application-'));
      const doc = new JSDOM(read(path.slice(1)+'.html')).window.document;
      const key = doc.body.dataset.guide;
      assert.equal(doc.querySelector('[data-application-sheet]').dataset.applicationSheet,key);
      const quote = new URL(doc.querySelector('[data-discuss]').getAttribute('href'),'https://example.org/');
      assert.equal(quote.searchParams.get('application'), key);
      assert.equal(quote.pathname, '/'+prefix+'quote');
      assert.ok(doc.querySelector('main .layer-notes'));
      assert.equal(doc.querySelectorAll('main h1').length,1);
    }
    const meeting = new JSDOM(read(prefix+'meeting.html')).window.document;
    assert.equal(meeting.querySelectorAll('main form').length,1);
    assert.ok(meeting.querySelector('#meeting-form [name=meetingTime]'));
  }
});

test('shared schedules display board lines without importing them or leaking request data', () => {
  for (const prefix of locales) {
    const file=prefix+'cart.html';
    const w=boot(file,'https://example.org/'+file+'?boards=1700000a3111002&name=PrivateName');
    const d=w.document;
    assert.equal(d.querySelectorAll('.board-schedule tbody tr').length,2);
    assert.equal(d.querySelectorAll('.board-schedule a[href$=".pdf"]').length,2);
    assert.ok(d.querySelector('[data-print-schedule]'));
    assert.ok(d.querySelector('[data-import-boards]'));
    assert.ok(!d.querySelector('main').textContent.includes('PrivateName'));
    let copied;
    w.prompt=(_,link)=>{copied=link;};
    d.querySelector('[data-share-boards]').click();
    assert.equal(new URL(copied).search,'?boards=1700000a3111002');
    w.close();
  }
});

test('technical packages match each product and exclude proposed Geofoam grades', () => {
  for (const prefix of locales) {
    const file = prefix+'resources.html';
    const w = boot(file,'https://example.org/'+file+'#submittal');
    w.eval(read('product-data.js'));
    w.eval(read('assets/xps-content.js'));
    const d=w.document;
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
    d.dispatchEvent(new w.Event('stayromax:route'));
    assert.equal(d.querySelectorAll('#submittal').length,1);
    const form=d.getElementById('submittal');
    const [family,area,grade,size]=form.querySelectorAll('select');
    assert.equal(size.value,'100');
    assert.equal(area.options.length,6);
    const files=()=>Array.from(form.querySelectorAll('input:checked'),box=>box.value);
    assert.deepEqual(files(),['xps-technical-data','xps-msds']);
    for (const box of form.querySelectorAll('input')) {
      assert.ok(fs.existsSync('public/assets/docs/'+box.value+'.pdf'));
      assert.ok(fs.existsSync('public/assets/docs/previews/'+box.value+'.jpg'));
    }
    family.selectedIndex=1;
    family.dispatchEvent(new w.Event('change'));
    assert.equal(grade.value,'Type 13');
    assert.deepEqual(files(),['xps-block-insert-technical-data','xps-msds']);
    family.selectedIndex=2;
    family.dispatchEvent(new w.Event('change'));
    assert.deepEqual(files(),['xps-msds']);
    assert.deepEqual(Array.from(grade.options,o=>o.value),['G1','G2','G4']);
    assert.ok(size.parentElement.hidden);
    w.close();
  }
});
