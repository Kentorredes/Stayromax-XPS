const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const {board,insert,fillEstimate} = require('../public/product-data');
const read = file => fs.readFileSync('public/' + file,'utf8');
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
