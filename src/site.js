import { t } from './i18n.js';

const pageFiles = {"home":"index","products":"products","product":"product","applications":"applications","manufacturing":"manufacturing","quality":"quality","resources":"resources","projects":"projects","about":"about","careers":"careers","contact":"contact","cart":"cart","quote":"quote"};

const assets={logo:'Logos/stayromax-vector- SVG.svg',spf:'Logos/Al_Sharq_Polystyrene_Factory - SVG.svg',product:'Products/01 - Construction Insulation/XPS Insulation Panel/XPS Insulation Panel.jpg',factory:'Factory Images/Alsharq Factory - AZZ_6891 - JPG 96dpi new.jpg',lab:'Factory Images/Laboratory - PNG 1 - 96dpi.png',register:'Projects/Completed Projects List.pdf'};

const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{/* ignore */}};

let lang=read('stayromax-language','en');if(!['en','ar'].includes(lang))lang='en';
const defaults={thickness:50,finish:'smooth',edge:'shiplap',grade:'recommend',quantity:10};
let config={...defaults,...read('stayromax-config',{})};

const thicknesses=[25,30,40,50,60,70,75,100,150,200];

const clean=c=>({thickness:thicknesses.includes(Number(c.thickness))?Number(c.thickness):50,finish:['smooth','rough'].includes(c.finish)?c.finish:'smooth',edge:['shiplap','square'].includes(c.edge)?c.edge:'shiplap',grade:['recommend','IV','VI','VII','V'].includes(c.grade)?c.grade:'recommend',quantity:Math.min(9999,Math.max(1,Math.round(Number(c.quantity)||1)))});

config=clean(config);let cart=read('stayromax-cart',[]);if(!Array.isArray(cart))cart=[];cart=cart.slice(0,100).filter(x=>x&&typeof x==='object').map(clean);

let route='home',application='roof',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,inspect=false,toastTimer;

