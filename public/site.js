const pageFiles = {"home":"index","products":"products","product":"product","solutions":"solutions","applications":"applications","manufacturing":"manufacturing","quality":"quality","resources":"resources","projects":"projects","about":"about","careers":"careers","contact":"contact","cart":"cart","quote":"quote"};
/* STAYROMAX static prototype. Local state only; no submissions or payments. */
(() => {
'use strict';
const assets={logo:'Logos/stayromax-vector- SVG.svg',spf:'Logos/Al_Sharq_Polystyrene_Factory - SVG.svg',product:'assets/images/xps-panel-1600.webp',productSet:'assets/images/xps-panel-800.webp 800w, assets/images/xps-panel-1600.webp 1600w',factory:'assets/images/factory-1600.webp',factorySet:'assets/images/factory-800.webp 800w, assets/images/factory-1600.webp 1600w',lab:'assets/images/lab-800.webp',register:'Projects/Completed Projects List.pdf'};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const urlParams = () => new URLSearchParams(location.hash.includes('?') ? location.hash.split('?').slice(1).join('?') : location.search);
const syncUrlLang = value => {
  const search = new URLSearchParams(location.search);
  const hash = location.hash;
  const hashBase = hash.split('?')[0];
  const hashQuery = new URLSearchParams(hash.includes('?') ? hash.split('?').slice(1).join('?') : '');
  let changed = false;
  if (search.has('lang')) { search.set('lang', value); changed = true; }
  if (hashQuery.has('lang')) { hashQuery.set('lang', value); changed = true; }
  if (!changed) { return; }
  const searchPart = search.toString() ? `?${search}` : '';
  const hashPart = hashBase + (hashQuery.toString() ? `?${hashQuery}` : '');
  history.replaceState(null, '', `${location.pathname}${searchPart}${hashPart}`);
};
const storedLang = read('stx-lang', null) || read('stayromax-language', null);
const paramLang = urlParams().get('lang');
let lang = ['en', 'ar'].includes(paramLang) ? paramLang : storedLang;
if (!['en', 'ar'].includes(lang)) { lang = (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en'; }
if (['en', 'ar'].includes(paramLang)) { save('stx-lang', paramLang); }
const defaults={thickness:50,finish:'smooth',edge:'shiplap',grade:'recommend',quantity:10};
const CONFIG_KEY = 'stayromax:config:xps-board';
let config={...defaults,...read(CONFIG_KEY,read('stayromax-config',{}))};
const thicknesses=[25,30,40,50,60,70,75,100,150,200];
const clean=c=>({thickness:thicknesses.includes(Number(c.thickness))?Number(c.thickness):50,finish:['smooth','rough'].includes(c.finish)?c.finish:'smooth',edge:['shiplap','square'].includes(c.edge)?c.edge:'shiplap',grade:['recommend','IV','VI','VII','V'].includes(c.grade)?c.grade:'recommend',quantity:Math.min(9999,Math.max(1,Math.round(Number(c.quantity)||1)))});
config=clean(config);
const makeId = () => (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
const variantKey = c => `${c.thickness}-${c.finish}-${c.edge}-${c.grade}`;
const cartItem = c => {
  const base = c.config || c;
  const cfg = clean({ ...base, quantity: c.quantity ?? base.quantity });
  return {
    id: typeof c.id === 'string' && c.id ? c.id : makeId(),
    productId: c.productId || 'xps-board',
    productName: c.productName || 'STAYROMAX XPS',
    variantId: variantKey(cfg),
    variantName: c.variantName || `${cfg.thickness} mm · ${cfg.finish} · ${cfg.edge} · ${cfg.grade}`,
    quantity: cfg.quantity,
    currency: 'SAR',
    addedAt: c.addedAt || new Date().toISOString(),
    config: cfg,
  };
};
const CART_KEY = 'stayromax_cart';
const storedCart = read(CART_KEY, null);
const legacyCart = read('stayromax-cart', []);
let cartState = storedCart && Array.isArray(storedCart.items)
  ? { ...storedCart }
  : { items: Array.isArray(legacyCart) ? legacyCart : [], updatedAt: new Date().toISOString(), version: 1 };
let cart = cartState.items.slice(0, 100).filter(x => x && typeof x === 'object').map(cartItem);
cartState.items = cart;
if (!storedCart && cart.length) { save(CART_KEY, cartState); }
const SALES_WHATSAPP = '966508886726';
const quoteRoles = ['contractor', 'consultant', 'developer', 'owner', 'architect', 'other'];
const quoteProducts = [
  ['xps-board', 'XPS insulation board', 'لوح عزل XPS'],
  ['hordi', 'HORDI', 'هوردي'],
  ['geofoam', 'GEOFOAM', 'جيوفوم'],
  ['eifs', 'EIFS', 'نظام EIFS'],
  ['eps-insulation', 'EPS insulation', 'عزل EPS'],
  ['eps-packaging', 'EPS packaging', 'تغليف EPS'],
  ['epp', 'EPP', 'EPP'],
  ['ice-boxes', 'Ice boxes', 'صناديق الثلج'],
  ['shapes', 'Shapes', 'أشكال مخصصة'],
  ['sheets', 'Sheets', 'ألواح مسطحة'],
  ['veg-boxes', 'Vegetable boxes', 'صناديق الخضار'],
  ['industrial', 'Industrial products', 'منتجات صناعية'],
];
const saudiCities = [['Riyadh', 'الرياض'], ['Jeddah', 'جدة'], ['Dammam', 'الدمام'], ['Khobar', 'الخبر'], ['Dhahran', 'الظهران'], ['Jubail', 'الجبيل'], ['Qatif', 'القطيف'], ['Al Ahsa', 'الأحساء'], ['Makkah', 'مكة المكرمة'], ['Madinah', 'المدينة المنورة'], ['Taif', 'الطائف'], ['Tabuk', 'تبوك'], ['Abha', 'أبها'], ['Jazan', 'جازان'], ['Najran', 'نجران'], ['Hail', 'حائل'], ['Buraidah', 'بريدة'], ['Yanbu', 'ينبع']];
const quoteDraft = { role: '', name: '', company: '', phone: '', email: '', product: urlParams().get('product') || '', city: '', quantity: '', message: '' };
let route='home',application='roof',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,inspect=false,toastTimer;
const t=(en,ar)=>lang==='ar'?ar:en;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name='arrow')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',cart:'<path d="M3 4h2l2 12h12l2-9H6M9 20h.01M18 20h.01"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/>',layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 18l9 5 9-5"/>'})[name]}</svg>`;
const names={home:['Home','الرئيسية'],products:['Products','المنتجات'],product:['XPS insulation board','لوح العزل XPS'],applications:['Applications','التطبيقات'],solutions:['Solutions','الحلول'],manufacturing:['Manufacturing','التصنيع'],quality:['Quality & documentation','الجودة والوثائق'],resources:['Technical resources','الموارد الفنية'],projects:['Projects','المشاريع'],about:['About SPF','عن المصنع'],careers:['Careers','الوظائف'],contact:['Contact','تواصل معنا'],cart:['Your selection','اختياراتك'],quote:['Request a quote','طلب عرض سعر']};
const n=k=>t(...names[k]);
const link=(r,label=n(r),cls='')=>`<a href="${pageFiles[r]}.html" class="${cls}">${label}</a>`;
const btn=(r,label,primary=true)=>link(r,`${label}${icon()}`,`btn ${primary?'btn-primary':'btn-light'}`);
const nominalNote=()=>t('Nominal dimensions and options shown for specification planning. Availability and performance must be confirmed by SPF.','الأبعاد والخيارات المعروضة اسمية لأغراض التخطيط. يُرجى تأكيد التوفر والأداء مع المصنع.');
const specRows=()=>[[t('Board size','مقاس اللوح'),'600 × 1250 '+t('mm','مم')],[t('Selected thickness','السماكة المختارة'),`${config.thickness} ${t('mm','مم')}`],[t('Nominal board area','مساحة اللوح الاسمية'),'0.75 '+t('m²','م²')],[t('Edge profile','شكل الحافة'),config.edge==='shiplap'?t('Shiplap','متراكبة'):t('Square — confirmation required','مستقيمة — تتطلب التأكيد')],[t('Surface finish','تشطيب السطح'),config.finish==='smooth'?t('Smooth','أملس'):t('Rough','خشن')],[t('Grade & performance','الفئة والأداء'),t('Project-specific. Request the approved datasheet.','بحسب المشروع. اطلب ورقة البيانات المعتمدة.')],[t('Standards & reports','المعايير والتقارير'),t('Provided after technical review; not asserted in this prototype.','تُقدّم بعد المراجعة الفنية؛ لا يتضمن النموذج ادعاء اعتماد.')]];
const table=()=>`<table class="spec-table"><tbody>${specRows().map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
const option=(v,label,current)=>`<option value="${v}" ${v===current?'selected':''}>${label}</option>`;
function controls(compact=false){return `<div class="config-fields"><div><label class="field-label" for="grade">${t('Product grade','فئة المنتج')}</label><select id="grade" data-config="grade">${option('recommend',t('Help me choose the right grade','ساعدني في اختيار الفئة المناسبة'),config.grade)}${['IV','VI','VII','V'].map(g=>option(g,t(`Type ${g} — confirm specification`,`النوع ${g} — تأكيد المواصفات مطلوب`),config.grade)).join('')}</select></div><div class="select-row"><div><label class="field-label" for="thickness">${t('Thickness','السماكة')}</label><select id="thickness" data-config="thickness">${thicknesses.map(v=>option(v,`${v} ${t('mm','مم')}`,config.thickness)).join('')}</select></div><div><label class="field-label" for="quantity">${t('Number of boards','عدد الألواح')}</label><input id="quantity" data-config="quantity" type="number" inputmode="numeric" min="1" max="9999" step="1" value="${config.quantity}"></div></div><div><span class="field-label">${t('Surface finish','تشطيب السطح')}</span><div class="segmented">${['smooth','rough'].map(v=>`<button data-finish="${v}" aria-pressed="${config.finish===v}">${v==='smooth'?t('Smooth','أملس'):t('Rough','خشن')}</button>`).join('')}</div></div>${compact?'':`<div><span class="field-label">${t('Edge profile','شكل الحافة')}</span><div class="segmented">${['shiplap','square'].map(v=>`<button data-edge="${v}" aria-pressed="${config.edge===v}">${v==='shiplap'?t('Shiplap','متراكبة'):t('Square · confirm','مستقيمة · للتأكيد')}</button>`).join('')}</div></div>`}</div><div class="dimension-line"><span>600 × 1250 ${t('mm','مم')}</span><span data-coverage>${(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('m² nominal','م² اسميًا')}</span></div><div class="actions"><button class="btn btn-primary" data-add>${t('Add to quote','أضف إلى طلب السعر')}${icon()}</button><button class="btn btn-light" data-inspect>${inspect?t('Exit 360° view','إنهاء عرض 360°'):t('Inspect in 360°','فحص بزاوية 360°')}</button></div><p class="inspection-note">${t('Drag the board in 360° view. Prices and availability are confirmed by the sales team.','اسحب اللوح في عرض 360°. يُؤكد فريق المبيعات الأسعار والتوفر.')}</p><details class="technical-details"><summary>${t('Dimensions & technical details','الأبعاد والتفاصيل الفنية')}</summary>${table()}<p class="note">${nominalNote()}</p></details>`}
function header(){return `<div class="header-inner"><a class="brand" href="index.html"><img src="${assets.logo}" alt="STAYROMAX" width="151" height="43"><span>XPS<br>${t('INSULATION','عزل حراري')}</span></a><nav class="nav" aria-label="${t('Main navigation','التنقل الرئيسي')}">${link('products')}${link('solutions')}${link('applications')}<details class="nav-details"><summary>${t('Company','الشركة')}</summary><div class="nav-pop">${['about','manufacturing','quality','projects','careers','contact'].map(k=>link(k)).join('')}</div></details>${link('resources')}${link('quote',t('Request a quote','طلب عرض سعر'),'nav-quote')}</nav><div class="header-tools"><button class="language" data-language aria-label="${t('عربي','EN')} — ${t('Switch to Arabic','التبديل إلى الإنجليزية')}">${t('عربي','EN')}</button><button class="basket-button" data-open-cart aria-label="${t('Open quotation basket','افتح سلة طلب السعر')} (${cart.reduce((s,c)=>s+c.quantity,0)})">${icon('cart')}<span class="count" data-count>${cart.reduce((s,c)=>s+c.quantity,0)}</span></button><button class="menu-button" data-menu aria-label="${t('Open navigation menu','افتح قائمة التنقل')}" aria-expanded="false">${icon('menu')}</button></div></div><nav class="mobile-panel" aria-label="${t('Mobile navigation','قائمة الجوال')}">${Object.keys(names).filter(k=>!['product','cart','home'].includes(k)).map(k=>link(k)).join('')}</nav>`}
function footer(){return `<div class="wrap"><div class="footer-grid"><div class="footer-brand"><img src="${assets.logo}" alt="STAYROMAX" width="170" height="48"><p>${t('XPS insulation by Al-Sharq Polystyrene Factory Co. Ltd. Engineered in Dammam, Saudi Arabia.','عزل XPS من شركة مصنع الشرق للبوليسترين المحدودة. يُصنّع في الدمام، المملكة العربية السعودية.')}</p></div><div class="footer-nav"><h3>${t('Explore','استكشف')}</h3>${['solutions','products','applications','resources','quote'].map(k=>link(k)).join('')}</div><div class="footer-nav"><h3>${t('Al-Sharq Polystyrene Factory','مصنع الشرق للبوليسترين')}</h3>${['about','manufacturing','quality','projects','careers','contact'].map(k=>link(k)).join('')}</div></div><div class="endorsement"><img src="${assets.spf}" alt="${t('Al-Sharq Polystyrene Factory','مصنع الشرق للبوليسترين')}" width="145" height="70"><p>${t('STAYROMAX is a product brand of Al-Sharq Polystyrene Factory Co. Ltd., a member of Yousef M. Al-Dossary & Sons Holding Group Co.','ستايروماكس علامة تجارية لمنتجات شركة مصنع الشرق للبوليسترين المحدودة، إحدى شركات مجموعة يوسف محمد الدوسري وأولاده القابضة.')}</p></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ${t('Al-Sharq Polystyrene Factory Co. Ltd.','شركة مصنع الشرق للبوليسترين المحدودة')}</span><span>${t('Interactive website prototype · Quotations prepared locally','نموذج موقع تفاعلي · تُجهّز طلبات الأسعار محليًا')}</span><a href="resources.html">${t('Technical information','المعلومات الفنية')}</a></div></div>`}
const feature=(h,p)=>`<li>${icon('check')}<div><h3>${h}</h3><p>${p}</p></div></li>`;
function applicationContent(){const d={roof:{title:t('The envelope, layer by layer.','الغلاف، طبقةً بعد طبقة.'),p:t('Explore the position of XPS above the waterproofing layer in an illustrative inverted-roof assembly.','استكشف موضع ألواح XPS فوق طبقة العزل المائي ضمن تركيب توضيحي لسقف مقلوب.'),layers:[t('Protective finish / ballast','طبقة الحماية / الحصى'),t('Separation layer','طبقة الفصل'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Waterproofing membrane','غشاء العزل المائي'),t('Structural roof slab','البلاطة الإنشائية')]},wall:{title:t('Performance within the wall.','الأداء داخل الجدار.'),p:t('See the insulation within a representative cavity-wall build-up. Final detailing depends on the wall system and project requirements.','شاهد العزل ضمن تركيب تمثيلي لجدار مزدوج. تعتمد التفاصيل النهائية على نظام الجدار ومتطلبات المشروع.'),layers:[t('Outer masonry leaf','الطبقة الخارجية للمباني'),t('Drainage cavity','تجويف التصريف'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Inner structural wall','الجدار الداخلي')]},floor:{title:t('A considered layer underfoot.','طبقة مدروسة تحت قدميك.'),p:t('Explore an illustrative floor build-up. Load requirements, thickness and moisture protection must be reviewed for each project.','استكشف تركيبًا توضيحيًا للأرضية. يجب مراجعة الأحمال والسماكة والحماية من الرطوبة لكل مشروع.'),layers:[t('Floor finish','تشطيب الأرضية'),t('Screed / load distribution layer','طبقة التسوية وتوزيع الأحمال'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Moisture protection','حاجز الرطوبة'),t('Structural slab','البلاطة الإنشائية')]},foundation:{title:t('Performance below grade.','الأداء تحت مستوى الأرض.'),p:t('Explore insulation on a foundation wall. Load, moisture and waterproofing details must be reviewed for each project.','استكشف العزل على جدار أساس. يجب مراجعة الأحمال والرطوبة وتفاصيل العزل المائي لكل مشروع.'),layers:[t('Protection / drainage layer','طبقة الحماية والتصريف'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Waterproofing membrane','غشاء العزل المائي'),t('Structural foundation wall','جدار الأساس الإنشائي')]},specialized:{title:t('Engineered forms for difficult conditions.','أشكال هندسية للظروف الصعبة.'),p:t('Void formers, lift-pit fill, block inserts and custom shapes use the same XPS platform in project-specific geometries. Geometry and load requirements are reviewed per application.','تستخدم حشوات الفراغات وملء حفر المصاعد وإدخالات البلوك والأشكال المخصصة المنصة نفسها من XPS بأشكال خاصة بكل مشروع. تُراجع الأبعاد ومتطلبات الأحمال لكل تطبيق.'),layers:[t('Project-specific finish or protection','حماية أو تشطيب حسب المشروع'),t('STAYROMAX XPS engineered shape','شكل هندسي من ستايروماكس XPS'),t('Supporting structure or void','الإنشاء الداعم أو الفراغ')]}};const a=d[application];return `<h2>${a.title}</h2><p>${a.p}</p><div class="application-tabs" aria-label="${t('Application assembly','تركيب التطبيق')}">${[['roof','Inverted roof','السقف المقلوب'],['wall','Cavity wall','الجدار المزدوج'],['floor','Floor','الأرضية'],['foundation','Foundation','الأساسات'],['specialized','Specialized','متخصصة']].map(([v,en,ar])=>`<button data-application="${v}" aria-pressed="${v===application}">${t(en,ar)}</button>`).join('')}</div><ol class="assembly-list" data-assembly="${application}">${a.layers.map(x=>`<li>${x}</li>`).join('')}</ol><p class="note">${t('Illustrative assembly, not a construction detail. Consult the project designer and current technical documentation.','تركيب توضيحي وليس تفصيلًا تنفيذيًا. يُرجى الرجوع إلى مصمم المشروع والوثائق الفنية الحالية.')}</p>`}
const productGrades = [
  { id: 'IV', compressive: 173, density: '22–28', flexural: 345 },
  { id: 'VI', compressive: 276, density: '32–35', flexural: 414 },
  { id: 'VII', compressive: 414, density: '40–45', flexural: 517 },
  { id: 'V', compressive: 690, density: '≥48', flexural: 690 },
];
const loadLevels = [
  ['light', 'Light loads', 'أحمال خفيفة', 'IV'],
  ['moderate', 'Moderate loads', 'أحمال متوسطة', 'VI'],
  ['high', 'High loads', 'أحمال مرتفعة', 'VII'],
  ['veryHigh', 'Very high loads', 'أحمال مرتفعة جدًا', 'V'],
];
const specNote = () => t('Values as published in the STAYROMAX company profile. Confirm them against the current approved technical datasheet before specification. Compressive resistance is measured at 10% deformation and is not an allowable long-term design load.', 'القيم كما وردت في الملف التعريفي لستايروماكس. يجب تأكيدها مقابل ورقة البيانات الفنية المعتمدة الحالية قبل اعتماد المواصفات. تُقاس مقاومة الانضغاط عند تشوه 10% وليست حمل تصميم مسموحًا به على المدى الطويل.');
function gradeCard(g) {
  return `<article class="grade-card"><div class="grade-head"><h3>Type ${g.id}</h3><strong>${g.compressive} kPa</strong></div><p class="small">${t('Compressive resistance at 10% deformation', 'مقاومة الانضغاط عند تشوه 10%')}</p><dl class="grade-facts"><div><dt>${t('Density', 'الكثافة')}</dt><dd>${g.density} kg/m³</dd></div><div><dt>${t('Flexural strength', 'مقاومة الانحناء')}</dt><dd>${g.flexural} kPa</dd></div><div><dt>${t('Thermal resistance, 25.4 mm', 'المقاومة الحرارية، 25.4 مم')}</dt><dd>0.88 K·m²/W</dd></div></dl></article>`;
}
function gradeTable() {
  const rows = [
    [t('Compressive resistance @ 10% deformation', 'مقاومة الانضغاط عند تشوه 10%'), 'kPa', g => g.compressive],
    [t('Density', 'الكثافة'), 'kg/m³', g => g.density],
    [t('Flexural strength', 'مقاومة الانحناء'), 'kPa', g => g.flexural],
    [t('Thermal resistance, 25.4 mm', 'المقاومة الحرارية، 25.4 مم'), 'K·m²/W', () => '0.88'],
    [t('Water absorption', 'امتصاص الماء'), '% vol', () => '0.3'],
    [t('Oxygen index, min.', 'مؤشر الأكسجين، الأدنى'), '% vol', () => '≥24'],
  ];
  return `<div class="table-scroll"><table class="spec-table grade-table"><thead><tr><th scope="col">${t('Property', 'الخاصية')}</th><th scope="col">${t('Unit', 'الوحدة')}</th>${productGrades.map(g => `<th scope="col">Type ${g.id}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, unit, value]) => `<tr><th scope="row">${label}</th><td>${unit}</td>${productGrades.map(g => `<td>${value(g)}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">${t('Fire rating (ASTM E 84)', 'تصنيف الحريق (ASTM E 84)')}</th><td>${t('Class', 'الفئة')}</td><td colspan="4">Class A / Class 1</td></tr></tbody></table></div>`;
}
function gradeSelector() {
  return `<div class="selector-panel"><div class="select-row"><div><label class="field-label" for="selector-application">${t('Application', 'التطبيق')}</label><select id="selector-application">${[['roof', 'Roof', 'السقف'], ['wall', 'Wall', 'الجدار'], ['floor', 'Floor', 'الأرضية'], ['foundation', 'Foundation', 'الأساسات'], ['specialized', 'Specialized', 'متخصصة']].map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div><div><label class="field-label" for="selector-load">${t('Load condition', 'حالة الحمل')}</label><select id="selector-load">${loadLevels.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div></div><div id="selector-result" class="selector-result" aria-live="polite"></div></div>`;
}
function updateSelector() {
  const load = document.getElementById('selector-load');
  const app = document.getElementById('selector-application');
  const result = document.getElementById('selector-result');
  if (!load || !result) { return; }
  const entry = loadLevels.find(l => l[0] === load.value) || loadLevels[0];
  const g = productGrades.find(x => x.id === entry[3]);
  const appName = app ? app.options[app.selectedIndex].text : '';
  result.innerHTML = `<div class="selector-grade"><div><span class="field-label">${t('Indicative grade', 'الفئة الإرشادية')}</span><strong>Type ${g.id}</strong></div><span class="selector-value">${g.compressive} kPa</span>${appName ? `<p class="small">${escape(appName)}</p>` : ''}</div><p class="note">${t('Indicative only. Final selection depends on the assembly, load duration, support conditions and the project design.', 'إرشادي فقط. يعتمد الاختيار النهائي على التركيب ومدة الحمل وظروف الاستناد وتصميم المشروع.')}</p>`;
}
const solutionsCss = '.grade-section{margin-top:64px;padding-top:44px;border-top:1px solid var(--line)}.grade-section>h2{font-size:clamp(24px,3vw,34px)}.grade-section>p{margin-top:14px;color:var(--muted);max-width:70ch}.grade-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:28px}.grade-card{background:#fff;border:1px solid var(--line);border-radius:8px;padding:22px}.grade-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.grade-head h3{font-size:16px}.grade-head strong{font-size:22px;font-weight:600;color:#00637f}.grade-card>p{margin-top:6px;color:var(--muted)}.grade-facts{display:grid;gap:10px;margin:18px 0 0;padding-top:14px;border-top:1px solid var(--line)}.grade-facts div{display:flex;justify-content:space-between;gap:12px;font-size:13px}.grade-facts dt{color:var(--muted)}.grade-facts dd{margin:0;font-weight:600}.table-scroll{overflow-x:auto;margin-top:26px}.grade-table{min-width:640px}.grade-table th,.grade-table td{text-align:start;padding:12px 14px;font-size:13px;border-bottom:1px solid var(--line)}.grade-table thead th{font-size:12px;color:var(--muted)}.grade-table tbody th{font-weight:500}.selector-result{margin-top:22px;padding:20px;background:#e5f6fa;border-radius:8px}.selector-grade{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}.selector-grade strong{font-size:26px;display:block}.selector-value{font-size:20px;font-weight:600}.selector-result .note{margin-top:12px}@media(max-width:600px){.grade-grid{grid-template-columns:1fr}}';
function solutionsPage() {
  styleOnce('solutions-styles', solutionsCss);
  return intro(t('Performance, built into every layer.', 'أداء مدمج في كل طبقة.'), t('STAYROMAX XPS is engineered for roofs, walls, floors, foundations and specialized construction applications. Explore the assemblies, compare the four grades and prepare a specification.', 'صُممت ستايروماكس XPS للأسطح والجدران والأرضيات والأساسات والتطبيقات الإنشائية المتخصصة. استكشف التركيبات وقارن الفئات الأربع وجهّز مواصفاتك.'))
    + `<div class="page-split"><div id="application-copy" class="article-body">${applicationContent()}</div><div class="article-body"><h2>${t('Start with the application.', 'ابدأ بالتطبيق.')}</h2><p>${t('Each assembly uses the same XPS platform in a different position. The required grade follows the load and the design, not the application name alone.', 'يستخدم كل تركيب المنصة نفسها من XPS في موضع مختلف. تتبع الفئة المطلوبة الحمل والتصميم، وليس اسم التطبيق وحده.')}</p><p class="note">${t('Illustrative assemblies, not construction details. Consult the project designer and current technical documentation.', 'تركيبات توضيحية وليست تفاصيل تنفيذية. يُرجى الرجوع إلى مصمم المشروع والوثائق الفنية الحالية.')}</p>${btn('quote', t('Discuss an application', 'ناقش تطبيقًا لمشروعك'))}</div></div>`
    + `<section class="grade-section" aria-labelledby="grades-title"><h2 id="grades-title">${t('Four grades. Defined compressive performance.', 'أربع فئات. أداء انضغاط محدد.')}</h2><p>${t('Compressive resistance is measured at 10% deformation in accordance with ASTM D 1621.', 'تُقاس مقاومة الانضغاط عند تشوه 10% وفق المواصفة ASTM D 1621.')}</p><div class="grade-grid">${productGrades.map(gradeCard).join('')}</div></section>`
    + `<section class="grade-section" aria-labelledby="compare-title"><h2 id="compare-title">${t('Compare the grades.', 'قارن الفئات.')}</h2>${gradeTable()}<p class="note">${specNote()}</p></section>`
    + `<section class="grade-section" aria-labelledby="select-title"><h2 id="select-title">${t('Find an indicative grade.', 'اعثر على فئة إرشادية.')}</h2><p>${t('Choose an application and an approximate load condition.', 'اختر التطبيق وحالة الحمل التقريبية.')}</p>${gradeSelector()}</section>`
    + `<section class="grade-section" aria-labelledby="docs-title"><h2 id="docs-title">${t('Specification documents.', 'وثائق المواصفات.')}</h2>${resourceRows()}</section>`;
}
const gradeStripCss = '.grade-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:18px}.grade-chip{display:flex;flex-direction:column;gap:2px;padding:12px 14px;background:rgba(255,255,255,.7);border:1px solid var(--line);border-radius:6px;font-size:12px;color:var(--muted);text-decoration:none;transition:border-color .2s ease,transform .2s ease}.grade-chip:hover{border-color:#8fb6c4;transform:translateY(-1px)}.grade-chip strong{font-size:15px;color:var(--ink)}.hero .actions+.text-link{margin-top:22px}@media(max-width:600px){.grade-strip{grid-template-columns:repeat(2,1fr)}}';
function gradeStrip(){return `<div class="grade-strip">${productGrades.map(g=>`<a class="grade-chip" href="solutions.html#grades-title"><span>Type ${g.id}</span><strong>${g.compressive} kPa</strong></a>`).join('')}</div>`}
function home(){styleOnce('grade-strip-styles', gradeStripCss);return `<section class="story-chapter hero" data-scene="hero"><div class="wrap"><div class="copy"><div class="hero-meta">${t('Made in Dammam. Built into tomorrow.','يُصنّع في الدمام. لبناء الغد.')}</div><h1>${t('Engineered for<br>performance.<br>Built for what<br>comes next.','هندسةٌ للأداء.<br>وبناءٌ للمستقبل.')}</h1><p>${t('High-performance XPS thermal insulation manufactured in Dammam, Saudi Arabia.','عزل حراري من البوليسترين المبثوق XPS، يُصنّع في الدمام بالمملكة العربية السعودية.')}</p><div class="actions">${btn('products',t('Explore products','استكشف المنتجات'))}${btn('quote',t('Request a quote','طلب عرض سعر'),false)}</div><a class="text-link" href="solutions.html">${t('Explore building-envelope solutions','استكشف حلول غلاف المبنى')}${icon()}</a></div></div><div class="hero-bottom wrap"><div class="material-spec"><div><strong>600 × 1250</strong>${t('Nominal dimensions · mm','الأبعاد الاسمية · مم')}</div><div><strong>25–200</strong>${t('Thickness range · mm','نطاق السماكة · مم')}</div><div><strong>XPS</strong>${t('Closed-cell insulation','عزل بخلايا مغلقة')}</div></div><span class="scroll-hint">${t('Scroll to explore the material','مرّر لاستكشاف المادة')}</span></div></section>
<section class="story-chapter chapter-right" data-scene="engineering"><div class="wrap"><div class="copy"><h2>${t('Every detail.<br>A purpose.','كل تفصيل.<br>له غاية.')}</h2><p>${t('A rigid, closed-cell board designed to become part of the building envelope. Explore what the material brings to a project.','لوح صلب ذو خلايا مغلقة، صُمم ليكون جزءًا من غلاف المبنى. استكشف دور المادة في مشروعك.')}</p><ul class="feature-list">${feature(t('Thermal insulation','العزل الحراري'),t('A dedicated insulation layer for an integrated building-envelope design.','طبقة عزل مخصصة ضمن تصميم متكامل لغلاف المبنى.'))}${feature(t('Moisture resistance','مقاومة الرطوبة'),t('A closed-cell structure supports resistance to moisture uptake.','تُسهم بنية الخلايا المغلقة في مقاومة امتصاص الرطوبة.'))}${feature(t('Compressive performance','الأداء تحت الضغط'),t('Match the product grade to the loading conditions and approved design.','اختر فئة المنتج بحسب الأحمال والتصميم المعتمد.'))}</ul></div></div><span class="annotation">${t('Continuous edge overlap','تراكب متصل للحواف')}</span></section>
<section class="story-chapter chapter-left" data-scene="cells"><div class="wrap"><div class="copy"><h2>${t('The difference<br>is within.','الفرق يبدأ<br>من الداخل.')}</h2><p>${t('An extrusion process forms a rigid board with a fine, closed-cell structure. The cellular material contributes to thermal insulation and resistance to moisture uptake.','تُنتج عملية البثق لوحًا صلبًا ببنية دقيقة من الخلايا المغلقة. تُسهم هذه البنية في العزل الحراري ومقاومة امتصاص الرطوبة.')}</p><p class="note">${t('Illustrative material cutaway. Cell size and arrangement are representative, not microscopy or a measured scan.','مقطع توضيحي للمادة. أحجام الخلايا وترتيبها تمثيلية، وليست صورة مجهرية أو مسحًا مقاسًا.')}</p>${link('resources',t('Understand the specifications','تعرّف على المواصفات'),'text-link')}</div></div></section>
<section class="story-chapter chapter-right" data-scene="edges"><div class="wrap"><div class="copy"><h2>${t('Precision at<br>the meeting point.','دقةٌ عند<br>نقطة الالتقاء.')}</h2><p>${t('Shiplap edges create an overlapping joint between adjacent boards. Inspect the profile, then explore the surface finish.','تُشكّل الحواف المتراكبة وصلة متداخلة بين الألواح المتجاورة. افحص الحافة واستكشف تشطيب السطح.')}</p><div class="selector-panel"><span class="field-label">${t('Explore the surface','استكشف السطح')}</span><div class="segmented">${['smooth','rough'].map(v=>`<button data-finish="${v}" aria-pressed="${config.finish===v}">${v==='smooth'?t('Smooth finish','تشطيب أملس'):t('Rough finish','تشطيب خشن')}</button>`).join('')}</div><button class="text-link" data-macro>${t('Inspect the edge detail','افحص تفاصيل الحافة')}${icon()}</button></div><p class="note">${t('Procedural product model. Final edge and finish availability must be confirmed for the selected grade.','نموذج منتج مُنشأ هندسيًا. يجب تأكيد توفر الحافة والتشطيب للفئة المختارة.')}</p></div></div></section>
<section class="story-chapter chapter-left" data-scene="applications"><div class="wrap"><div class="copy" id="application-copy">${applicationContent()}</div></div></section>
<section class="story-chapter chapter-right" data-scene="products"><div class="wrap"><div class="copy"><h2>${t('Make it fit<br>your project.','اختر ما يناسب<br>مشروعك.')}</h2><p>${t('Explore a board specification. Build a selection for the technical team to review.','استكشف مواصفات اللوح، وجهّز اختياراتك ليراجعها الفريق الفني.')}</p><div class="selector-panel">${controls(true)}</div>${gradeStrip()}</div></div></section>
<section class="factory-section story-chapter" data-scene="manufacturing"><div class="wrap editorial-grid"><div class="editorial-copy interactive"><h2>${t('Manufacturing<br>with a long view.','تصنيعٌ برؤية<br>بعيدة المدى.')}</h2><p>${t('Established in 1981, Al-Sharq Polystyrene Factory brings decades of manufacturing experience to the built environment. STAYROMAX XPS is produced in Dammam’s Second Industrial City using European extrusion process technology. From Dammam’s Second Industrial City to customers in 105 countries.','تأسس مصنع الشرق للبوليسترين عام 1981، ويقدّم خبرة صناعية ممتدة لقطاع البناء. تُنتج ألواح ستايروماكس XPS في المدينة الصناعية الثانية بالدمام باستخدام تقنية بثق أوروبية. من المدينة الصناعية الثانية بالدمام إلى عملاء في 105 دول.')}</p><div class="fact-row"><div><strong>1981</strong><span>${t('Established','سنة التأسيس')}</span></div><div><strong>${t('Dammam','الدمام')}</strong><span>${t('Second Industrial City','المدينة الصناعية الثانية')}</span></div></div>${link('manufacturing',`${t('Inside the factory','داخل المصنع')}${icon()}`,'text-link')}</div></div></section>
<section class="solid-section story-chapter" data-scene="quality"><div class="wrap quality-grid"><div class="interactive"><h2>${t('Confidence starts<br>with the details.','الثقة تبدأ<br>من التفاصيل.')}</h2><p>${t('Make specification decisions with the right documents. Request current technical data and project-specific evidence from SPF.','اتخذ قرارات المواصفات بالاستناد إلى الوثائق المناسبة. اطلب البيانات الفنية الحالية والأدلة الخاصة بمشروعك من المصنع.')}</p></div><div class="interactive">${resourceRows()}</div></div></section>
<section class="story-chapter final-chapter" data-scene="final"><div class="wrap"><div class="copy"><h2>${t('The right grade.<br>For the right application.','الفئة المناسبة.<br>للتطبيق المناسب.')}</h2><p>${t('From the first specification to the final layer, start with a conversation about your project.','من أول مواصفة إلى آخر طبقة، ابدأ بالحوار حول احتياجات مشروعك.')}</p><div class="actions">${btn('quote',t('Build your quotation','جهّز طلب عرض السعر'))}${btn('resources',t('Technical resources','الموارد الفنية'),false)}</div></div></div></section>`}
function resourceRows(){return [['solutions',t('Building systems','أنظمة المبنى'),t('Roofs, walls, floors and specialized applications','الأسطح والجدران والأرضيات والتطبيقات المتخصصة')],['resources',t('Technical datasheets','أوراق البيانات الفنية'),t('Request the current approved specification','اطلب المواصفات المعتمدة الحالية')],['quality',t('Quality & test documentation','وثائق الجودة والاختبارات'),t('Confirm the applicable scope with SPF','تأكد من نطاق الاعتماد مع المصنع')],['projects',t('Project references','مراجع المشاريع'),t('Explore the supplied project register','استكشف سجل المشاريع المرفق')]].map(([r,h,p])=>link(r,`<div><h3>${h}</h3><p>${p}</p></div>${icon()}`,'resource-row')).join('')}
const intro=(title,desc)=>`<div class="route-top"><div class="breadcrumbs">${link('home')}<span>/</span><span>${n(route)}</span></div><h1>${title}</h1>${desc?`<p class="route-intro">${desc}</p>`:''}</div>`;
function productPage(){return intro(t('A material. Many possibilities.','مادة واحدة. إمكانات متعددة.'),t('Configure STAYROMAX XPS around your project. The 3D board updates with your selected thickness and finish.','اضبط مواصفات ستايروماكس XPS بحسب مشروعك. يتغير اللوح ثلاثي الأبعاد وفق السماكة والتشطيب المختارين.'))+`<div class="page-split"><div class="product-visual" aria-label="${t('Interactive 3D XPS board','لوح XPS تفاعلي ثلاثي الأبعاد')}"><p class="note">${t('Illustrative procedural model · nominal dimensions','نموذج هندسي توضيحي · أبعاد اسمية')}</p></div><div class="product-detail"><h2>STAYROMAX XPS</h2><p>${t('Rigid closed-cell extruded polystyrene insulation.','عزل صلب من البوليسترين المبثوق ذي الخلايا المغلقة.')}</p>${controls()}</div></div>`}
function productsPage(){styleOnce('solutions-styles',solutionsCss);return intro(t('Insulation, specified with purpose.','عزلٌ بمواصفات مدروسة.'),t('Explore STAYROMAX XPS boards. Select a finish and prepare a specification for review.','استكشف ألواح ستايروماكس XPS. اختر التشطيب وجهّز المواصفات للمراجعة.'))+`<div class="filter-row"><div><label class="field-label" for="product-search">${t('Search products','ابحث عن منتج')}</label><input id="product-search" type="search" placeholder="${t('XPS insulation','عزل XPS')}"></div><div><label class="field-label" for="product-filter">${t('Surface finish','تشطيب السطح')}</label><select id="product-filter"><option value="all">${t('All finishes','كل التشطيبات')}</option><option value="smooth">${t('Smooth','أملس')}</option><option value="rough">${t('Rough','خشن')}</option></select></div></div><article class="product-card" id="product-result"><img src="${assets.product}" srcset="${assets.productSet}" sizes="(max-width: 850px) 100vw, 60vw" alt="${t('Original STAYROMAX blue XPS insulation boards with shiplap edges','ألواح ستايروماكس XPS الزرقاء الأصلية بحواف متراكبة')}" width="800" height="600" loading="lazy" decoding="async"><div><h2>STAYROMAX XPS</h2><p>${t('A rigid closed-cell insulation board, available in project-specific grades, thicknesses and finishes.','لوح عزل صلب ذو خلايا مغلقة، بفئات وسماكات وتشطيبات تُحدد وفق المشروع.')}</p><p class="small">600 × 1250 ${t('mm nominal · 25–200 mm thickness range','مم اسميًا · نطاق سماكة 25–200 مم')}</p>${btn('product',t('Configure the board','اضبط مواصفات اللوح'))}</div></article><div class="empty-state" id="no-products" hidden>${t('No matching products. Try “XPS” or clear the search.','لا توجد منتجات مطابقة. جرّب «XPS» أو امسح البحث.')}</div><section class="grade-section" aria-labelledby="product-grades-title"><h2 id="product-grades-title">${t('Four grades. One platform.','أربع فئات. منصة واحدة.')}</h2><p>${t('The same closed-cell XPS board is produced in four compressive-performance grades. Choose the grade for the load and the application, then confirm it with the project designer.','يُنتج اللوح نفسه من XPS ذي الخلايا المغلقة بأربع فئات لأداء الانضغاط. اختر الفئة بحسب الحمل والتطبيق ثم أكّدها مع مصمم المشروع.')}</p><div class="grade-grid">${productGrades.map(gradeCard).join('')}</div><p class="note">${specNote()}</p><div class="actions">${btn('solutions',t('Compare the grades','قارن الفئات'))}${btn('quote',t('Request a specification review','اطلب مراجعة المواصفات'),false)}</div></section>`}
function applicationsPage(){return intro(t('Part of a bigger system.','جزء من نظام متكامل.'),t('Insulation works within an assembly. Explore typical applications and request a project-specific recommendation.','يعمل العزل ضمن تركيب متكامل. استكشف التطبيقات النموذجية واطلب توصية تناسب مشروعك.'))+`<div class="page-split"><div id="application-copy" class="article-body">${applicationContent()}</div><div class="article-body"><h2>${t('Start with the application.','ابدأ بالتطبيق.')}</h2><p>${t('Roof, wall and floor assemblies shown here are explanatory concepts. Foundations, below-grade conditions, block inserts and higher-load applications require a review of the selected grade and the project design.','تركيبات الأسقف والجدران والأرضيات هنا مفاهيم توضيحية. تتطلب الأساسات والأجزاء تحت الأرض وحشوات البلوك والتطبيقات ذات الأحمال المرتفعة مراجعة الفئة المختارة وتصميم المشروع.')}</p><p class="note">${t('Do not build directly from this illustration. Fire, moisture, structural and waterproofing requirements remain project-specific.','لا يُستخدم هذا الرسم للتنفيذ مباشرةً. تبقى متطلبات الحريق والرطوبة والإنشاء والعزل المائي خاصة بكل مشروع.')}</p>${btn('quote',t('Discuss an application','ناقش تطبيقًا لمشروعك'))}</div></div>`}
function manufacturingPage(){return intro(t('Made in Dammam.<br>With purpose.','يُصنّع في الدمام.<br>بغاية واضحة.'),t('Al-Sharq Polystyrene Factory Co. Ltd. · Second Industrial City, Dammam, Saudi Arabia.','شركة مصنع الشرق للبوليسترين المحدودة · المدينة الصناعية الثانية، الدمام، المملكة العربية السعودية.'))+`<div class="photo-frame"><img src="${assets.factory}" srcset="${assets.factorySet}" sizes="(max-width: 850px) 100vw, 800px" alt="${t('SPF manufacturing facility','منشأة مصنع الشرق للبوليسترين')}" width="1200" height="700" loading="lazy" decoding="async"></div><div class="article-body"><h2>${t('Experience built since 1981.','خبرة تتراكم منذ 1981.')}</h2><p>${t('SPF manufactures rigid closed-cell XPS insulation using European extrusion process technology. The process integrates recovery and reprocessing of in-house production scrap.','يُصنّع المصنع ألواح عزل XPS الصلبة ذات الخلايا المغلقة باستخدام تقنية بثق أوروبية. وتتضمن العملية استعادة مخلفات الإنتاج الداخلية وإعادة معالجتها.')}</p><p>${t('Product suitability and performance are assessed against the intended use and the current approved product documentation.','تُراجع ملاءمة المنتج وأداؤه وفق الاستخدام المقصود ووثائق المنتج المعتمدة الحالية.')}</p><h2>${t('Quality, in the process.','الجودة ضمن العملية.')}</h2><img src="${assets.lab}" alt="${t('Laboratory photograph supplied by SPF','صورة مختبر مقدمة من المصنع')}" loading="lazy" decoding="async"><p class="small">${t('Genuine company photographs supplied in the project assets.','صور حقيقية للشركة ضمن أصول المشروع المرفقة.')}</p>${btn('quality',t('Quality & documentation','الجودة والوثائق'))}</div>`}
const certificationGroups = [
  ['Management systems', 'أنظمة الإدارة', [
    ['ISO 9001:2015', 'Quality management', 'إدارة الجودة'],
    ['ISO 14001:2015', 'Environmental management', 'الإدارة البيئية'],
    ['ISO 45001:2018', 'Occupational health and safety', 'الصحة والسلامة المهنية'],
    ['ISO 50001:2018', 'Energy management', 'إدارة الطاقة'],
    ['ISO/IEC 17025:2017', 'Laboratory competence', 'كفاءة المختبرات'],
  ]],
  ['Product & testing', 'المنتج والاختبار', [
    ['EN 13164:2012+A1:2015', 'XPS product standard', 'معيار منتج XPS'],
    ['ASTM C 518', 'Thermal resistance', 'المقاومة الحرارية'],
    ['ASTM D 1621', 'Compressive resistance', 'مقاومة الانضغاط'],
    ['ASTM E 84', 'Surface burning characteristics', 'خصائص الاحتراق السطحي'],
  ]],
  ['Environmental & sustainability', 'البيئة والاستدامة', [
    ['EPD', 'Type IV, V, VI and VII', 'الأنواع IV وV وVI وVII'],
    ['HPD', 'Health Product Declaration', 'إقرار المكونات الصحية'],
    ['EN/ISO 14021:2021', 'Environmental labels', 'البيانات البيئية'],
    ['GRS 4.0', 'Global Recycled Standard', 'المعيار العالمي لإعادة التدوير'],
    ['LEED', 'Compliance documentation', 'وثائق الامتثال'],
  ]],
  ['Compliance', 'المطابقة', [
    ['UL Certificate of Compliance', 'UL 723 · does not authorize the UL Mark', 'UL 723 · لا يجيز استخدام علامة UL'],
    ['SASO', 'Saudi standards', 'المواصفات السعودية'],
    ['Saudi Made', 'Origin certification', 'شهادة المنشأ'],
  ]],
];
const certCss = '.cert-group{margin-top:34px}.cert-group h2{font-size:22px}.cert-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:16px}.cert-card{background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px 18px;font-size:14px}.cert-card span{display:block;font-size:12px;color:var(--muted);margin-top:4px}.cert-status{margin-top:26px;padding:14px 16px;background:#e5f6fa;border-radius:6px;font-size:13px;line-height:1.7;color:var(--ink)}';
const certCard = ([name, en, ar]) => `<div class="cert-card"><strong>${name}</strong><span>${t(en, ar)}</span></div>`;
function certificationSection() {
  styleOnce('cert-styles', certCss);
  return `<div class="cert-group"><h2>${t('Certification portfolio', 'محفظة الشهادات')}</h2><p class="small">${t('As reported in the STAYROMAX company profile.', 'كما وردت في الملف التعريفي لستايروماكس.')}</p>${certificationGroups.map(([en, ar, items]) => `<h3 class="cert-heading">${t(en, ar)}</h3><div class="cert-grid">${items.map(certCard).join('')}</div>`).join('')}<div class="cert-status">${t('Certificate scope, numbers and validity dates must be confirmed on the issued documents before specification. A certificate for a management system is not the same as a product certification. The UL Certificate of Compliance covers representative samples and does not authorize use of the UL Mark.', 'يجب تأكيد نطاق الشهادات وأرقامها وتواريخ صلاحيتها على الوثائق الصادرة قبل اعتماد المواصفات. شهادة نظام الإدارة لا تعادل اعتماد المنتج. تغطي شهادة المطابقة من UL عينات تمثيلية ولا تجيز استخدام علامة UL.')}</div></div>`;
}
function qualityPage(){return intro(t('Evidence for every decision.','أدلة لكل قرار.'),t('Current documents matter. Certification scope and technical test results must be checked against the exact product and application.','الوثائق الحالية مهمة. يجب التحقق من نطاق الشهادات ونتائج الاختبارات بالنسبة إلى المنتج والتطبيق المحددين.'))+`<div class="article-body"><p>${t('Certifications listed below are reported in the company profile. Logos in an asset folder are not proof of a current certificate or its scope.', 'الشهادات المدرجة أدناه واردة في الملف التعريفي للشركة. وجود شعارات في مجلد الأصول لا يثبت صلاحية شهادة أو نطاقها.')}</p>${certificationSection()}<h2>${t('What to request','ما الذي يُطلب؟')}</h2><ul><li>${t('Current product technical datasheet and grade identification.','ورقة البيانات الفنية الحالية وتحديد فئة المنتج.')}</li><li>${t('Relevant independent test reports and their test conditions.','تقارير الاختبارات المستقلة ذات الصلة وشروط الاختبار.')}</li><li>${t('Valid certificates with scope and dates, where applicable.','شهادات سارية مع نطاقها وتواريخها، عند انطباقها.')}</li><li>${t('Project-specific specification and application guidance.','مواصفات وإرشادات تطبيق خاصة بالمشروع.')}</li></ul><p class="note">${t('A test report is not equivalent to product certification. Current approved documents have not been supplied for this website.','تقرير الاختبار لا يعادل شهادة اعتماد للمنتج. لم تُرفق الوثائق المعتمدة الحالية لهذا الموقع.')}</p><div class="actions">${btn('contact',t('Request documentation','اطلب الوثائق'))}${btn('resources',t('Browse resources','استعرض الموارد'),false)}</div></div>`}
const resourceLibrary = [
  { file: 'assets/docs/stayromax-blu-brochure.pdf', size: '18.4 MB', type: 'catalogue', en: 'BLU product brochure', ar: 'الدليل التعريفي لمنتجات BLU' },
  { file: 'assets/docs/stayromax-eifs-catalogue.pdf', size: '2.3 MB', type: 'catalogue', en: 'EIFS catalogue', ar: 'كتالوج نظام EIFS' },
  { file: 'assets/docs/stayromax-eps-catalogue.pdf', size: '6.5 MB', type: 'catalogue', en: 'EPS catalogue', ar: 'كتالوج منتجات EPS' },
  { file: 'assets/docs/stayromax-geofoam-catalogue.pdf', size: '1.4 MB', type: 'catalogue', en: 'GEOFOAM catalogue', ar: 'كتالوج جيوفوم' },
  { file: 'assets/docs/stayromax-coating-tds.pdf', size: '3.0 MB', type: 'technical', en: 'Coating technical data sheet', ar: 'ورقة البيانات الفنية للطلاء' },
  { file: 'assets/docs/stayromax-eifs-manual.pdf', size: '6.0 MB', type: 'technical', en: 'EIFS installation manual', ar: 'دليل تركيب نظام EIFS' },
  { file: 'assets/docs/stayromax-eps-msds.pdf', size: '6.4 MB', type: 'safety', en: 'EPS material safety data sheet', ar: 'ورقة بيانات السلامة لمادة EPS' },
  { file: 'Projects/Completed Projects List.pdf', size: '0.6 MB', type: 'projects', en: 'Completed projects register', ar: 'سجل المشاريع المنجزة' },
];
const resourceTypeLabels = { catalogue: ['Catalogue', 'كتالوج'], technical: ['Technical data', 'بيانات فنية'], safety: ['Safety data sheet', 'بيانات السلامة'], projects: ['Projects', 'مشاريع'] };
const resourceFilters = [['all', 'All documents', 'كل الوثائق'], ['catalogue', 'Catalogues', 'الكتالوجات'], ['technical', 'Technical data', 'البيانات الفنية'], ['safety', 'Safety', 'السلامة'], ['projects', 'Projects', 'المشاريع']];
const resourceCard = r => `<article class="resource-card" data-resource-type="${r.type}"><div class="resource-meta"><span class="resource-badge">${t(...resourceTypeLabels[r.type])}</span><span>PDF · ${r.size}</span></div><h3>${t(r.en, r.ar)}</h3><div class="actions"><a class="text-link" href="${r.file}" target="_blank" rel="noopener">${t('Open preview', 'افتح المعاينة')}${icon()}</a><a class="text-link" href="${r.file}" download>${t('Download', 'تنزيل')}${icon('download')}</a></div></article>`;
function renderResources() {
  const list = document.getElementById('resource-list');
  if (!list) { return; }
  const query = (document.getElementById('resource-search')?.value || '').trim().toLowerCase();
  const type = document.getElementById('resource-type')?.value || 'all';
  const items = resourceLibrary.filter(r => (type === 'all' || r.type === type) && (!query || `${r.en} ${r.ar}`.toLowerCase().includes(query)));
  list.innerHTML = items.length ? items.map(resourceCard).join('') : `<div class="empty-state">${t('No matching documents.', 'لا توجد وثائق مطابقة.')}</div>`;
}
const resourcesCss = '.resource-title{font-size:clamp(22px,2.6vw,30px);margin-top:40px}.resource-tools{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;margin-top:28px}.resource-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-top:26px}.resource-card{background:#fff;border:1px solid var(--line);border-radius:8px;padding:20px;display:flex;flex-direction:column;gap:10px}.resource-meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--muted)}.resource-badge{background:#e5f6fa;color:#00637f;padding:3px 9px;border-radius:999px;font-weight:600}.resource-card h3{font-size:16px}.resource-card .actions{margin-top:auto;display:flex;gap:16px;flex-wrap:wrap}.resource-card .text-link{font-size:13px;display:inline-flex;align-items:center;gap:6px}.resource-card .text-link svg{width:15px;height:15px}@media(max-width:600px){.resource-tools{grid-template-columns:1fr}}';
function resourcesPage(){
  styleOnce('resources-styles', resourcesCss);
  return intro(t('The detail behind the material.', 'التفاصيل وراء المادة.'), t('Browse the supplied catalogues, technical documents and project register, or request current XPS documentation from SPF.', 'استعرض الكتالوجات والوثائق الفنية وسجل المشاريع المرفقة، أو اطلب وثائق XPS الحالية من المصنع.'))
    + `<h2 class="resource-title">${t('Supplied documents', 'الوثائق المرفقة')}</h2><div class="resource-tools"><div><label class="field-label" for="resource-search">${t('Search documents', 'ابحث في الوثائق')}</label><input id="resource-search" type="search" placeholder="${t('Catalogue, EIFS, safety…', 'كتالوج، EIFS، السلامة…')}"></div><div><label class="field-label" for="resource-type">${t('Document type', 'نوع الوثيقة')}</label><select id="resource-type">${resourceFilters.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div></div>`
    + `<div class="resource-grid" id="resource-list">${resourceLibrary.map(resourceCard).join('')}</div>`
    + `<div class="grade-section"><h2>${t('Current XPS documentation.', 'وثائق XPS الحالية.')}</h2><div class="resource-row"><div><h3>${t('XPS technical datasheet', 'ورقة البيانات الفنية لـ XPS')}</h3><p>${t('Current approved file needed. Request from SPF.', 'يلزم الملف المعتمد الحالي. اطلبه من المصنع.')}</p></div>${link('contact', t('Request', 'اطلب'), 'text-link')}</div><div class="resource-row"><div><h3>${t('Quality certificates & test reports', 'شهادات الجودة وتقارير الاختبار')}</h3><p>${t('Current scope and validity require confirmation.', 'يجب تأكيد النطاق والصلاحية الحاليين.')}</p></div>${link('quality', t('Details', 'التفاصيل'), 'text-link')}</div><p class="form-note">${t('Technical numbers are intentionally not substituted with estimates. Confirm performance, installation details and product availability before specification.', 'لم تُستبدل القيم الفنية بتقديرات. أكّد الأداء وتفاصيل التركيب وتوفر المنتج قبل اعتماد المواصفات.')}</p></div>`;
}
const projectReferences = [
  { name: ['Royal Diriyah Opera House', 'دار الأوبرا الملكية بالدرعية'], scope: ['DG2 · Boulevard Southwest', 'DG2 · البوليفارد الجنوبي الغربي'], featured: true, product: 'STAYROMAX XPS · Type VII', application: ['Void formers in inaccessible lift pits', 'حشوات فراغات في حفر مصاعد غير قابلة للوصول'], facts: [['Document reference', 'رقم المستند', 'BV-BSW-105-0000-ECM-MAT-CE-000053'], ['Transmittal', 'الإحالة', 'BV-BSW-105-0000-ECM-RCS-CE-000090'], ['Specified minimum density', 'الكثافة الدنيا المحددة', '40 kg/m³'], ['Material review', 'مراجعة المواد', 'Code B – Approved with Comments'], ['Review date', 'تاريخ المراجعة', '25 December 2025']] },
  { name: ['Qiddiya Resort Core', 'القدية — منطقة المنتجع'], scope: ['District Cooling Plant · Package 05', 'محطة التبريد المركزي · الحزمة 05'], facts: [['Document reference', 'رقم المستند', 'QC00912024-TDC-TEC-MTS-CIV-5A-A01-00016'], ['Transmittal', 'الإحالة', 'JCB-WTRAN-011715'], ['Document date', 'تاريخ المستند', '11 September 2025']] },
  { name: ['King Salman Park', 'حديقة الملك سلمان'], scope: ['CP-6.00 · Landscape Works', 'CP-6.00 · أعمال تنسيق المواقع'], facts: [['Document reference', 'رقم المستند', 'KSP-NJV-LSN-COM-ARC-PQD-0364'], ['Contract', 'العقد', '20230718011'], ['Document date', 'تاريخ المستند', '02 April 2024']] },
  { name: ['NEOM · Sindalah Island', 'نيوم · جزيرة سندالة'], scope: ['Stage 4A · Landscape Works', 'المرحلة 4A · أعمال تنسيق المواقع'], facts: [['Document reference', 'رقم المستند', '13-211002-4800000206-NAP-LAN-MAT-000033'], ['Contract', 'العقد', '4800000206/062'], ['Document date', 'تاريخ المستند', '03 February 2024']] },
  { name: ['ROSHN Sedra', 'روشن · سدرة'], scope: ['SEDRA Phase 2 · Gulf Green Co.', 'سدرة المرحلة الثانية · شركة الخليج الأخضر'], facts: [['Document reference', 'رقم المستند', '00102-SPJ-001505-MAT-ARC-000227'], ['Document date', 'تاريخ المستند', '16 May 2026']] },
  { name: ['National Housing Company', 'الشركة الوطنية للإسكان'], scope: ['Al Mashriqiya Project', 'مشروع المشرقية'], facts: [['TRM number', 'رقم طلب المواد', 'RH2102'], ['Contract', 'العقد', 'MSH-B-AR-281'], ['Document date', 'تاريخ المستند', '17 May 2022']] },
];
const projectCss = '.project-list{display:grid;gap:12px;margin-top:30px}.project-card{background:#fff;border:1px solid var(--line);border-radius:8px}.project-card summary{display:flex;justify-content:space-between;align-items:baseline;gap:18px;padding:20px;cursor:pointer;list-style:none}.project-card summary::-webkit-details-marker{display:none}.project-card summary h2{font-size:17px}.project-card summary span{font-size:12px;color:var(--muted);white-space:nowrap}.project-card[open] summary{border-bottom:1px solid var(--line)}.project-body{padding:16px 20px 20px}.project-body .small{color:var(--muted)}.project-facts{display:grid;gap:0;margin-top:14px}.project-facts div{display:grid;grid-template-columns:190px 1fr;gap:14px;font-size:13px;padding:8px 0;border-bottom:1px solid var(--line)}.project-facts dt{color:var(--muted)}.project-facts dd{margin:0;overflow-wrap:anywhere}@media(max-width:600px){.project-card summary{flex-direction:column;gap:4px}.project-card summary span{white-space:normal}.project-facts div{grid-template-columns:1fr;gap:2px}}';
const projectCard = p => `<details class="project-card"${p.featured ? ' open' : ''}><summary><h2>${t(...p.name)}</h2><span>${t(...p.scope)}</span></summary><div class="project-body">${p.product ? `<p class="small">${p.product} · ${t(...p.application)}</p>` : ''}<dl class="project-facts">${p.facts.map(([en, ar, value]) => `<div><dt>${t(en, ar)}</dt><dd><bdi dir="ltr">${escape(value)}</bdi></dd></div>`).join('')}</dl></div></details>`;
function projectsPage(){styleOnce('projects-styles', projectCss);return intro(t('Selected project references.', 'مراجع مختارة للمشاريع.'), t('The following references appear in SPF’s supplied completed-project register. Product scope should be confirmed for each project.', 'ترد المراجع التالية في سجل المشاريع المنجزة المرفق من المصنع. يُرجى تأكيد نطاق توريد المنتجات لكل مشروع.')) + `<div class="project-list">${projectReferences.map(projectCard).join('')}</div><div class="actions"><a class="btn btn-primary" href="${assets.register}" target="_blank" rel="noopener">${t('View the source register', 'عرض السجل المصدر')}${icon()}</a></div><p class="note">${t('Project references are presented from available company documentation. Individual specifications, product applications and supporting records are subject to each project’s own documentation. A material-review status is not a claim of supply across the whole project.', 'تُعرض مراجع المشاريع استنادًا إلى الوثائق المتاحة لدى الشركة. تخضع المواصفات والتطبيقات والسجلات لكل مشروع لوثائقه الخاصة. حالة مراجعة المواد لا تعني توريد المنتج للمشروع بأكمله.')}</p>`}
function aboutPage(){return intro(t('A product brand.<br>A manufacturing foundation.','علامة منتج.<br>وأساس صناعي راسخ.'),t('STAYROMAX is the XPS product brand of Al-Sharq Polystyrene Factory Co. Ltd.','ستايروماكس هي العلامة التجارية لمنتجات XPS من شركة مصنع الشرق للبوليسترين المحدودة.'))+`<div class="article-body"><h2>${t('The corporate structure','الهيكل المؤسسي')}</h2><div class="resource-row"><div><h3>${t('Yousef M. Al-Dossary & Sons Holding Group Co.','مجموعة يوسف محمد الدوسري وأولاده القابضة')}</h3><p>${t('Holding group','المجموعة القابضة')}</p></div></div><div class="resource-row"><div><h3>${t('Al-Sharq Polystyrene Factory Co. Ltd.','شركة مصنع الشرق للبوليسترين المحدودة')}</h3><p>${t('Manufacturing company · Established 1981','الشركة المُصنّعة · تأسست عام 1981')}</p></div><img src="${assets.spf}" alt="SPF" style="width:120px;margin:0"></div><div class="resource-row"><div><h3>STAYROMAX XPS</h3><p>${t('Extruded polystyrene insulation product brand','علامة منتجات عزل البوليسترين المبثوق')}</p></div><img src="${assets.logo}" alt="STAYROMAX" style="width:130px;margin:0"></div><p>${t('Located in Dammam’s Second Industrial City, SPF combines extrusion technology and manufacturing experience to produce rigid closed-cell insulation boards.','يقع المصنع في المدينة الصناعية الثانية بالدمام، ويجمع بين تقنية البثق والخبرة الصناعية لإنتاج ألواح عزل صلبة ذات خلايا مغلقة.')}</p>${btn('manufacturing',t('Explore manufacturing','استكشف التصنيع'))}</div>`}
function careersPage(){return intro(t('Build what comes next.','شارك في بناء المستقبل.'),t('Explore a future in manufacturing, technical service and the built environment.','استكشف مستقبلًا في التصنيع والخدمات الفنية وقطاع البناء.'))+`<div class="article-body"><h2>${t('Opportunities at SPF','فرص لدى المصنع')}</h2><p>${t('No current vacancies have been supplied for this prototype. This page does not represent an active job advertisement.','لم تُرفق شواغر حالية لهذا النموذج. لا تمثل هذه الصفحة إعلانًا وظيفيًا نشطًا.')}</p><p>${t('Prepare a careers inquiry through the contact form. No résumé or personal information is uploaded by this prototype.','جهّز استفسارًا وظيفيًا عبر نموذج التواصل. لا يرفع هذا النموذج سيرة ذاتية أو بيانات شخصية.')}</p>${btn('contact',t('Prepare an inquiry','جهّز استفسارًا'))}</div>`}
const configLabel=c=>{const cfg=c.config||c;return `${cfg.thickness} ${t('mm','مم')} · ${cfg.finish==='smooth'?t('Smooth','أملس'):t('Rough','خشن')} · ${cfg.edge==='shiplap'?t('Shiplap','متراكبة'):t('Square','مستقيمة')} · ${cfg.grade==='recommend'?t('Grade to be advised','الفئة حسب التوصية'):'Type '+cfg.grade}`};
function cartContent(drawer=false){return cart.length?`${cart.map((c,i)=>`<div class="cart-item"><img src="${assets.product}" srcset="${assets.productSet}" sizes="100px" alt="STAYROMAX XPS" width="100" height="85" loading="lazy" decoding="async"><div><h3>STAYROMAX XPS</h3><p>${configLabel(c)}</p><p>${(c.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('m² nominal coverage','م² تغطية اسمية')}</p></div><label><span class="sr-only">${t('Quantity for item','كمية الصنف')} ${i+1}</span><input type="number" min="1" max="9999" value="${c.quantity}" data-cart-quantity="${c.id}" aria-label="${t('Quantity','الكمية')} ${i+1}"></label><button class="remove-item" data-remove="${c.id}" aria-label="${t('Remove item','احذف الصنف')} ${i+1}">×</button></div>`).join('')}<div class="cart-summary"><div><strong>${cart.reduce((s,c)=>s+c.quantity,0)} ${t('boards','لوحًا')}</strong><span>${(cart.reduce((s,c)=>s+c.quantity,0)*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('m² nominal · before waste allowance','م² اسميًا · قبل احتساب الهدر')}</span></div><span class="small">${t('Price on quotation','السعر حسب عرض السعر')}</span></div><p class="form-note">${t('This is a quotation selection, not a paid order. No prices, inventory or delivery dates are assumed.','هذه اختيارات لطلب سعر وليست طلب شراء مدفوعًا. لا تُفترض أسعار أو مخزون أو مواعيد تسليم.')}</p><div class="actions">${btn('quote',t('Prepare quotation request','جهّز طلب عرض السعر'))}${drawer?link('cart',t('View selection','عرض الاختيارات'),'btn btn-light'):btn('products',t('Continue exploring','متابعة الاستكشاف'),false)}</div>`:`<div class="empty-state"><h3>${t('Your project starts here.','مشروعك يبدأ هنا.')}</h3><p class="muted">${t('Add a configured board to build your quotation request.','أضف لوحًا بمواصفات محددة لتجهيز طلب عرض السعر.')}</p><div class="actions">${btn('product',t('Configure a board','اضبط مواصفات لوح'))}</div></div>`}
const roleLabels = {
  contractor: ['Contractor', 'مقاول'],
  consultant: ['Consultant', 'استشاري'],
  developer: ['Developer', 'مطوّر'],
  owner: ['Owner', 'مالك'],
  architect: ['Architect', 'مهندس معماري'],
  other: ['Other', 'أخرى'],
};
const roleLabel = role => roleLabels[role] ? t(roleLabels[role][0], roleLabels[role][1]) : role;
const productLabel = id => {
  const found = quoteProducts.find(p => p[0] === id);
  return found ? t(found[1], found[2]) : id;
};
function styleOnce(id, css) {
  if (document.getElementById(id)) { return; }
  const style = document.createElement('style');
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
}
const quoteCss = '.field-error{margin:7px 0 0;font-size:12px;line-height:1.5;color:#b3261e}[aria-invalid="true"]{border-color:#b3261e!important}.form-errors{margin-top:18px;padding:12px 14px;border-inline-start:3px solid #b3261e;background:#fff3f2;font-size:13px;line-height:1.6}.form-errors p{font-weight:600;margin-bottom:6px}.form-errors ul{margin:0;padding-inline-start:18px}.toast.show{animation:toast-in .2s ease both}@keyframes toast-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.toast.show{animation:none}}.saved-quotes{margin-top:40px;border-top:1px solid var(--line);padding-top:22px}.saved-quote{display:flex;justify-content:space-between;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.saved-quote p{font-size:12px;color:var(--muted);margin-top:4px}.saved-quotes .btn{margin-top:16px}';
function quoteFields() {
  const known = quoteProducts.some(p => p[0] === quoteDraft.product);
  const products = quoteDraft.product && !known ? quoteProducts.concat([[quoteDraft.product, quoteDraft.product, quoteDraft.product]]) : quoteProducts;
  return `<div class="form-grid">
    <div><label class="field-label" for="request-role">${t('Your role', 'دورك')} *</label><select id="request-role" name="role" required aria-describedby="request-role-error"><option value="">${t('Select your role', 'اختر دورك')}</option>${quoteRoles.map(r => `<option value="${r}"${r === quoteDraft.role ? ' selected' : ''}>${roleLabel(r)}</option>`).join('')}</select><p class="field-error" id="request-role-error" hidden></p></div>
    <div><label class="field-label" for="request-name">${t('Name', 'الاسم')} *</label><input id="request-name" name="name" required minlength="2" maxlength="100" autocomplete="name" value="${escape(quoteDraft.name)}" aria-describedby="request-name-error"><p class="field-error" id="request-name-error" hidden></p></div>
    <div><label class="field-label" for="request-company">${t('Company', 'الشركة')}</label><input id="request-company" name="company" maxlength="100" autocomplete="organization" value="${escape(quoteDraft.company)}" aria-describedby="request-company-error"><p class="field-error" id="request-company-error" hidden></p></div>
    <div><label class="field-label" for="request-phone">${t('Phone', 'الهاتف')} *</label><input id="request-phone" name="phone" type="tel" required minlength="8" maxlength="20" inputmode="tel" autocomplete="tel" dir="ltr" value="${escape(quoteDraft.phone)}" aria-describedby="request-phone-error"><p class="field-error" id="request-phone-error" hidden></p></div>
    <div><label class="field-label" for="request-email">${t('Email', 'البريد الإلكتروني')} *</label><input id="request-email" type="email" name="email" required maxlength="180" autocomplete="email" dir="ltr" value="${escape(quoteDraft.email)}" aria-describedby="request-email-error"><p class="field-error" id="request-email-error" hidden></p></div>
    <div><label class="field-label" for="request-product">${t('Product', 'المنتج')} *</label><select id="request-product" name="product" required aria-describedby="request-product-error"><option value="">${t('Select a product', 'اختر منتجًا')}</option>${products.map(p => `<option value="${escape(p[0])}"${p[0] === quoteDraft.product ? ' selected' : ''}>${t(p[1], p[2])}</option>`).join('')}</select><p class="field-error" id="request-product-error" hidden></p></div>
    <div><label class="field-label" for="request-city">${t('City', 'المدينة')}</label><input id="request-city" name="city" list="saudi-cities" maxlength="80" autocomplete="address-level2" value="${escape(quoteDraft.city)}" aria-describedby="request-city-error"><datalist id="saudi-cities">${saudiCities.map(c => `<option value="${escape(t(c[0], c[1]))}"></option>`).join('')}</datalist><p class="field-error" id="request-city-error" hidden></p></div>
    <div><label class="field-label" for="request-quantity">${t('Quantity', 'الكمية')}</label><input id="request-quantity" name="quantity" maxlength="80" placeholder="${t('e.g. 5000 m² or 200 boards', 'مثال: 5000 م² أو 200 لوح')}" value="${escape(quoteDraft.quantity)}" aria-describedby="request-quantity-error"><p class="field-error" id="request-quantity-error" hidden></p></div>
    <div class="wide"><label class="field-label" for="request-message">${t('Project / inquiry details', 'تفاصيل المشروع / الاستفسار')}</label><textarea id="request-message" name="message" maxlength="2000" placeholder="${t('Application, location, quantity and required documents…', 'التطبيق والموقع والكمية والوثائق المطلوبة…')}" aria-describedby="request-message-error">${escape(quoteDraft.message)}</textarea><p class="field-error" id="request-message-error" hidden></p></div>
  </div>`;
}
function quoteForm() {
  return `<form id="request-form" data-kind="quote" novalidate>${quoteFields()}<p class="form-note">${t('Your request is saved in this browser only, then a pre-filled WhatsApp message opens. Nothing is sent until you press send in WhatsApp.', 'يُحفظ طلبك في هذا المتصفح فقط، ثم تُفتح رسالة واتساب مُعدّة مسبقًا. لا يُرسل شيء حتى تضغط إرسال في واتساب.')}</p><button class="btn btn-primary" type="submit">${t('Send request via WhatsApp', 'أرسل الطلب عبر واتساب')}${icon()}</button><div class="form-errors" id="form-errors" role="alert" hidden></div><div class="form-status" id="form-status" role="status" tabindex="-1"></div></form>${savedQuotesMarkup()}`;
}
const inquiryTypes = [['product', 'Product inquiry', 'استفسار عن منتج'], ['technical', 'Technical specification', 'مواصفات فنية'], ['project', 'Project support', 'دعم مشروع'], ['documents', 'Documentation request', 'طلب وثائق'], ['distributor', 'Distributor inquiry', 'استفسار توزيع'], ['general', 'General contact', 'تواصل عام']];
const inquiryApplications = [['none', 'Not specified', 'غير محدد'], ['roof', 'Roof', 'السقف'], ['wall', 'Wall', 'الجدار'], ['floor', 'Floor', 'الأرضية'], ['foundation', 'Foundation', 'الأساسات'], ['specialized', 'Specialized', 'متخصصة'], ['other', 'Other', 'أخرى']];
const inquiryGrades = [['advise', 'To be advised', 'حسب التوصية'], ['IV', 'Type IV', 'النوع IV'], ['VI', 'Type VI', 'النوع VI'], ['VII', 'Type VII', 'النوع VII'], ['V', 'Type V', 'النوع V']];
const labelOf = (list, value) => { const found = list.find(x => x[0] === value); return found ? t(found[1], found[2]) : value; };
function contactForm() {
  return `<form id="request-form" data-kind="contact"><div class="form-grid"><div><label class="field-label" for="inquiry-type">${t('What is this about?', 'ما موضوع الاستفسار؟')}</label><select id="inquiry-type" name="topic">${inquiryTypes.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div><div><label class="field-label" for="inquiry-application">${t('Application (optional)', 'التطبيق (اختياري)')}</label><select id="inquiry-application" name="application">${inquiryApplications.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div><div><label class="field-label" for="inquiry-grade">${t('Product grade (optional)', 'فئة المنتج (اختياري)')}</label><select id="inquiry-grade" name="grade">${inquiryGrades.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div><div><label class="field-label" for="request-name">${t('Name', 'الاسم')} *</label><input id="request-name" name="name" required maxlength="120" autocomplete="name"></div><div><label class="field-label" for="request-email">${t('Email', 'البريد الإلكتروني')} *</label><input id="request-email" type="email" name="email" required maxlength="180" autocomplete="email" dir="ltr"></div><div><label class="field-label" for="request-company">${t('Company', 'الشركة')}</label><input id="request-company" name="company" maxlength="180" autocomplete="organization"></div><div><label class="field-label" for="request-phone">${t('Phone', 'الهاتف')}</label><input id="request-phone" name="phone" type="tel" maxlength="40" autocomplete="tel" dir="ltr"></div><div class="wide"><label class="field-label" for="request-message">${t('Project / inquiry details', 'تفاصيل المشروع / الاستفسار')} *</label><textarea id="request-message" name="message" required minlength="10" maxlength="5000" placeholder="${t('Application, location, quantity and required documents…', 'التطبيق والموقع والكمية والوثائق المطلوبة…')}"></textarea></div></div><p class="form-note">${t('Prototype: this form prepares a local text file. It does not send email or submit a quotation. Your contact details are not saved in browser storage.', 'نموذج تجريبي: يجهّز هذا النموذج ملفًا نصيًا محليًا. لا يُرسل بريدًا أو طلب سعر. لا تُحفظ بيانات التواصل في تخزين المتصفح.')}</p><button class="btn btn-primary" type="submit">${t('Prepare request', 'جهّز الطلب')}${icon()}</button><div class="form-status" id="form-status" role="status"></div><textarea class="request-output" id="request-output" readonly aria-label="${t('Prepared request text', 'نص الطلب المُجهّز')}"></textarea><div id="request-actions" class="actions"></div></form>`;
}
function validateQuote(data) {
  const errors = {};
  if (!quoteRoles.includes(data.role)) { errors.role = t('Choose your role.', 'اختر دورك.'); }
  const name = String(data.name || '').trim();
  if (name.length < 2) { errors.name = t('Enter your name (at least 2 characters).', 'أدخل اسمك (حرفان على الأقل).'); }
  else if (name.length > 100) { errors.name = t('Name must be 100 characters or fewer.', 'يجب ألا يتجاوز الاسم 100 حرف.'); }
  if (String(data.company || '').length > 100) { errors.company = t('Company must be 100 characters or fewer.', 'يجب ألا يتجاوز اسم الشركة 100 حرف.'); }
  const phone = String(data.phone || '').trim();
  if (!phone) { errors.phone = t('Enter a phone number.', 'أدخل رقم الهاتف.'); }
  else if (!/^[\d\s+()-]{8,20}$/.test(phone) || phone.replace(/\D/g, '').length < 8 || phone.replace(/\D/g, '').length > 15) { errors.phone = t('Enter a valid phone number (8–15 digits).', 'أدخل رقم هاتف صالحًا (8–15 رقمًا).'); }
  const email = String(data.email || '').trim();
  if (!email) { errors.email = t('Enter your email.', 'أدخل بريدك الإلكتروني.'); }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { errors.email = t('Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صالحًا.'); }
  if (!data.product) { errors.product = t('Choose a product.', 'اختر منتجًا.'); }
  if (String(data.city || '').length > 80) { errors.city = t('City must be 80 characters or fewer.', 'يجب ألا يتجاوز اسم المدينة 80 حرفًا.'); }
  if (String(data.quantity || '').length > 80) { errors.quantity = t('Quantity must be 80 characters or fewer.', 'يجب ألا تتجاوز الكمية 80 حرفًا.'); }
  if (String(data.message || '').length > 2000) { errors.message = t('Message must be 2000 characters or fewer.', 'يجب ألا تتجاوز الرسالة 2000 حرف.'); }
  return errors;
}
function showQuoteErrors(form, errors) {
  form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  form.querySelectorAll('.field-error').forEach(el => { el.hidden = true; el.textContent = ''; });
  const keys = Object.keys(errors);
  keys.forEach(key => {
    const field = form.elements[key];
    if (field) { field.setAttribute('aria-invalid', 'true'); }
    const message = document.getElementById(`request-${key}-error`);
    if (message) { message.hidden = false; message.textContent = errors[key]; }
  });
  const box = document.getElementById('form-errors');
  if (box) {
    if (keys.length) {
      box.hidden = false;
      box.innerHTML = `<p>${t('Please correct the following:', 'يرجى تصحيح ما يلي:')}</p><ul>${keys.map(key => `<li>${errors[key]}</li>`).join('')}</ul>`;
    } else {
      box.innerHTML = '';
      box.hidden = true;
    }
  }
  if (keys.length) {
    const first = form.elements[keys[0]];
    if (first) { first.focus(); }
  }
}
function whatsAppText(request) {
  const lines = [
    t('New Quote Request — STAYROMAX XPS', 'طلب عرض سعر جديد — ستايروماكس XPS'),
    '',
    `${t('Role', 'الدور')}: ${roleLabel(request.role)}`,
    `${t('Name', 'الاسم')}: ${request.name}`,
    `${t('Company', 'الشركة')}: ${request.company || '—'}`,
    `${t('Phone', 'الهاتف')}: ${request.phone}`,
    `${t('Email', 'البريد الإلكتروني')}: ${request.email}`,
    `${t('Product', 'المنتج')}: ${productLabel(request.product)}`,
    `${t('City', 'المدينة')}: ${request.city || '—'}`,
    `${t('Quantity', 'الكمية')}: ${request.quantity || '—'}`,
    `${t('Message', 'الرسالة')}: ${request.message || '—'}`,
    '',
    `${t('Lang', 'اللغة')}: ${request.lang.toUpperCase()}`,
    `${t('Time', 'الوقت')}: ${request.timestamp}`,
  ];
  const selection = cart.map((c, i) => `${i + 1}. STAYROMAX XPS — ${configLabel(c)} — ${c.quantity} ${t('boards', 'لوحًا')}`).join('\n');
  if (selection) { lines.push('', t('Your selection', 'اختياراتك'), selection); }
  return lines.join('\n');
}
function submitQuote(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const errors = validateQuote(data);
  showQuoteErrors(form, errors);
  if (Object.keys(errors).length) { return; }
  const request = {
    role: data.role,
    name: String(data.name).trim(),
    company: String(data.company || '').trim(),
    phone: String(data.phone).trim(),
    email: String(data.email).trim(),
    product: data.product,
    city: String(data.city || '').trim(),
    quantity: String(data.quantity || '').trim(),
    message: String(data.message || '').trim(),
    lang,
    timestamp: new Date().toISOString(),
  };
  const stored = read('stayromax_quotes', []);
  const requests = (Array.isArray(stored) ? stored : []).concat(request).slice(-50);
  const saved = save('stayromax_quotes', requests);
  const url = `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(whatsAppText(request))}`;
  const popup = window.open(url, '_blank');
  const opened = Boolean(popup);
  if (popup) { popup.opener = null; }
  const status = document.getElementById('form-status');
  const parts = [
    saved
      ? t('Your request is saved in this browser.', 'حُفظ طلبك في هذا المتصفح.')
      : t('Your request could not be saved in this browser.', 'تعذّر حفظ طلبك في هذا المتصفح.'),
    opened
      ? t('WhatsApp was opened in a new tab.', 'فُتح واتساب في تبويب جديد.')
      : `${t('WhatsApp was blocked by the browser.', 'حجب المتصفح فتح واتساب.')} <a class="text-link" href="${url}" target="_blank" rel="noopener">${t('Open the message', 'افتح الرسالة')}${icon()}</a>`,
  ];
  status.innerHTML = parts.join(' ');
  if (saved) {
    form.reset();
    form.querySelectorAll('input, select, textarea').forEach(el => { el.value = ''; });
    Object.keys(quoteDraft).forEach(key => { quoteDraft[key] = ''; });
    renderSavedQuotes();
  }
  status.focus();
}
const readQuotes = () => { const value = read('stayromax_quotes', []); return Array.isArray(value) ? value : []; };
const quoteStamp = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' });
};
function savedQuotesMarkup() {
  const quotes = readQuotes();
  return `<section class="saved-quotes" id="saved-quotes" aria-labelledby="saved-quotes-title"${quotes.length ? '' : ' hidden'}><h2 id="saved-quotes-title" style="font-size:22px">${t('Saved requests', 'الطلبات المحفوظة')}</h2><p class="form-note">${t('Stored only in this browser. Delete them at any time.', 'محفوظة في هذا المتصفح فقط. يمكنك حذفها في أي وقت.')}</p><ul class="saved-quote-list">${quotes.map((q, i) => `<li class="saved-quote"><div><strong>${escape(q.name || '')}</strong><p>${escape(productLabel(q.product || ''))} · ${escape(quoteStamp(q.timestamp))}</p></div><button type="button" class="remove-item" data-quote-remove="${i}" aria-label="${t('Delete request', 'احذف الطلب')} ${i + 1}">×</button></li>`).join('')}</ul><button type="button" class="btn btn-light" data-quote-clear>${t('Clear all saved requests', 'احذف كل الطلبات المحفوظة')}</button></section>`;
}
function renderSavedQuotes() {
  const box = document.getElementById('saved-quotes');
  if (!box) { return; }
  box.outerHTML = savedQuotesMarkup();
}
const savedStatus = message => {
  const status = document.getElementById('form-status');
  status.textContent = message;
  status.focus();
};
function removeSavedQuote(index) {
  const quotes = readQuotes();
  quotes.splice(index, 1);
  if (!save('stayromax_quotes', quotes)) {
    savedStatus(t('The request could not be deleted in this browser.', 'تعذّر حذف الطلب في هذا المتصفح.'));
    return;
  }
  renderSavedQuotes();
  savedStatus(t('Saved request deleted.', 'حُذف الطلب المحفوظ.'));
}
function clearSavedQuotes() {
  if (!readQuotes().length) { return; }
  if (!window.confirm(t('Delete all saved requests from this browser?', 'حذف كل الطلبات المحفوظة من هذا المتصفح؟'))) { return; }
  if (!save('stayromax_quotes', [])) {
    savedStatus(t('The requests could not be deleted in this browser.', 'تعذّر حذف الطلبات في هذا المتصفح.'));
    return;
  }
  renderSavedQuotes();
  savedStatus(t('All saved requests were deleted.', 'حُذفت كل الطلبات المحفوظة.'));
}
function formPage(quote=false){return intro(quote?t('Let’s specify the next step.','لنحدّد الخطوة التالية.'):t('Start a conversation.','ابدأ حوارًا.'),quote?t('Prepare a clear request for the technical and sales team.','جهّز طلبًا واضحًا للفريق الفني وفريق المبيعات.'):t('Second Industrial City, Dammam, Saudi Arabia.','المدينة الصناعية الثانية، الدمام، المملكة العربية السعودية.'))+`<div class="page-split"><div>${quote?quoteForm():contactForm()}</div><aside><h2 style="font-size:28px">${quote?t('Your specification','مواصفاتك'):t('How we can help','كيف يمكننا مساعدتك')}</h2>${quote?`<div id="quote-items">${cart.length?cart.map(c=>`<div class="resource-row"><div><h3>STAYROMAX XPS × ${c.quantity}</h3><p>${configLabel(c)}</p></div></div>`).join(''):`<p class="form-note">${t('No boards selected. You can still request help choosing a specification.','لم تُحدد ألواح. يمكنك طلب المساعدة في اختيار المواصفات.')}</p>`}</div>`:`<ul class="feature-list">${feature(t('Product selection','اختيار المنتج'),t('Grades, thicknesses and application guidance.','الفئات والسماكات وإرشادات التطبيق.'))}${feature(t('Technical documents','الوثائق الفنية'),t('Current datasheets, test evidence and certificates.','أوراق البيانات الحالية وأدلة الاختبارات والشهادات.'))}${feature(t('Project quotations','عروض أسعار المشاريع'),t('A specification-based request for review.','طلب قائم على المواصفات للمراجعة.'))}</ul>`}<p class="note" style="margin-top:25px">${quote?t('This prepares a WhatsApp message. No price is calculated and no order is placed.','هذا يجهّز رسالة واتساب. لا يُحتسب سعر ولا يُنشأ طلب.'):t('Verified sales email, telephone and WhatsApp details must be connected before this site is launched.','يجب إضافة البريد والهاتف وواتساب المعتمدة للمبيعات قبل إطلاق الموقع.')}</p></aside></div>`}
function render(){if(!document.getElementById('site-header')||!document.getElementById('main')||!document.getElementById('site-footer'))return;route=(location.hash.startsWith('#/')?location.hash.slice(2).split('?')[0]:'')||document.body.dataset.page||'home';if(!names[route])route='home';if(route==='quote'){const requested=urlParams().get('product');if(requested&&!quoteDraft.product)quoteDraft.product=requested;}document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.body.dir=document.documentElement.dir;document.body.dataset.route=route;document.title=`${n(route)} — STAYROMAX XPS`;document.querySelector('meta[name=description]').content=t('STAYROMAX XPS insulation by Al-Sharq Polystyrene Factory. Explore products, applications and prepare a quotation.','عزل ستايروماكس XPS من مصنع الشرق للبوليسترين. استكشف المنتجات والتطبيقات وجهّز طلب عرض سعر.');document.getElementById('site-header').innerHTML=header();const pages={products:productsPage,product:productPage,solutions:solutionsPage,applications:applicationsPage,manufacturing:manufacturingPage,quality:qualityPage,resources:resourcesPage,projects:projectsPage,about:aboutPage,careers:careersPage,contact:()=>formPage(false),quote:()=>formPage(true),cart:()=>intro(n('cart'),t('Your saved product configurations.','مواصفات المنتجات المحفوظة.'))+cartContent()};document.getElementById('main').innerHTML=route==='home'?home():`<section class="route-page"><div class="wrap">${pages[route]()}</div></section>`;if(route==='solutions')updateSelector();document.getElementById('site-footer').innerHTML=footer();document.getElementById('motion-control').textContent=paused?t('Resume motion','استئناف الحركة'):t('Pause motion','إيقاف الحركة');document.getElementById('motion-control').setAttribute('aria-pressed',String(paused));document.getElementById('skip-link').textContent=t('Skip to content','انتقل إلى المحتوى');dispatch('config',config);dispatch('route',route);}
function dispatch(name,detail){document.dispatchEvent(new CustomEvent('stayromax:'+name,{detail}))}
function sync(){config=clean(config);save(CONFIG_KEY,config);dispatch('config',config);document.querySelectorAll('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.finish===config.finish));document.querySelectorAll('[data-edge]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.edge===config.edge));document.querySelectorAll('[data-coverage]').forEach(e=>e.textContent=(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})+' '+t('m² nominal','م² اسميًا'));document.querySelectorAll('.spec-table').forEach(e=>e.outerHTML=table());}
function notify(message) {
  clearTimeout(toastTimer);
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.textContent = '';
    toast.classList.remove('show');
  }, 3500);
}
function persistCart(){cartState={items:cart,updatedAt:new Date().toISOString(),version:(cartState.version||0)+1};save(CART_KEY,cartState);const total=cart.reduce((s,c)=>s+c.quantity,0);document.querySelectorAll('[data-count]').forEach(e=>e.textContent=total);document.querySelectorAll('[data-open-cart]').forEach(e=>e.setAttribute('aria-label',`${t('Open quotation basket','افتح سلة طلب السعر')} (${total})`));if(document.getElementById('cart-dialog').open)showCart(false);if(route==='cart')render();}
function showCart(open=true){const dialog=document.getElementById('cart-dialog');dialog.innerHTML=`<div class="drawer-inner"><div class="drawer-top"><h2>${n('cart')}</h2><button class="drawer-close" data-close-cart aria-label="${t('Close selection','إغلاق الاختيارات')}">×</button></div>${cartContent(true)}</div>`;if(open&&!dialog.open)dialog.showModal()}
function setInspect(value){inspect=value;document.body.dataset.inspect=String(inspect);dispatch('mode',inspect?'inspect':'story');document.querySelectorAll('[data-inspect]').forEach(b=>b.textContent=inspect?t('Exit 360° view','إنهاء عرض 360°'):t('Inspect in 360°','فحص بزاوية 360°'));if(inspect)notify(t('Drag to rotate. Use the button or Escape to exit.','اسحب للتدوير. استخدم الزر أو Escape للخروج.'))}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.matches('[data-language]')){const y=scrollY;lang=lang==='en'?'ar':'en';save('stx-lang',lang);syncUrlLang(lang);render();if(document.getElementById('cart-dialog').open)showCart(false);scrollTo({top:y,behavior:'instant'})}if(b.matches('[data-menu]')){const panel=document.querySelector('.mobile-panel');const open=panel.classList.toggle('open');b.setAttribute('aria-expanded',open)}if(b.matches('[data-finish]')){config.finish=b.dataset.finish;sync()}if(b.matches('[data-edge]')){config.edge=b.dataset.edge;sync()}if(b.matches('[data-application]')){application=b.dataset.application;document.getElementById('application-copy').innerHTML=applicationContent();if(['roof','wall','floor','foundation','specialized'].includes(application))dispatch('application',application)}if(b.matches('[data-add]')){const q=document.querySelector('[data-config=quantity]');if(q&&!q.reportValidity())return;sync();const variant=variantKey(config);const match=cart.find(c=>c.variantId===variant);if(match){match.quantity=Math.min(9999,match.quantity+config.quantity);match.config.quantity=match.quantity;}else cart.push(cartItem({config:{...config}}));persistCart();showCart()}if(b.matches('[data-open-cart]'))showCart();if(b.matches('[data-close-cart]'))document.getElementById('cart-dialog').close();if(b.matches('[data-remove]')){cart=cart.filter(c=>c.id!==b.dataset.remove);persistCart()}if(b.matches('[data-quote-remove]'))removeSavedQuote(Number(b.dataset.quoteRemove));if(b.matches('[data-quote-clear]'))clearSavedQuotes();if(b.matches('[data-inspect]'))setInspect(!inspect);if(b.matches('[data-macro]')){setInspect(!inspect);dispatch('macro',inspect)}if(b.id==='motion-control'){paused=!paused;dispatch('pause',paused);b.textContent=paused?t('Resume motion','استئناف الحركة'):t('Pause motion','إيقاف الحركة');b.setAttribute('aria-pressed',String(paused));if(window.stayromaxLenis){paused?window.stayromaxLenis.stop():window.stayromaxLenis.start();}}if(b.matches('a[href^="#/"]')){document.getElementById('cart-dialog').close();setInspect(false);if(location.hash===b.getAttribute('href'))scrollTo({top:0,behavior:'smooth'});} });
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setInspect(false);document.querySelector('.mobile-panel')?.classList.remove('open');document.querySelector('[data-menu]')?.setAttribute('aria-expanded','false')}});
document.addEventListener('change',e=>{if(e.target.closest('#request-form[data-kind=quote]')&&e.target.name)quoteDraft[e.target.name]=e.target.value;if(e.target.matches('[data-config]')){if(!e.target.reportValidity())return;config[e.target.dataset.config]=e.target.value;sync()}if(e.target.matches('[data-cart-quantity]')){if(!e.target.reportValidity())return;const item=cart.find(c=>c.id===e.target.dataset.cartQuantity);if(item){item.quantity=clean({quantity:e.target.value}).quantity;item.config.quantity=item.quantity;}persistCart()}if(e.target.id==='product-filter'){if(e.target.value!=='all'){config.finish=e.target.value;sync()}}if(e.target.id==='selector-load'||e.target.id==='selector-application'){updateSelector()}if(e.target.id==='resource-type'){renderResources()}});
document.addEventListener('input',e=>{if(e.target.closest('#request-form[data-kind=quote]')&&e.target.name)quoteDraft[e.target.name]=e.target.value;if(e.target.id==='product-search'){const match=/xps|stayromax|insulation|ستايروماكس|عزل/.test(e.target.value.toLowerCase())||!e.target.value.trim();document.getElementById('product-result').hidden=!match;document.getElementById('no-products').hidden=match;}if(e.target.id==='resource-search'){renderResources()}});
document.addEventListener('submit',e=>{if(e.target.id!=='request-form')return;e.preventDefault();if(e.target.dataset.kind==='quote'){submitQuote(e.target);return;}if(!e.target.reportValidity())return;const d=new FormData(e.target);const text=[t('STAYROMAX — Request draft (not sent)','ستايروماكس — مسودة طلب (لم تُرسل)'),`${t('Name','الاسم')}: ${d.get('name')}`,`${t('Email','البريد')}: ${d.get('email')}`,`${t('Company','الشركة')}: ${d.get('company')}`,`${t('Phone','الهاتف')}: ${d.get('phone')}`,`${t('Inquiry type','نوع الاستفسار')}: ${labelOf(inquiryTypes,d.get('topic'))}`,`${t('Application','التطبيق')}: ${labelOf(inquiryApplications,d.get('application'))}`,`${t('Product grade','فئة المنتج')}: ${labelOf(inquiryGrades,d.get('grade'))}`,'',...cart.map((c,i)=>`${i+1}. STAYROMAX XPS — ${configLabel(c)} — ${c.quantity} ${t('boards','لوحًا')} — ${(c.quantity*.75).toFixed(2)} m²`),'',String(d.get('message')),'',nominalNote()].join('\n');const output=document.getElementById('request-output');output.value=text;output.classList.add('visible');document.getElementById('form-status').textContent=t('Request prepared locally. Nothing has been sent. Download the text and share it through your verified sales contact.','تم تجهيز الطلب محليًا. لم يُرسل شيء. نزّل النص وشاركه عبر جهة المبيعات المعتمدة لديك.');document.getElementById('request-actions').innerHTML=`<button type="button" class="btn btn-primary" id="download-request">${t('Download request (.txt)','تنزيل الطلب (.txt)')}${icon('download')}</button>`;document.getElementById('download-request').onclick=()=>{const url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='STAYROMAX-request.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};});
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#/'))return;setInspect(false);render();scrollTo({top:0,behavior:'instant'});document.getElementById('main')?.focus({preventScroll:true})});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{paused=e.matches;dispatch('pause',paused);if(window.stayromaxLenis){paused?window.stayromaxLenis.stop():window.stayromaxLenis.start()}const control=document.getElementById('motion-control');control.textContent=paused?t('Resume motion','استئناف الحركة'):t('Pause motion','إيقاف الحركة');control.setAttribute('aria-pressed',String(paused))});
styleOnce('quote-form-styles',quoteCss);
render();
window.StayromaxApp={getConfig:()=>({...config}),getLanguage:()=>lang,getQuotes:()=>{const quotes=read('stayromax_quotes',[]);return Array.isArray(quotes)?quotes:[]}};
})();