const icon=(name='arrow')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',cart:'<path d="M3 4h2l2 12h12l2-9H6M9 20h.01M18 20h.01"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/>',layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 18l9 5 9-5"/>'})[name]}</svg>`;

const n=k=>t(`navigation.${k}`);

const link=(r,label=n(r),cls='')=>`<a href="${pageFiles[r]}.html" class="${cls}">${label}</a>`;
const btn=(r,label,primary=true)=>link(r,`${label}${icon()}`,`btn ${primary?'btn-primary':'btn-light'}`);

const nominalNote=()=>t('products.nominalNote');

const specRows=()=>[[t('products.specLabels.boardSize'),'600 × 1250 '+t('common.mm')],[t('products.specLabels.selectedThickness'),`${config.thickness} ${t('common.mm')}`],[t('products.specLabels.nominalBoardArea'),'0.75 '+t('common.m2')],[t('products.specLabels.edgeProfile'),config.edge==='shiplap'?t('products.shiplap'):t('products.specValues.edgeProfileSquare')],[t('products.specLabels.surfaceFinish'),config.finish==='smooth'?t('products.smooth'):t('products.rough')],[t('products.specLabels.gradePerformance'),t('products.specValues.gradePerformance')],[t('products.specLabels.standardsReports'),t('products.specValues.standardsReports')]];

const table=()=>`<table class="spec-table"><tbody>${specRows().map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;

const option=(v,label,current)=>`<option value="${v}" ${v===current?'selected':''}>${label}</option>`;

function controls(compact=false){
  return `<div class="config-fields"><div><label class="field-label" for="grade">${t('products.productGrade')}</label><select id="grade" data-config="grade">${option('recommend',t('products.helpChooseGrade'),config.grade)}${['IV','VI','VII','V'].map(g=>option(g,t(`products.type${g}`),config.grade)).join('')}</select></div><div class="select-row"><div><label class="field-label" for="thickness">${t('products.thickness')}</label><select id="thickness" data-config="thickness">${thicknesses.map(v=>option(v,`${v} ${t('common.mm')}`,config.thickness)).join('')}</select></div><div><label class="field-label" for="quantity">${t('products.numberOfBoards')}</label><input id="quantity" data-config="quantity" type="number" inputmode="numeric" min="1" max="9999" step="1" value="${config.quantity}"></div></div><div><span class="field-label">${t('products.surfaceFinish')}</span><div class="segmented">${['smooth','rough'].map(v=>`<button data-finish="${v}" aria-pressed="${config.finish===v}">${v==='smooth'?t('products.smooth'):t('products.rough')}</button>`).join('')}</div></div>${compact?'':`<div><span class="field-label">${t('products.edgeProfile')}</span><div class="segmented">${['shiplap','square'].map(v=>`<button data-edge="${v}" aria-pressed="${config.edge===v}">${v==='shiplap'?t('products.shiplap'):t('products.squareConfirm')}</button>`).join('')}</div></div>`}</div><div class="dimension-line"><span>600 × 1250 ${t('common.mm')}</span><span data-coverage>${(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('common.m2')} ${t('common.nominal')}</span></div><div class="actions"><button class="btn btn-primary" data-add>${t('products.addToQuote')}${icon()}</button><button class="btn btn-light" data-inspect>${inspect?t('products.exit360'):t('products.inspect360')}</button></div><p class="inspection-note">${t('products.inspectionNote')}</p><details class="technical-details"><summary>${t('products.technicalDetails')}</summary>${table()}<p class="note">${nominalNote()}</p></details>`}

function header(){
  return `<div class="header-inner"><a class="brand" href="index.html" aria-label="${t('navigation.home')}"><img src="${assets.logo}" alt="STAYROMAX" width="151" height="43"><span>XPS<br>${t('hero.materialSpec.materialLabel')}</span></a><nav class="nav" aria-label="${t('navigation.mainNavigation')}">${link('products')}${link('applications')}<details class="nav-details"><summary>${t('navigation.company')}</summary><div class="nav-pop">${['about','manufacturing','quality','projects','careers','contact'].map(k=>link(k)).join('')}</div></details>${link('resources')}${link('quote',t('navigation.quote'),'nav-quote')}</nav><div class="header-tools"><button class="language" data-language aria-label="${lang==='en'?t('navigation.switchToArabic'):t('navigation.switchToEnglish')}">${lang==='en'?'عربي':'EN'}</button><button class="basket-button" data-open-cart aria-label="${t('navigation.openQuotationBasket')}">${icon('cart')}<span class="count" data-count>${cart.reduce((s,c)=>s+c.quantity,0)}</span></button><button class="menu-button" data-menu aria-label="${t('navigation.openNavigationMenu')}" aria-expanded="false">${icon('menu')}</button></div></div><nav class="mobile-panel" aria-label="${t('navigation.mobileNavigation')}">${Object.keys(pageFiles).filter(k=>!['product','cart','home'].includes(k)).map(k=>link(k)).join('')}</nav>`}

function footer(){
  return `<div class="wrap"><div class="footer-grid"><div class="footer-brand"><img src="${assets.logo}" alt="STAYROMAX" width="170" height="48"><p>${t('footer.brandDescription')}</p></div><div class="footer-nav"><h3>${t('footer.explore')}</h3>${['products','applications','resources','quote'].map(k=>link(k)).join('')}</div><div class="footer-nav"><h3>${t('footer.factory')}</h3>${['about','manufacturing','quality','projects','careers','contact'].map(k=>link(k)).join('')}</div></div><div class="endorsement"><img src="${assets.spf}" alt="${t('footer.factory')}" width="145" height="70"><p>${t('footer.endorsement')}</p></div><div class="footer-bottom"><span>${t('footer.copyright')}</span><span>${t('footer.prototypeNote')}</span><a href="resources.html">${t('footer.technicalInformation')}</a></div></div>`}

const feature=(h,p)=>`<li>${icon('check')}<div><h3>${h}</h3><p>${p}</p></div></li>`;

function applicationContent(){
  const d={
    roof:{title:t('applications.title'),p:t('applications.description'),layers:t('applications.assemblies.roof')},
    wall:{title:t('applications.wallTitle'),p:t('applications.wallDescription'),layers:t('applications.assemblies.wall')},
    floor:{title:t('applications.floorTitle'),p:t('applications.floorDescription'),layers:t('applications.assemblies.floor')}
  };
  const a=d[application];
  const layersHtml = Array.isArray(a.layers) ? a.layers.map(x=>`<li>${x}</li>`).join('') : a.layers;
  return `<h2>${a.title}</h2><p>${a.p}</p><div class="application-tabs" aria-label="${t('applications.tabs.assembly')}">${['roof','wall','floor'].map(v=>`<button data-application="${v}" aria-pressed="${v===application}">${t(`applications.tabs.${v}`)}</button>`).join('')}</div><ol class="assembly-list" data-assembly="${application}">${layersHtml}</ol><p class="note">${t('applications.note')}</p>`}

function home(){
  return `<section class="story-chapter hero" data-scene="hero"><div class="wrap"><div class="copy"><div class="hero-meta">${t('hero.meta')}</div><h1>${t('hero.title')}</h1><p>${t('hero.description')}</p><div class="actions">${btn('products',t('hero.exploreProducts'))}${btn('quote',t('hero.requestAQuote'),false)}</div></div></div><div class="hero-bottom wrap"><div class="material-spec"><div><strong>600 × 1250</strong>${t('hero.materialSpec.dimensionsLabel')}</div><div><strong>25–200</strong>${t('hero.materialSpec.thicknessRangeLabel')}</div><div><strong>XPS</strong>${t('hero.materialSpec.materialLabel')}</div></div><span class="scroll-hint">${t('hero.scrollHint')}</span></div></section>
<section class="story-chapter chapter-right" data-scene="engineering"><div class="wrap"><div class="copy"><h2>${t('engineering.title')}</h2><p>${t('engineering.description')}</p><ul class="feature-list">${feature(t('engineering.features.thermalInsulation.title'),t('engineering.features.thermalInsulation.description'))}${feature(t('engineering.features.moistureResistance.title'),t('engineering.features.moistureResistance.description'))}${feature(t('engineering.features.compressivePerformance.title'),t('engineering.features.compressivePerformance.description'))}</ul></div></div><span class="annotation">${t('engineering.annotation')}</span></section>
<section class="story-chapter chapter-left" data-scene="cells"><div class="wrap"><div class="copy"><h2>${t('cells.title')}</h2><p>${t('cells.description')}</p><p class="note">${t('cells.note')}</p>${link('resources',t('cells.link'),'text-link')}</div></div></section>
<section class="story-chapter chapter-right" data-scene="edges"><div class="wrap"><div class="copy"><h2>${t('edges.title')}</h2><p>${t('edges.description')}</p><div class="selector-panel"><span class="field-label">${t('edges.exploreSurface')}</span><div class="segmented">${['smooth','rough'].map(v=>`<button data-finish="${v}" aria-pressed="${config.finish===v}">${v==='smooth'?t('edges.smoothFinish'):t('edges.roughFinish')}</button>`).join('')}</div><button class="text-link" data-macro>${t('edges.inspectEdgeDetail')}${icon()}</button></div><p class="note">${t('edges.note')}</p></div></div></section>
<section class="story-chapter chapter-left" data-scene="applications"><div class="wrap"><div class="copy" id="application-copy">${applicationContent()}</div></div></section>
<section class="story-chapter chapter-right" data-scene="products"><div class="wrap"><div class="copy"><h2>${t('products.title')}</h2><p>${t('products.description')}</p><div class="selector-panel">${controls(true)}</div></div></div></section>
<section class="solid-section factory-section story-chapter" data-scene="manufacturing"><div class="wrap editorial-grid"><div><div class="photo-frame"><img src="${assets.factory}" alt="${t('manufacturing.factoryAlt')}" loading="lazy" width="1000" height="750"></div><p class="photo-caption">${t('manufacturing.factoryCaption')}</p></div><div class="editorial-copy interactive"><h2>${t('manufacturing.title')}</h2><p>${t('manufacturing.description')}</p><div class="fact-row"><div><strong>1981</strong><span>${t('manufacturing.facts.establishedLabel')}</span></div><div><strong>${t('manufacturing.facts.location')}</strong><span>${t('manufacturing.facts.industrialCity')}</span></div></div>${link('manufacturing',`${t('manufacturing.insideFactory')}${icon()}`,'text-link')}</div></div></section>
<section class="solid-section story-chapter" data-scene="quality"><div class="wrap quality-grid"><div class="interactive"><h2>${t('quality.title')}</h2><p>${t('quality.description')}</p></div><div class="interactive">${resourceRows()}</div></div></section>
<section class="story-chapter final-chapter" data-scene="final"><div class="wrap"><div class="copy"><h2>${t('final.title')}</h2><p>${t('final.description')}</p><div class="actions">${btn('quote',t('final.buildQuotation'))}${btn('resources',t('final.technicalResources'),false)}</div></div></div></section>`}

function resourceRows(){
  return [['resources',t('quality.resources.technicalDatasheets'),t('quality.resources.requestCurrentSpec')],['quality',t('quality.resources.qualityTestDocs'),t('quality.resources.confirmScope')],['projects',t('quality.resources.projectReferences'),t('quality.resources.exploreRegister')]].map(([r,h,p])=>link(r,`<div><h3>${h}</h3><p>${p}</p></div>${icon()}`,'resource-row')).join('')
}

const intro=(title,desc)=>`<div class="route-top"><div class="breadcrumbs">${link('home')}<span>/</span><span>${n(route)}</span></div><h1>${title}</h1>${desc?`<p class="route-intro">${desc}</p>`:''}</div>`;

function productPage(){
  return intro(t('productPage.title'),t('productPage.description'))+`<div class="page-split"><div class="product-visual" aria-label="${t('productPage.productVisualLabel')}"><p class="note">${t('productPage.note')}</p></div><div class="product-detail"><h2>STAYROMAX XPS</h2><p>${t('productPage.productDescription')}</p>${controls()}</div></div>`}

function productsPage(){
  return intro(t('productsPage.title'),t('productsPage.description'))+`<div class="filter-row"><div><label class="field-label" for="product-search">${t('productsPage.searchProducts')}</label><input id="product-search" type="search" placeholder="${t('productsPage.searchPlaceholder')}"></div><div><label class="field-label" for="product-filter">${t('productsPage.filterByFinish')}</label><select id="product-filter"><option value="all">${t('productsPage.allFinishes')}</option><option value="smooth">${t('products.smooth')}</option><option value="rough">${t('products.rough')}</option></select></div></div><article class="product-card" id="product-result"><img src="${assets.product}" alt="${t('productsPage.productAlt')}" width="800" height="600"><div><h2>STAYROMAX XPS</h2><p>${t('productsPage.productDescription')}</p><p class="small">600 × 1250 ${t('productsPage.thicknessRange')}</p>${btn('product',t('productsPage.configureBoard'))}</div></article><div class="empty-state" id="no-products" hidden>${t('productsPage.noProducts')}</div>`}

function applicationsPage(){
  return intro(t('applicationsPage.title'),t('applicationsPage.description'))+`<div class="page-split"><div id="application-copy" class="article-body">${applicationContent()}</div><div class="article-body"><h2>${t('applicationsPage.startWithApplication')}</h2><p>${t('applicationsPage.disclaimer')}</p><p class="note">${t('applicationsPage.doNotBuild')}</p>${btn('quote',t('applicationsPage.discussApplication'))}</div></div>`}

function manufacturingPage(){
  return intro(t('manufacturingPage.title'),t('manufacturingPage.description'))+`<div class="photo-frame"><img src="${assets.factory}" alt="${t('manufacturingPage.factoryAlt')}" width="1200" height="700"></div><div class="article-body"><h2>${t('manufacturingPage.experienceTitle')}</h2><p>${t('manufacturingPage.experienceDescription')}</p><p>${t('manufacturingPage.suitability')}</p><h2>${t('manufacturingPage.qualityTitle')}</h2><img src="${assets.lab}" alt="${t('manufacturingPage.labAlt')}" loading="lazy"><p class="small">${t('manufacturingPage.labCaption')}</p>${btn('quality',t('manufacturingPage.qualityDocs'))}</div>`}

function qualityPage(){
  return intro(t('qualityPage.title'),t('qualityPage.description'))+`<div class="article-body"><p>${t('qualityPage.disclaimer')}</p><h2>${t('qualityPage.whatToRequest')}</h2><ul>${t('qualityPage.requestItems').map(item=>`<li>${item}</li>`).join('')}</ul><p class="note">${t('qualityPage.note')}</p><div class="actions">${btn('contact',t('qualityPage.requestDocumentation'))}${btn('resources',t('qualityPage.browseResources'),false)}</div></div>`}

function resourcesPage(){
  return intro(t('resourcesPage.title'),t('resourcesPage.description'))+`<a class="resource-row" href="${assets.register}" target="_blank" rel="noopener"><div><h3>${t('resourcesPage.completedProjectsRegister')}</h3><p>${t('resourcesPage.suppliedPdf')}</p></div>${icon()}</a><a class="resource-row" href="${assets.register}" download><div><h3>${t('resourcesPage.downloadProjectRegister')}</h3><p>PDF</p></div>${icon('download')}</a><div class="resource-row"><div><h3>${t('resourcesPage.xpsTechnicalDatasheet')}</h3><p>${t('resourcesPage.currentApprovedFile')}</p></div>${link('contact',t('resourcesPage.request'),'text-link')}</div><div class="resource-row"><div><h3>${t('resourcesPage.qualityCertificates')}</h3><p>${t('resourcesPage.confirmScopeValidity')}</p></div>${link('quality',t('resourcesPage.details'),'text-link')}</div><p class="form-note">${t('resourcesPage.formNote')}</p>`}

function projectsPage(){
  const projects = [
    {name:t('projects.projects.0.name'),scope:t('projects.projects.0.scope')},
    {name:t('projects.projects.1.name'),scope:t('projects.projects.1.scope')},
    {name:t('projects.projects.2.name'),scope:t('projects.projects.2.scope')},
    {name:t('projects.projects.3.name'),scope:t('projects.projects.3.scope')}
  ];
  return intro(t('projectsPage.title'),t('projectsPage.description'))+`<div>${projects.map(p=>`<div class="resource-row"><div><h3>${p.name}</h3><p>${p.scope}</p></div>${icon('layers')}</div>`).join('')}</div><div class="actions"><a class="btn btn-primary" href="${assets.register}" target="_blank" rel="noopener">${t('projectsPage.viewSourceRegister')}${icon()}</a></div>`}

function aboutPage(){
  return intro(t('aboutPage.title'),t('aboutPage.description'))+`<div class="article-body"><h2>${t('aboutPage.corporateStructure')}</h2><div class="resource-row"><div><h3>${t('aboutPage.holdingGroup')}</h3><p>${t('aboutPage.holdingGroupDesc')}</p></div></div><div class="resource-row"><div><h3>${t('aboutPage.spf')}</h3><p>${t('aboutPage.spfDesc')}</p></div><img src="${assets.spf}" alt="SPF" style="width:120px;margin:0"></div><div class="resource-row"><div><h3>STAYROMAX XPS</h3><p>${t('aboutPage.stayromaxDesc')}</p></div><img src="${assets.logo}" alt="STAYROMAX" style="width:130px;margin:0"></div><p>${t('aboutPage.locationDescription')}</p>${btn('manufacturing',t('aboutPage.exploreManufacturing'))}</div>`}

function careersPage(){
  return intro(t('careersPage.title'),t('careersPage.description'))+`<div class="article-body"><h2>${t('careersPage.opportunities')}</h2><p>${t('careersPage.noVacancies')}</p><p>${t('careersPage.prepareInquiry')}</p>${btn('contact',t('careersPage.prepareInquiryBtn'))}</div>`}

const configLabel=c=>`${c.thickness} ${t('common.mm')} · ${c.finish==='smooth'?t('products.smooth'):t('products.rough')} · ${c.edge==='shiplap'?t('products.shiplap'):t('products.square')} · ${c.grade==='recommend'?t('products.specValues.gradeRecommended'):'Type '+c.grade}`;

function cartContent(drawer=false){
  return cart.length?`${cart.map((c,i)=>`<div class="cart-item"><img src="${assets.product}" alt="STAYROMAX XPS" width="100" height="85"><div><h3>STAYROMAX XPS</h3><p>${configLabel(c)}</p><p>${(c.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('cart.summary.coverage')}</p></div><label><span class="sr-only">${t('cart.quantityForItem')} ${i+1}</span><input type="number" min="1" max="9999" value="${c.quantity}" data-cart-quantity="${i}" aria-label="${t('cart.quantity')} ${i+1}"></label><button class="remove-item" data-remove="${i}" aria-label="${t('cart.removeItem')} ${i+1}">×</button></div>`).join('')}<div class="cart-summary"><div><strong>${cart.reduce((s,c)=>s+c.quantity,0)} ${t('cart.summary.boards')}</strong><span>${(cart.reduce((s,c)=>s+c.quantity,0)*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('cart.summary.coverageFull')}</span></div><span class="small">${t('cart.summary.priceOnQuotation')}</span></div><p class="form-note">${t('cart.formNote')}</p><div class="actions">${btn('quote',t('cart.prepareQuotationRequest'))}${drawer?link('cart',t('cart.viewSelection'),'btn btn-light'):btn('products',t('cart.continueExploring'),false)}</div>`:`<div class="empty-state"><h3>${t('cart.emptyTitle')}</h3><p class="muted">${t('cart.emptyDescription')}</p><div class="actions">${btn('product',t('cart.configureBoard'))}</div></div>`}

function formPage(quote=false){
  return intro(quote?t('quote.title'):t('contact.title'),quote?t('quote.subtitle'):t('contact.subtitle'))+`<div class="page-split"><div><form id="request-form" data-kind="${quote?'quote':'contact'}"><div class="form-grid"><div><label class="field-label" for="request-name">${t('contact.name')} *</label><input id="request-name" name="name" required maxlength="120" autocomplete="name"></div><div><label class="field-label" for="request-email">${t('contact.email')} *</label><input id="request-email" type="email" name="email" required maxlength="180" autocomplete="email" dir="ltr"></div><div><label class="field-label" for="request-company">${t('contact.company')}</label><input id="request-company" name="company" maxlength="180" autocomplete="organization"></div><div><label class="field-label" for="request-phone">${t('contact.phone')}</label><input id="request-phone" name="phone" type="tel" maxlength="40" autocomplete="tel" dir="ltr"></div><div class="wide"><label class="field-label" for="request-message">${t('contact.message')} *</label><textarea id="request-message" name="message" required minlength="10" maxlength="5000" placeholder="${t('contact.placeholder')}"></textarea></div></div><p class="form-note">${t('contact.formNote')}</p><button class="btn btn-primary" type="submit">${t('contact.prepareRequest')}${icon()}</button><div class="form-status" id="form-status" role="status"></div><textarea class="request-output" id="request-output" readonly aria-label="${t('contact.requestOutputLabel')}"></textarea><div id="request-actions" class="actions"></div></form></div><aside><h2 style="font-size:28px">${quote?t('quote.yourSpecification'):t('contact.howWeCanHelp')}</h2>${quote?`<div id="quote-items">${cart.length?cart.map(c=>`<div class="resource-row"><div><h3>STAYROMAX XPS × ${c.quantity}</h3><p>${configLabel(c)}</p></div></div>`).join(''):`<p class="form-note">${t('quote.noBoardsSelected')}</p>`}</div>`:`<ul class="feature-list">${feature(t('contact.productSelection'),t('contact.productSelectionDesc'))}${feature(t('contact.technicalDocuments'),t('contact.technicalDocumentsDesc'))}${feature(t('contact.projectQuotations'),t('contact.projectQuotationsDesc'))}</ul>`}<p class="note" style="margin-top:25px">${t('contact.verifiedContactNote')}</p></aside></div>`}

function render(){
  if(!document.getElementById('site-header')||!document.getElementById('main')||!document.getElementById('site-footer'))return;
  route=location.hash.replace(/^#\//,'').split('?')[0]||document.body.dataset.page||'home';
  if(!pageFiles[route])route='home';
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.body.dir=document.documentElement.dir;
  document.body.dataset.route=route;
  document.title=`${n(route)} — STAYROMAX XPS`;
  document.querySelector('meta[name=description]').content=t('common.metaDescription');
  document.getElementById('site-header').innerHTML=header();
  const pages={products:productsPage,product:productPage,applications:applicationsPage,manufacturing:manufacturingPage,quality:qualityPage,resources:resourcesPage,projects:projectsPage,about:aboutPage,careers:careersPage,contact:()=>formPage(false),quote:()=>formPage(true),cart:()=>intro(n('cart'),t('cart.yourSavedConfigs'))+cartContent()};
  document.getElementById('main').innerHTML=route==='home'?home():`<section class="route-page"><div class="wrap">${pages[route]()}</div></section>`;
  document.getElementById('site-footer').innerHTML=footer();
  document.getElementById('motion-control').textContent=paused?t('motion.resume'):t('motion.pause');
  document.getElementById('skip-link').textContent=t('navigation.skipToContent');
  document.querySelector('.fallback-product').alt=t('common.fallbackAlt');
  dispatch('config',config);
  dispatch('route',route);
}

function dispatch(name,detail){
  document.dispatchEvent(new CustomEvent('stayromax:'+name,{detail}))
}

function sync(){
  config=clean(config);
  save('stayromax-config',config);
  dispatch('config',config);
  document.querySelectorAll('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.finish===config.finish));
  document.querySelectorAll('[data-edge]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.edge===config.edge));
  document.querySelectorAll('[data-coverage]').forEach(e=>e.textContent=(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})+' '+t('common.m2')+' '+t('common.nominal'));
  document.querySelectorAll('.spec-table').forEach(e=>e.outerHTML=table());
}

function notify(message){
  clearTimeout(toastTimer);
  document.getElementById('toast').textContent=message;
  toastTimer=setTimeout(()=>document.getElementById('toast').textContent='',3500)
}

function persistCart(){
  save('stayromax-cart',cart);
  document.querySelectorAll('[data-count]').forEach(e=>e.textContent=cart.reduce((s,c)=>s+c.quantity,0));
  if(document.getElementById('cart-dialog').open)showCart(false);
  if(route==='cart')render();
}

function showCart(open=true){
  const dialog=document.getElementById('cart-dialog');
  dialog.innerHTML=`<div class="drawer-inner"><div class="drawer-top"><h2>${n('cart')}</h2><button class="drawer-close" data-close-cart aria-label="${t('cart.closeSelection')}">×</button></div>${cartContent(true)}</div>`;
  if(open&&!dialog.open)dialog.showModal()
}

function setInspect(value){
  inspect=value;
  document.body.dataset.inspect=String(inspect);
  dispatch('mode',inspect?'inspect':'story');
  document.querySelectorAll('[data-inspect]').forEach(b=>b.textContent=inspect?t('products.exit360'):t('products.inspect360'));
  if(inspect)notify(t('products.inspectNotify'))
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(!b)return;
  if(b.matches('[data-language]')){
    const y=scrollY;
    lang=lang==='en'?'ar':'en';
    save('stayromax-language',lang);
    render();
    if(document.getElementById('cart-dialog').open)showCart(false);
    scrollTo({top:y,behavior:'instant'})
  }
  if(b.matches('[data-menu]')){
    const panel=document.querySelector('.mobile-panel');
    const open=panel.classList.toggle('open');
    b.setAttribute('aria-expanded',open)
  }
  if(b.matches('[data-finish]')){
    config.finish=b.dataset.finish;
    sync()
  }
  if(b.matches('[data-edge]')){
    config.edge=b.dataset.edge;
    sync()
  }
  if(b.matches('[data-application]')){
    application=b.dataset.application;
    document.getElementById('application-copy').innerHTML=applicationContent();
    dispatch('application',application)
  }
  if(b.matches('[data-add]')){
    const q=document.querySelector('[data-config=quantity]');
    if(q&&!q.reportValidity())return;
    sync();
    const match=cart.find(c=>['thickness','finish','edge','grade'].every(k=>c[k]===config[k]));
    if(match)match.quantity=Math.min(9999,match.quantity+config.quantity);
    else cart.push({...config});
    persistCart();
    showCart()
  }
  if(b.matches('[data-open-cart]'))showCart();
  if(b.matches('[data-close-cart]'))document.getElementById('cart-dialog').close();
  if(b.matches('[data-remove]')){
    cart.splice(Number(b.dataset.remove),1);
    persistCart()
  }
  if(b.matches('[data-inspect]'))setInspect(!inspect);
  if(b.matches('[data-macro]')){
    setInspect(!inspect);
    dispatch('macro',inspect)
  }
  if(b.id==='motion-control'){
    paused=!paused;
    dispatch('pause',paused);
    b.textContent=paused?t('motion.resume'):t('motion.pause');
    if(window.stayromaxLenis){
      paused?window.stayromaxLenis.stop():window.stayromaxLenis.start();
      if(paused){
        window.stayromaxLenis.destroy();
        window.stayromaxLenis=null;
      }
    }
  }
  if(b.matches('a[href^="#/"]')){
    document.getElementById('cart-dialog').close();
    setInspect(false);
    if(location.hash===b.getAttribute('href'))scrollTo({top:0,behavior:'smooth'});
  }
});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    setInspect(false);
    document.querySelector('.mobile-panel')?.classList.remove('open');
    document.querySelector('[data-menu]')?.setAttribute('aria-expanded','false')
  }
});

document.addEventListener('change',e=>{
  if(e.target.matches('[data-config]')){
    if(!e.target.reportValidity())return;
    config[e.target.dataset.config]=e.target.value;
    sync()
  }
  if(e.target.matches('[data-cart-quantity]')){
    if(!e.target.reportValidity())return;
    cart[Number(e.target.dataset.cartQuantity)].quantity=clean({quantity:e.target.value}).quantity;
    persistCart()
  }
  if(e.target.id==='product-filter'){
    if(e.target.value!=='all'){
      config.finish=e.target.value;
      sync()
    }
  }
});

document.addEventListener('input',e=>{
  if(e.target.id==='product-search'){
    const match=/xps|stayromax|insulation|ستايروماكس|عزل/.test(e.target.value.toLowerCase())||!e.target.value.trim();
    document.getElementById('product-result').hidden=!match;
    document.getElementById('no-products').hidden=match;
  }
});

document.addEventListener('submit',e=>{
  if(e.target.id!=='request-form')return;
  e.preventDefault();
  if(!e.target.reportValidity())return;
  const d=new FormData(e.target);
  const text=[t('form.draftTitle'),`${t('contact.name')}: ${d.get('name')}`,`${t('contact.email')}: ${d.get('email')}`,`${t('contact.company')}: ${d.get('company')}`,`${t('contact.phone')}: ${d.get('phone')}`,'',...cart.map((c,i)=>`${i+1}. STAYROMAX XPS — ${configLabel(c)} — ${c.quantity} ${t('common.boards')} — ${(c.quantity*.75).toFixed(2)} ${t('common.m2')}`),'',String(d.get('message')),'',nominalNote()].join('\n');
  const output=document.getElementById('request-output');
  output.value=text;
  output.classList.add('visible');
  document.getElementById('form-status').textContent=t('form.preparedLocally');
  document.getElementById('request-actions').innerHTML=`<button type="button" class="btn btn-primary" id="download-request">${t('form.downloadRequest')}${icon('download')}</button>`;
  document.getElementById('download-request').onclick=()=>{
    const url=URL.createObjectURL(new Blob(['﻿'+text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='STAYROMAX-request.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
});

window.addEventListener('hashchange',()=>{
  setInspect(false);
  render();
  scrollTo({top:0,behavior:'instant'});
  document.getElementById('main')?.focus({preventScroll:true})
});

matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
  paused=e.matches;
  dispatch('pause',paused);
  if(e.matches&&window.stayromaxLenis){
    window.stayromaxLenis.destroy();
    window.stayromaxLenis=null
  }
  document.getElementById('motion-control').textContent=paused?t('motion.resume'):t('motion.pause')
});

render();

window.StayromaxApp={getConfig:()=>({...config}),getLanguage:()=>lang};