const pageFiles = {"terms":"terms","privacy":"privacy","home":"index","products":"products","product":"product","solutions":"solutions","applications":"applications","manufacturing":"manufacturing","quality":"quality","resources":"resources","projects":"projects","about":"about","careers":"careers","contact":"contact","cart":"cart","quote":"quote"};
/* STAYROMAX static prototype. Local state only; no submissions or payments. */
(() => {
'use strict';
const assets={logo:'Logos/stayromax-vector- SVG.svg',spf:'Logos/Al_Sharq_Polystyrene_Factory - SVG.svg',factory:'assets/images/factory-1600.webp',factorySet:'assets/images/factory-800.webp 800w, assets/images/factory-1600.webp 1600w',lab:'assets/images/lab-800.webp',register:'Projects/Completed Projects List.pdf'};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const urlParams = () => new URLSearchParams(location.hash.includes('?') ? location.hash.split('?').slice(1).join('?') : location.search);
const syncUrlLang = value => {
  const search = new URLSearchParams(location.search);
  const hash = location.hash;
  const hashBase = hash.split('?')[0];
  const hashQuery = new URLSearchParams(hash.includes('?') ? hash.split('?').slice(1).join('?') : '');
  if (search.has('lang')) { search.set('lang', value); }
  if (hashQuery.has('lang')) { hashQuery.set('lang', value); }
  const path = location.protocol === 'file:' ? location.pathname : pagePath(document.body.dataset.page, value);
  const searchPart = search.toString() ? `?${search}` : '';
  const hashPart = hashBase + (hashQuery.toString() ? `?${hashQuery}` : '');
  history.replaceState(null, '', `${path}${searchPart}${hashPart}`);
};
const storedLang = read('stx-lang', null) || read('stayromax-language', null);
const languages = { en:'English', ar:'العربية', ur:'اردو', hi:'हिन्दी' };
const supported = value => Object.hasOwn(languages,value);
const isRtl = code => code === 'ar' || code === 'ur';
const pageLanguage = document.documentElement.lang;
const paramLang = urlParams().get('lang') || (pageLanguage !== 'en' ? pageLanguage : null);
const browserLang = navigator.language?.slice(0,2);
let lang = [paramLang, storedLang, browserLang].find(supported) || 'en';
if (supported(paramLang)) save('stx-lang',paramLang);
const boardUses = {
  roof: ['Inverted roof', 'السقف المقلوب', 'Share the roof build-up and expected loads with SPF.', 'أرسل للمصنع تفاصيل طبقات السقف والأحمال المتوقعة.'],
  wall: ['Cavity wall', 'الجدار المزدوج', 'Include the cavity width and required thermal resistance.', 'حدّد عرض التجويف والمقاومة الحرارية المطلوبة.'],
  floor: ['Floor', 'الأرضية', 'Include the floor build-up and sustained or concentrated loads.', 'حدّد طبقات الأرضية والأحمال المستمرة أو المركّزة.'],
  foundation: ['Foundation', 'الأساسات', 'Describe the below-grade conditions and waterproofing system.', 'وضّح ظروف الموقع تحت سطح الأرض ونظام العزل المائي.'],
  specialized: ['Specialized', 'تطبيق خاص', 'Include the required shape, dimensions and loading conditions.', 'حدّد الشكل والأبعاد المطلوبة وظروف التحميل.']
};
const defaults={thickness:50,finish:'smooth',edge:'shiplap',grade:'recommend',quantity:10};
const CONFIG_KEY = 'stayromax:config:xps-board';
let config={...defaults,...read(CONFIG_KEY,read('stayromax-config',{}))};
const thicknesses=[25,30,40,50,60,70,75,100,150,200];
const clean=c=>({use:Object.hasOwn(boardUses,c.use)?c.use:'',thickness:thicknesses.includes(Number(c.thickness))?Number(c.thickness):50,finish:'smooth',edge:['shiplap','square'].includes(c.edge)?c.edge:'shiplap',grade:['recommend','IV','VI','VII','V'].includes(c.grade)?c.grade:'recommend',quantity:Math.min(9999,Math.max(1,Math.round(Number(c.quantity)||1)))});
config=clean(config);
// Keep the detail configurator separate from the Products preview.
if (document.body.dataset.page === 'product' &&
    performance.getEntriesByType?.('navigation')[0]?.type==='reload') {
  config.thickness=defaults.thickness;
  save(CONFIG_KEY,config);
}
const makeId = () => (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
const variantKey = c => `${c.thickness}-${c.finish}-${c.edge}-${c.grade}${c.use ? '-' + c.use : ''}`;
const cartItem = c => {
  const base = c.config || c;
  const cfg = clean({ ...base, quantity: c.quantity ?? base.quantity });
  return {
    id: typeof c.id === 'string' && c.id ? c.id : makeId(),
    productId: c.productId || 'xps-board',
    productName: c.productName || 'STAYROMAX XPS',
    variantId: variantKey(cfg),
    variantName: (base.finish !== "rough" && c.variantName) || `${cfg.thickness} mm · ${cfg.finish} · ${cfg.edge} · ${cfg.grade}${cfg.use ? ' · ' + cfg.use : ''}`,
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
const XPS_EMAIL = 'info@spf-xps.com';
const XPS_MOBILE = '0508886726';
const SALES_WHATSAPP = '966' + XPS_MOBILE.slice(1);
const quoteRoles = ['contractor', 'consultant', 'developer', 'owner', 'architect', 'other'];
const quoteProducts = [
  ['block-insert', 'XPS block insert · Type 13 · Rough finish', 'حشوة بلوك XPS · النوع 13 · سطح خشن'],
  ['xps-board', 'XPS insulation board · Smooth finish', 'لوح عزل XPS · سطح أملس'],
  ['shapes', 'Custom XPS shape', 'شكل مخصص من إكس بي إس'],
  ['assistance', 'Technical assistance', 'مساعدة فنية'],
];
const validProduct = id => quoteProducts.some(([key]) => key === id);
const saudiCities = [['Riyadh', 'الرياض'], ['Jeddah', 'جدة'], ['Dammam', 'الدمام'], ['Khobar', 'الخبر'], ['Dhahran', 'الظهران'], ['Jubail', 'الجبيل'], ['Qatif', 'القطيف'], ['Al Ahsa', 'الأحساء'], ['Makkah', 'مكة المكرمة'], ['Madinah', 'المدينة المنورة'], ['Taif', 'الطائف'], ['Tabuk', 'تبوك'], ['Abha', 'أبها'], ['Jazan', 'جازان'], ['Najran', 'نجران'], ['Hail', 'حائل'], ['Buraidah', 'بريدة'], ['Yanbu', 'ينبع']];
function requestContext() {
  const params = urlParams();
  if(params.get('product')==='block-insert')return t('Please review my XPS block insert request.\nBlock dimensions (mm) — \nCavity dimensions (mm) — \nQuantity — ', 'أرجو مراجعة طلبي لحشوات بلوك XPS.\nأبعاد البلوك (مم) — \nأبعاد التجويف (مم) — \nالكمية — ');
  const project = projectReferences.find(p => String(p.id) === params.get('reference'));
  if (project) return referenceMessage(project);
  if (params.get('document') === 'tds') {
    return t('Please send the current STAYROMAX XPS technical datasheet.', 'أرجو إرسال أحدث ورقة بيانات فنية لألواح ستايروماكس XPS.');
  }
  const grade = productGrades.find(item => item.id === params.get('grade'));
  const applicationNames = {
    roof: t('Roof', 'السقف'), wall: t('Wall', 'الجدار'), floor: t('Floor', 'الأرضية'),
    foundation: t('Foundation', 'الأساسات'), specialized: t('Specialized', 'متخصصة')
  };
  const key = params.get('application');
  if (!Object.hasOwn(applicationNames, key)) return '';
  if (!grade) return t('Please advise on STAYROMAX XPS for this application', 'أرجو اقتراح مواصفات ألواح ستايروماكس المناسبة لهذا الاستخدام') + ' — ' + applicationNames[key];
  const level = loadLevels.find(item => item[0] === params.get('load') && item[3] === grade.id);
  const conditions = [applicationNames[key], level && t(level[1], level[2]), 'Type ' + grade.id].filter(Boolean);
  return t('Please review this indicative grade', 'أرجو مراجعة الفئة المقترحة') + ' — ' + conditions.join(' · ');
}
const quoteDraft = { role: '', name: '', company: '', phone: '', email: '', product: '', city: '', quantity: '', message: '' };
let showInsert=new URLSearchParams(location.search).get('sample')==='insert';
let route='home',application=['applications','solutions'].includes(document.body.dataset.page)&&Object.hasOwn(boardUses,urlParams().get('application'))?urlParams().get('application'):'roof',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,inspect=false,toastTimer;
function t(en,ar) {
  if (lang === 'ar') return typeof ar === 'string' ? ar.replace(/<bdi>XPS<\/bdi>|(?<!\()\bXPS\b/g,'إكس بي إس') : ar;
  if (lang === 'en') return en;
  return window.xpsLanguages?.[en]?.[lang === 'ur' ? 0 : 1] ?? en;
}
window.xpsText = t;

function languageMenu() {
  return `<details class="locale-picker"><summary class="language" aria-label="${lang.toUpperCase()} · ${t('Language','اللغة')} · ${languages[lang]}">
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>
    <bdi>${lang.toUpperCase()}</bdi><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></summary>
    <div class="locale-options">${Object.entries(languages).map(([code,label]) =>
      `<button type="button" data-language="${code}" aria-pressed="${lang === code}"><bdi lang="${code}">${label}</bdi>${code === lang ? icon('check') : ''}</button>`).join('')}</div></details>`;
}
function setNavigation(open) {
  const button = document.querySelector('[data-menu]');
  document.querySelector('.mobile-panel')?.classList.toggle('open', open);
  button?.setAttribute('aria-expanded', String(open));
  button?.setAttribute('aria-label', open ? t('Close navigation menu','أغلق قائمة التنقل') : t('Open navigation menu','افتح قائمة التنقل'));
}
function closeOutsideMenus(event) {
  for (const menu of document.querySelectorAll('.locale-picker[open], .nav-details[open]')) {
    if (!menu.contains(event.target)) menu.open = false;
  }
  if (document.querySelector('.mobile-panel.open') && !event.target.closest('.mobile-panel,[data-menu]')) setNavigation(false);
}
document.addEventListener('click',closeOutsideMenus);
document.addEventListener('focusin',closeOutsideMenus);
document.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return;
  const menu = document.querySelector('.locale-picker[open], .nav-details[open]');
  if (menu) { menu.open = false; menu.querySelector('summary').focus(); }
  if (document.querySelector('.mobile-panel.open')) {
    setNavigation(false);
    document.querySelector('[data-menu]')?.focus({preventScroll:true});
  }
  if (inspect) setInspect(false);
});
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name='arrow')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',cart:'<path d="M3 4h2l2 12h12l2-9H6M9 20h.01M18 20h.01"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/>',layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 18l9 5 9-5"/>'})[name]}</svg>`;
const siteOrigin = 'https://stayromax-xps.pages.dev';
const pageCopy = {
  home: ['XPS insulation boards made in Dammam', 'ألواح عزل XPS مصنّعة في الدمام',
    'Explore STAYROMAX extruded polystyrene insulation from SPF Company Limited in Dammam, Saudi Arabia. Compare board grades and request a quote.',
    'تعرّف على ألواح ستايروماكس من البوليسترين المبثوق التي ينتجها SPF Company Limited في الدمام بالسعودية. قارن فئات العزل واطلب عرض سعر.'],
  products: ['XPS insulation boards and block inserts', 'ألواح العزل وحشوات البلوك من XPS',
    'Rotate STAYROMAX XPS boards and block inserts in 3D. Compare board grades or request a review of your block drawing.',
    'استكشف ألواح ستايروماكس وحشوات البلوك بالأبعاد الثلاثة وقارن الفئات أو اطلب مراجعة رسم البلوك.'],
  product: ['Configure an XPS insulation board', 'حدّد مواصفات لوح العزل',
    'Select the board grade, thickness and edge profile. Inspect the board in 3D and add your selection to a STAYROMAX quotation request.',
    'اختر الفئة والسماكة ونوع الحافة، وافحص اللوح بالأبعاد الثلاثة ثم أضف اختياراتك إلى طلب عرض السعر.'],
  solutions: ['XPS insulation selection guide', 'دليل اختيار العزل الحراري',
    'Compare insulation requirements for your building application and prepare a board selection for technical review by SPF Company Limited.',
    'قارن متطلبات العزل حسب موضع الاستخدام في المبنى، وحدّد مواصفات اللوح لمراجعتها مع الفريق الفني في SPF Company Limited.'],
  applications: ['Roof, wall, floor and foundation insulation', 'عزل الأسطح والجدران والأرضيات والأساسات',
    'See where STAYROMAX XPS fits within roof, wall, floor and foundation assemblies. Explore the layers of each construction detail.',
    'استكشف موضع ألواح ستايروماكس ضمن طبقات الأسطح والجدران والأرضيات والأساسات، وتعرّف على تفاصيل كل تطبيق.'],
  manufacturing: ['XPS manufacturing in Dammam', 'تصنيع ألواح العزل في الدمام',
    'Explore the manufacturing process for STAYROMAX XPS insulation boards at SPF Company Limited in Dammam, Saudi Arabia.',
    'تعرّف على مراحل تصنيع ألواح ستايروماكس للعزل الحراري في SPF Company Limited بمدينة الدمام في المملكة العربية السعودية.'],
  quality: ['Quality and product documentation', 'الجودة ووثائق المنتج',
    'Review quality information for STAYROMAX XPS boards and request the technical documentation needed for your project submission.',
    'اطّلع على معلومات الجودة لألواح ستايروماكس واطلب الوثائق الفنية اللازمة لاعتماد المواد في مشروعك.'],
  resources: ['Technical resources for XPS insulation', 'الموارد الفنية لألواح العزل',
    'Find STAYROMAX XPS product information, technical data sheets and test report request options for designers and contractors.',
    'ابحث عن معلومات ألواح ستايروماكس ونشرات البيانات الفنية وخيارات طلب تقارير الاختبار للمصممين والمقاولين.'],
  projects: ['Insulation project references', 'مشاريع العزل الحراري',
    'Browse the project references of SPF Company Limited and request a STAYROMAX XPS quotation for a similar project.',
    'تصفّح سجل مشاريع SPF Company Limited واطلب عرض سعر لألواح ستايروماكس لمشروع مماثل.'],
  about: ['About SPF Company Limited', 'عن SPF Company Limited',
    'Meet the Saudi manufacturer behind STAYROMAX XPS and learn about its insulation products and factory in Dammam.',
    'تعرّف على SPF Company Limited في الدمام، المصنّع السعودي لألواح ستايروماكس للعزل الحراري.'],
  careers: ['Careers at SPF Company Limited', 'العمل في SPF Company Limited',
    'Learn how to contact SPF Company Limited in Dammam about career opportunities and submit an employment enquiry.',
    'تعرّف على طريقة التواصل مع SPF Company Limited بالدمام للاستفسار عن فرص العمل وتقديم طلب توظيف.'],
  terms: ["Terms of use", "شروط الاستخدام", "How to use the STAYROMAX XPS website, product information and quotation tools provided by SPF Company Limited.", "كيفية استخدام موقع ستايروماكس XPS ومعلومات المنتجات وأدوات طلب عروض الأسعار التي توفرها SPF Company Limited."],
  privacy: ["Privacy policy", "سياسة الخصوصية", "How SPF Company Limited handles inquiries, quotation drafts and browser storage.", "كيف تتعامل SPF Company Limited مع الاستفسارات ومسودات الطلبات وتخزين البيانات في المتصفح."],
  contact: ['Contact XPS sales and technical support', 'تواصل مع فريق المبيعات والدعم الفني',
    'Contact SPF Company Limited about STAYROMAX XPS specifications or project requirements. Call 0508886726 or email info@spf-xps.com.',
    'تواصل مع SPF Company Limited لمناقشة مواصفات ألواح ستايروماكس أو متطلبات مشروعك عبر 0508886726 أو info@spf-xps.com.'],
  quote: ['Request an XPS board quote', 'طلب عرض سعر لألواح العزل',
    'Prepare a quotation request with board specifications, quantities and delivery details for the STAYROMAX XPS sales team.',
    'جهّز طلب عرض سعر يتضمن مواصفات الألواح والكميات وبيانات التسليم لفريق مبيعات ستايروماكس.'],
  cart: ['Review your board selection', 'مراجعة الألواح المختارة',
    'Review your selected XPS board specifications and quantities before preparing a quotation request.',
    'راجع مواصفات ألواح العزل المختارة والكميات قبل تجهيز طلب عرض السعر.']
};
function pagePath(key, language) {
  const slug = key === 'home' ? '' : pageFiles[key];
  return '/' + (supported(language) && language !== 'en' ? (slug ? language + '-' + slug : language) : slug);
}
function updateMetadata() {
  const copy = pageCopy[route];
  const title = t(copy[0], copy[1]) + t(' | STAYROMAX XPS', ' | ستايروماكس XPS');
  const description = t(copy[2], copy[3]);
  const url = siteOrigin + pagePath(route, lang);
  const image = siteOrigin + '/assets/images/stayromax-' + (lang === 'ar' ? 'ar' : 'en') + '.png';
  const alt = t('STAYROMAX XPS insulation boards from SPF Company Limited', 'ألواح ستايروماكس للعزل من SPF Company Limited');
  document.title = title;
  const head = document.head;
  function set(selector, tag, attributes) {
    const node = head.querySelector(selector) || document.createElement(tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (!node.parentNode) head.append(node);
    return node;
  }
  const meta = (name, content, key = 'name') => set('meta[' + key + '="' + name + '"]', 'meta', { [key]: name, content });
  meta('description', description);
  meta('robots', route === 'cart' ? 'noindex,follow' : 'index,follow,max-image-preview:large');
  set('link[rel=canonical]', 'link', { rel: 'canonical', href: url });
  for (const language of [...Object.keys(languages), 'x-default']) {
    set('link[hreflang="' + language + '"]', 'link', { rel: 'alternate', hreflang: language, href: siteOrigin + pagePath(route, language) });
  }
  const social = { title, description, image, 'image:alt': alt };
  const graph = { ...social, type: 'website', url, site_name: 'STAYROMAX XPS', locale: {en:'en_SA',ar:'ar_SA',ur:'ur_PK',hi:'hi_IN'}[lang],
    'locale:alternate': t('ar_SA','en_SA'), 'image:width': 1200, 'image:height': 630, 'image:type': 'image/png' };
  for (const [key, value] of Object.entries(graph)) meta('og:' + key, value, 'property');
  for (const [key, value] of Object.entries({ ...social, card: 'summary_large_image' })) meta('twitter:' + key, value);
  const publisher = { '@type': 'Organization', '@id': siteOrigin + '/#spf', name: 'SPF Company Limited',
    url: siteOrigin + '/', email: 'info@spf-xps.com', telephone: '+966508886726',
    address: { '@type': 'PostalAddress', addressLocality: 'Dammam', addressCountry: 'SA' } };
  const schema = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url, inLanguage: lang, publisher };
  if (route === 'product') schema.mainEntity = { '@type': 'Product', name: 'STAYROMAX XPS', image, manufacturer: { '@id': publisher['@id'] } };
  set('script[type="application/ld+json"]', 'script', { type: 'application/ld+json' }).textContent = JSON.stringify(schema);
}
function localizeLinks() {
  if (lang === 'en') return;
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    const match = /^([a-z]+)\.html([?#].*)?$/.exec(href);
    if (!match || !Object.values(pageFiles).includes(match[1])) continue;
    link.setAttribute('href', (match[1] === 'index' ? lang : lang + '-' + match[1]) + (match[2] || ''));
  }
}
const names={terms:["Terms of use", "شروط الاستخدام"],privacy:["Privacy policy", "سياسة الخصوصية"],home:['Home','الرئيسية'],products:['Products','المنتجات'],product:['XPS insulation board','لوح العزل XPS'],applications:['Applications','التطبيقات'],solutions:['Solutions','الحلول'],manufacturing:['Manufacturing','التصنيع'],quality:['Quality & documentation','الجودة والوثائق'],resources:['Technical resources','الموارد الفنية'],projects:['Projects','المشاريع'],about:['About SPF','عن المصنع'],careers:['Careers','الوظائف'],contact:['Contact','تواصل معنا'],cart:['Your selection','اختياراتك'],quote:['Request a quote','طلب عرض سعر']};
const n=k=>t(...names[k]);
const link=(r,label=n(r),cls='')=>`<a href="${lang !== 'en' ? pagePath(r, lang).slice(1) : pageFiles[r] + '.html'}" class="${cls}">${label}</a>`;
const btn=(r,label,primary=true)=>link(r,`${label}${icon()}`,`btn ${primary?'btn-primary':'btn-light'}`);
const nominalNote=()=>t('Nominal dimensions and options shown for specification planning. Availability and performance must be confirmed by SPF.','الأبعاد والخيارات المعروضة اسمية لأغراض التخطيط. يُرجى تأكيد التوفر والأداء مع المصنع.');
const specRows=()=>[[t('Board size','مقاس اللوح'),'600 × 1250 '+t('mm','مم')],[t('Selected thickness','السماكة المختارة'),`${config.thickness} ${t('mm','مم')}`],[t('Nominal board area','مساحة اللوح الاسمية'),'0.75 '+t('m²','م²')],[t('Edge profile','شكل الحافة'),config.edge==='shiplap'?t('Shiplap','متراكبة'):t('Square','مستقيمة')],[t('Surface finish','تشطيب السطح'),t('Smooth','أملس')],[t('Grade & performance','الفئة والأداء'),config.grade !== 'recommend' ? 'Type '+config.grade : t('Project-specific. Request the approved datasheet.','بحسب المشروع. اطلب ورقة البيانات المعتمدة.')],[t('Standards & reports','المعايير والتقارير'),t('Ask SPF which test reports cover your grade and application.','اسأل المصنع عن تقارير الاختبار التي تشمل فئة المنتج وتطبيقه.')]];
const table=()=>`<table class="spec-table"><tbody>${specRows().map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
const option=(v,label,current)=>`<option value="${v}" ${v===current?'selected':''}>${label}</option>`;
function liveVolume() {
  return `<div class="dimension-line"><span>${estimateText('volume')}</span><bdi dir="ltr" data-volume>${totalsFor([{config,quantity:config.quantity}])[2]}</bdi></div>`;
}
function areaRow(first=false) {
  return `<div class="estimate-line">
    <input ${first?'id="board-area"':''} data-area aria-label="${t('Area to cover (m²)', 'المساحة المطلوبة (م²)')}" type="number" inputmode="decimal" min="0.01" max="7499.25" step="0.01" placeholder="100">
    ${first?'':`<button type="button" data-drop-area aria-label="${t('Remove item','احذف الصنف')}">×</button>`}
  </div>`;
}
function areaCalculator() {
  return `<div class="area-estimate">
    <label class="field-label" for="board-area">${t('Area to cover (m²)', 'المساحة المطلوبة (م²)')}</label>
    <div data-areas>${areaRow(true)}</div>
    <button class="text-link" type="button" data-more-area>+ ${estimateText('more')}</button>
    <label class="field-label" for="cutting">${estimateText('waste')}</label>
    <div class="area-entry">
      <input id="cutting" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0">
      <button type="button" class="btn btn-light" data-calculate>${t('Calculate boards','احسب الألواح')}</button>
    </div>
    <p class="small">${estimateText('rule')}</p>
    <p class="small" id="area-result" role="status"></p>
  </div>`;
}

function estimateBoards(areas, allowance) {
  // Hundredths of a square metre and hundredths of a percent avoid rounding up an exact multiple.
  const hundredths = areas.reduce((sum,value)=>sum+Math.round(value*100),0);
  const boards = Math.ceil(hundredths*(10000+Math.round(allowance*100))/750000);
  return {area:hundredths/100,boards};
}
document.addEventListener('click',event=>{
  const box = event.target.closest('.area-estimate');
  if (!box) return;
  const result = box.querySelector('#area-result');
  const rows = box.querySelector('[data-areas]');
  if (event.target.closest('[data-more-area]')) {
    rows.insertAdjacentHTML('beforeend',areaRow());
    rows.lastElementChild.querySelector('input').focus();
    result.textContent='';
  } else if (event.target.closest('[data-drop-area]')) {
    event.target.closest('.estimate-line').remove();
    box.querySelector('[data-more-area]').focus();
    result.textContent='';
  } else if (event.target.closest('[data-calculate]')) {
    const areas = [...rows.querySelectorAll('[data-area]')];
    const waste = box.querySelector('#cutting');
    for (const input of areas) {
      input.required=true;
      if (!input.reportValidity()) return;
    }
    if (!waste.reportValidity()) return;
    const {area,boards}=estimateBoards(areas.map(el=>el.valueAsNumber),waste.valueAsNumber||0);
    if (boards>9999) { result.textContent=estimateText('limit'); return; }
    document.querySelector('[data-config=quantity]').value=boards;
    config.quantity=boards;
    sync();
    result.textContent=estimateText('net')+' '+area.toLocaleString(lang)+' '+t('m²','م²')+' · '+boards.toLocaleString(lang)+' '+t('boards','لوحًا');
  }
});
document.addEventListener('input',event=>{
  if (event.target.id==='quantity' && event.target.validity.valid) { config.quantity=event.target.valueAsNumber; sync(); }
  if (event.target.matches('#quantity,#sample-count,[data-area],#cutting')) {
    const result=document.getElementById('area-result');
    if(result) result.textContent='';
  }
});

function inspectButton(){return `<button class="btn btn-light" data-inspect>${inspect?t('Exit 360° view','إنهاء عرض 360°'):t('Inspect in 360°','فحص بزاوية 360°')}</button>`}
function controls(compact=false){return `<div class="config-fields">${boardChoices()}<div class="select-row"><div><label class="field-label" for="thickness">${t('Thickness','السماكة')}</label><select id="thickness" data-config="thickness">${thicknesses.map(v=>option(v,`${v} ${t('mm','مم')}`,config.thickness)).join('')}</select></div><div><label class="field-label" for="quantity">${t('Number of boards','عدد الألواح')}</label><input id="quantity" data-config="quantity" required type="number" inputmode="numeric" min="1" max="9999" step="1" value="${config.quantity}"></div></div><div class="board-section">${boardSection()}</div><p class="note">${t('Smooth finish','تشطيب أملس')}</p>${compact?'':`<div><span class="field-label">${t('Edge profile','شكل الحافة')}</span><div class="segmented">${['shiplap','square'].map(v=>`<button data-edge="${v}" aria-pressed="${config.edge===v}">${v==='shiplap'?t('Shiplap','متراكبة'):t('Square','مستقيمة')}</button>`).join('')}</div></div>`}</div>${areaCalculator()}<div class="dimension-line"><span>${t('Nominal coverage','التغطية الاسمية')}</span><span data-coverage>${(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('m² nominal','م² اسميًا')}</span></div>${liveVolume()}<div class="actions"><button class="btn btn-primary" data-add>${t('Add to quote','أضف إلى طلب السعر')}${icon()}</button>${compact ? inspectButton() : ''}${downloadButton('single')}</div><p class="inspection-note">${t('Drag the board in 360° view. Prices and availability are confirmed by the sales team.','اسحب اللوح في عرض 360°. يُؤكد فريق المبيعات الأسعار والتوفر.')}</p><details class="technical-details"><summary>${t('Dimensions & technical details','الأبعاد والتفاصيل الفنية')}</summary>${table()}<p class="note">${nominalNote()}</p></details>`}
const profilePdf='assets/stayromax-xps-profile.pdf';
function profileLink(){
  return `<a href="${profilePdf}" target="_blank" rel="noopener">${t('Company Profile','الملف التعريفي')} (PDF)</a>`;
}
function profileSection(compact=false){
  const title=t('Company Profile','الملف التعريفي للشركة');
  const metadata=`<small>${t('English and Arabic · 22 pages','العربية والإنجليزية · 22 صفحة')} · <bdi dir="ltr">PDF · 13.3 MB</bdi></small><small class="profile-scope">${t("This PDF uses the former company name. Insulation boards are supplied smooth only. The rough finish is exclusive to Type 13 block inserts.", "يحمل الملف اسم الشركة السابق. تتوفر ألواح العزل بسطح أملس فقط، ويقتصر السطح الخشن على حشوات البلوك من النوع 13.")}</small>`;
  const actions=`<div class="profile-actions">
    <a class="btn" href="${profilePdf}" target="_blank" rel="noopener">${compact?t('View profile','عرض الملف'):t('View Company Profile','عرض الملف التعريفي')} <span aria-hidden="true">↗</span></a>
    <a href="${profilePdf}" download>${t('Download PDF','تحميل PDF')} <span aria-hidden="true">↓</span></a>
  </div>`;
  if(compact) return `<section class="profile-row" id="company-profile" aria-labelledby="profile-title">
    <img src="assets/images/company-profile.webp" width="596" height="842" alt=""><div><h2 id="profile-title">${t('Corporate documents','وثائق الشركة')}</h2>
    <h3>${title}</h3>${metadata}<details><summary>${t('Preview pages','معاينة الصفحات')}</summary><div class="library-pages"><img loading="lazy" src="assets/images/company-profile.webp" alt="${title}"><img loading="lazy" src="assets/images/profile-contents.webp" alt="${t('Contents','المحتويات')}"></div></details></div>${actions}
  </section>`;
  return `<section class="company-profile" id="company-profile" aria-labelledby="profile-title">
    <div>
      <strong>${title}</strong>
      <h2 id="profile-title">${t('Discover STAYROMAX XPS','تعرّف على ستايروماكس XPS')}</h2>
      <p>${t('Explore our Dammam factory, compare XPS grades and see how our boards are used in projects across Saudi Arabia.','تعرّف على مصنعنا في الدمام، وقارن بين فئات ألواح العزل XPS، واطّلع على استخداماتها في مشاريعنا في أنحاء المملكة العربية السعودية.')}</p>
      ${actions}${metadata}
    </div>
    <a class="profile-book" href="${profilePdf}" target="_blank" rel="noopener" aria-label="${t('Open Company Profile (PDF)','فتح الملف التعريفي للشركة (PDF)')}">
      <img src="assets/images/profile-contents.webp" alt="" width="596" height="842" loading="lazy">
      <img src="assets/images/company-profile.webp" alt="" width="596" height="842" loading="lazy">
    </a>
  </section>`;
}
const basketLabel = total => t('Open quotation basket','افتح سلة طلب السعر') + ' · ' + total;
function header(){return `<div class="header-inner"><a class="brand" href="index.html"><img src="${assets.logo}" alt="STAYROMAX" width="151" height="43"><span>${t('XPS','XPS')}<br>${t('INSULATION','عزل حراري')}</span></a><nav class="nav" aria-label="${t('Main navigation','التنقل الرئيسي')}">${link('products')}${link('solutions')}${link('applications')}<details class="nav-details"><summary>${t('Company','الشركة')}</summary><div class="nav-pop">${['about','manufacturing','quality','projects','careers','contact'].map(k=>link(k)+(k==='about'?profileLink():'')).join('')}</div></details>${link('resources')}${link('quote',t('Request a quote','طلب عرض سعر'),'nav-quote')}</nav><div class="header-tools">${languageMenu()}<button class="basket-button" data-open-cart aria-label="${basketLabel(cart.reduce((s,c)=>s+c.quantity,0))}">${icon('cart')}<span class="count" data-count>${cart.reduce((s,c)=>s+c.quantity,0)}</span></button><button class="menu-button" data-menu aria-controls="mobile-navigation" aria-label="${t('Open navigation menu','افتح قائمة التنقل')}" aria-expanded="false">${icon('menu')}</button></div></div><nav class="mobile-panel" id="mobile-navigation" aria-label="${t('Mobile navigation','قائمة الجوال')}">${Object.keys(names).filter(k=>!['product','cart','home','terms','privacy'].includes(k)).map(k=>link(k)+(k==='about'?profileLink():'')).join('')}</nav>`}
const factoryMap = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Second Industrial City, Dammam, Saudi Arabia');
function factoryAddress() {
  return `<address class="spf-address">${t('Second Industrial City, Dammam, Saudi Arabia','المدينة الصناعية الثانية، الدمام، المملكة العربية السعودية')}
    <a href="${factoryMap}" target="_blank" rel="noopener noreferrer">${t('View industrial area on Google Maps','عرض المنطقة الصناعية على خرائط جوجل')} <span aria-hidden="true">↗</span></a></address>`;
}
function footer() {
  const column = (title, pages) => `<nav class="spf-links" aria-label="${title}">
    <h2>${title}</h2>${pages.map(page => link(page)).join('')}
  </nav>`;
  return `<div class="wrap">
    <div class="spf-columns">
      <div class="spf-brand">
        <a href="index.html"><img src="${assets.logo}" alt="STAYROMAX" width="151" height="43"></a>
        <p>${t('STAYROMAX is a product brand of SPF Company Limited, a member of Yousef M. Al-Dossary & Sons Holding Group Co.','ستايروماكس علامة تجارية لمنتجات SPF Company Limited، إحدى شركات مجموعة يوسف محمد الدوسري وأولاده القابضة.')}</p>
        <a class="spf-profile" href="${profilePdf}" download>${icon('download')}<span>${t('Company Profile','الملف التعريفي')} <bdi dir="ltr">PDF · 13.3 MB</bdi></span></a>
      </div>
      ${column(t('Explore','استكشف'), ['products','solutions','applications','resources','quote'])}
      ${column(t('Company','الشركة'), ['about','manufacturing','quality','projects','careers'])}
      <section class="spf-contact">
        <h2>${link('contact',t('Contact the XPS team','تواصل مع فريق XPS'))}</h2>
        <div class="spf-channels"><a href="tel:+${SALES_WHATSAPP}"><bdi dir="ltr">${XPS_MOBILE}</bdi></a>
        <a href="https://wa.me/${SALES_WHATSAPP}" target="_blank" rel="noopener noreferrer">${t('WhatsApp','واتساب')} <span aria-hidden="true">↗</span></a></div>
        <a href="mailto:${XPS_EMAIL}"><bdi dir="ltr">${XPS_EMAIL}</bdi></a>
        ${factoryAddress()}
      </section>
    </div>
    <div class="spf-legal"><bdi dir="ltr">© ${new Date().getFullYear()} SPF Company Limited</bdi>
      <div>${link('privacy')}${link('terms')}</div>
    </div>
  </div>`;
}

function applicationContent(){const d={roof:{title:t('The envelope, layer by layer.','الغلاف، طبقةً بعد طبقة.'),p:t('The blue STAYROMAX XPS boards sit above the waterproofing membrane and below the separation layer.','تقع ألواح ستايروماكس XPS الزرقاء فوق غشاء العزل المائي وتحت طبقة الفصل.'),layers:[t('Protective finish / ballast','طبقة الحماية / الحصى'),t('Separation layer','طبقة الفصل'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Waterproofing membrane','غشاء العزل المائي'),t('Structural roof slab','البلاطة الإنشائية')]},wall:{title:t('XPS in a cavity wall','عزل الجدار المزدوج بألواح XPS'),p:t('The blue boards line the inner wall. A drainage cavity separates them from the outer masonry.','تغطي الألواح الزرقاء الجدار الداخلي، ويفصلها عن الجدار الخارجي فراغ لتصريف المياه.'),layers:[t('Outer masonry leaf','الطبقة الخارجية للمباني'),t('Drainage cavity','تجويف التصريف'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Inner structural wall','الجدار الداخلي')]},floor:{title:t('XPS beneath the floor','عزل الأرضيات بألواح XPS'),p:t('The blue boards sit beneath the screed and above the moisture barrier. Check the design loads when selecting a grade.','تقع الألواح الزرقاء تحت طبقة التسوية وفوق حاجز الرطوبة. راجع الأحمال التصميمية عند اختيار فئة العزل.'),layers:[t('Floor finish','تشطيب الأرضية'),t('Screed / load distribution layer','طبقة التسوية وتوزيع الأحمال'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Moisture protection','حاجز الرطوبة'),t('Structural slab','البلاطة الإنشائية')]},foundation:{title:t('Performance below grade.','الأداء تحت مستوى الأرض.'),p:t('Explore insulation on a foundation wall. Load, moisture and waterproofing details must be reviewed for each project.','استكشف العزل على جدار أساس. يجب مراجعة الأحمال والرطوبة وتفاصيل العزل المائي لكل مشروع.'),layers:[t('Protection / drainage layer','طبقة الحماية والتصريف'),t('STAYROMAX XPS insulation','عزل ستايروماكس XPS'),t('Waterproofing membrane','غشاء العزل المائي'),t('Structural foundation wall','جدار الأساس الإنشائي')]},specialized:{title:t('Engineered forms for difficult conditions.','أشكال هندسية للظروف الصعبة.'),p:t('Void formers, lift-pit fill, block inserts and custom shapes use the same XPS platform in project-specific geometries. Geometry and load requirements are reviewed per application.','تستخدم حشوات الفراغات وملء حفر المصاعد وإدخالات البلوك والأشكال المخصصة المنصة نفسها من XPS بأشكال خاصة بكل مشروع. تُراجع الأبعاد ومتطلبات الأحمال لكل تطبيق.'),layers:[t('Project-specific finish or protection','حماية أو تشطيب حسب المشروع'),t('STAYROMAX XPS engineered shape','شكل هندسي من ستايروماكس XPS'),t('Supporting structure or void','الإنشاء الداعم أو الفراغ')]}};const a=d[application];const tabs=`<div class="application-tabs" aria-label="${t('Application assembly','تركيب التطبيق')}">${[['roof','Inverted roof','السقف المقلوب'],['wall','Cavity wall','الجدار المزدوج'],['floor','Floor','الأرضية'],['foundation','Foundation','الأساسات'],['specialized','Specialized','متخصصة']].map(([v,en,ar])=>`<button data-application="${v}" aria-pressed="${v===application}">${t(en,ar)}</button>`).join('')}</div>`;if(route==="applications")return assemblyDetail(a,tabs);return `<h2>${a.title}</h2><p>${a.p}</p>${tabs}<ol class="assembly-list" data-assembly="${application}">${a.layers.map(x=>`<li>${x}</li>`).join('')}</ol><p class="note">${t('Illustrative assembly, not a construction detail. Consult the project designer and current technical documentation.','تركيب توضيحي وليس تفصيلًا تنفيذيًا. يُرجى الرجوع إلى مصمم المشروع والوثائق الفنية الحالية.')}</p>${route==='home'?`<a class="text-link" data-configure-use href="#configure">${t('Configure for this application','حدّد مواصفات اللوح لهذا التطبيق')}${icon()}</a>`:`<a class="text-link" data-configure-use href="${pagePath('product',lang).slice(1)}">${t('Configure for this application','حدّد مواصفات اللوح لهذا التطبيق')}${icon()}</a>`}`}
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
  return `<article class="grade-card"><div class="grade-head"><h3>Type ${g.id}</h3><strong dir="ltr">${g.compressive} kPa</strong></div><p class="small">${t('Compressive resistance at 10% deformation', 'مقاومة الانضغاط عند تشوه 10%')}</p><dl class="grade-facts"><div><dt>${t('Density', 'الكثافة')}</dt><dd dir="ltr">${g.density} kg/m³</dd></div><div><dt>${t('Flexural strength', 'مقاومة الانحناء')}</dt><dd dir="ltr">${g.flexural} kPa</dd></div><div><dt>${t("Minimum thermal resistance at 25.4 mm, mean temperature 24°C", "الحد الأدنى للمقاومة الحرارية عند سماكة 25.4 مم ومتوسط حرارة 24°م")}</dt><dd dir="ltr">0.88 K·m²/W</dd></div></dl></article>`;
}
function gradeTable() {
  const rows = [
    [t('Compressive resistance @ 10% deformation', 'مقاومة الانضغاط عند تشوه 10%'), 'kPa', g => g.compressive, 'D1621'],
    [t('Density', 'الكثافة'), 'kg/m³', g => g.density, 'D1622'],
    [t('Flexural strength', 'مقاومة الانحناء'), 'kPa', g => g.flexural, 'C203'],
    [t("Minimum thermal resistance at 25.4 mm, mean temperature 24°C", "الحد الأدنى للمقاومة الحرارية عند سماكة 25.4 مم ومتوسط حرارة 24°م"), 'K·m²/W', () => '0.88', 'C518'],
    [t("Water absorption by total immersion", "امتصاص الماء بالغمر الكامل"), '% vol', () => '0.3', 'C272'],
    [t('Oxygen index, min.', 'مؤشر الأكسجين، الأدنى'), '% vol', () => '≥24', 'D2863'],
  ];
  return `<p class="compare-hint">${t('Scroll sideways to compare all four grades.', 'مرّر الجدول أفقيًا لمقارنة الفئات الأربع.')}</p><div class="table-scroll" role="region" aria-labelledby="compare-title" tabindex="0"><table class="spec-table grade-table"><thead><tr><th scope="col">${t('Property', 'الخاصية')}</th><th scope="col">${t('Unit', 'الوحدة')}</th>${productGrades.map(g => `<th scope="col">Type ${g.id}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, unit, value, method]) => `<tr><th scope="row">${label}<small class="test-ref" dir="ltr">ASTM ${method}</small></th><td><bdi dir="ltr">${unit}</bdi></td>${productGrades.map(g => `<td><bdi dir="ltr">${value(g)}</bdi></td>`).join('')}</tr>`).join('')}<tr><th scope="row">${t("Surface burning characteristics", "خصائص الاحتراق السطحي")}<small class="test-ref" dir="ltr">ASTM E84 / UL 723</small></th><td colspan="5">${t("Check the report for the tested grade, thickness and mounting. These results do not establish the fire resistance of a building assembly.", "راجع التقرير لمعرفة الفئة والسماكة وطريقة التثبيت المختبرة. لا تحدد النتائج مقاومة نظام البناء للحريق.")} ${documentLink('reports',t('Request test reports','اطلب تقارير الاختبار'))}</td></tr></tbody></table></div>`;
}
function gradeSelector() {
  return `<div class="selector-panel"><div class="select-row"><div><label class="field-label" for="selector-application">${t('Application', 'التطبيق')}</label><select id="selector-application">${[['roof', 'Roof', 'السقف'], ['wall', 'Wall', 'الجدار'], ['floor', 'Floor', 'الأرضية'], ['foundation', 'Foundation', 'الأساسات'], ['specialized', 'Specialized', 'متخصصة']].map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div><div><label class="field-label" for="selector-load">${t('Load condition', 'حالة الحمل')}</label><select id="selector-load"><option value="">${guideText('loadChoice')}</option>${loadLevels.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div></div><div id="selector-result" class="selector-result" aria-live="polite"></div></div>`;
}
function updateSelector() {
  const load = document.getElementById('selector-load');
  const app = document.getElementById('selector-application');
  const result = document.getElementById('selector-result');
  if (!app || !load || !result) { return; }
  application=app.value;
  load.disabled=application==='specialized';
  if(load.disabled){
    result.innerHTML=`<p>${projectChecks('specialized')[1]}</p><a class="btn btn-primary" href="${pagePath('quote',lang)}?product=shapes&application=specialized">${t('Discuss this application','استفسر عن هذا التطبيق')}${icon()}</a>`;
    return;
  }
  const entry = loadLevels.find(l => l[0] === load.value);
  if(!entry) {
    result.innerHTML=`<p>${t('SPF will review your project requirements before suggesting a grade.', 'يراجع المصنع متطلبات مشروعك قبل اقتراح الفئة المناسبة.')}</p>
      <a class="text-link" href="${applicationQuoteLink()}">${t('Request a grade review', 'اطلب مراجعة الفئة')}${icon()}</a>`;
    return;
  }
  const g = productGrades.find(x => x.id === entry[3]);
  const review = new URLSearchParams({product: 'xps-board', application: app.value, grade: g.id, load: entry[0]});
  result.innerHTML = `<div class="selector-grade">
    <div><span class="field-label">${t('Indicative grade', 'الفئة المقترحة')}</span><strong dir="ltr">Type ${g.id}</strong></div>
    <div><span class="field-label">${t('At 10% deformation', 'عند تشوّه 10٪')}</span><strong dir="ltr">${g.compressive} kPa</strong></div>
    </div>
    <p class="note">${t('This value is not a long-term design load. Ask SPF to review the assembly, supports and load duration before specifying a grade.', 'لا تمثّل هذه القيمة حمل التصميم طويل الأمد. اطلب من المصنع مراجعة طبقات التركيب وظروف الارتكاز ومدة الحمل قبل اعتماد الفئة.')}</p>
    <a class="btn btn-primary" href="${pagePath('quote', lang).slice(1)}?${review}">${t('Request a grade review', 'اطلب مراجعة الفئة')}${icon()}</a>`;
}
const solutionsCss = '.grade-section{margin-top:64px;padding-top:44px;border-top:1px solid var(--line)}.grade-section>h2{font-size:clamp(24px,3vw,34px)}.grade-section>p{margin-top:14px;color:var(--muted);max-width:70ch}.grade-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:28px}.grade-card{background:#fff;border:1px solid var(--line);border-radius:8px;padding:22px}.grade-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.grade-head h3{font-size:16px}.grade-head strong{font-size:22px;font-weight:600;color:#00637f}.grade-card>p{margin-top:6px;color:var(--muted)}.grade-facts{display:grid;gap:10px;margin:18px 0 0;padding-top:14px;border-top:1px solid var(--line)}.grade-facts div{display:flex;justify-content:space-between;gap:12px;font-size:13px}.grade-facts dt{color:var(--muted)}.grade-facts dd{margin:0;font-weight:600}.table-scroll{overflow-x:auto;margin-top:26px}.grade-table{min-width:640px}.grade-table th,.grade-table td{text-align:start;padding:12px 14px;font-size:13px;border-bottom:1px solid var(--line)}.grade-table thead th{font-size:12px;color:var(--muted)}.grade-table tbody th{font-weight:500}.selector-result{margin-top:22px;padding:20px;background:#e5f6fa;border-radius:8px}.selector-grade{display:grid;grid-template-columns:1fr 1fr;gap:12px}.selector-grade>div{display:grid;grid-template-rows:1fr auto}.selector-grade>div+div{border-inline-start:1px solid #a6bac1;padding-inline-start:14px}.selector-grade strong{font-size:clamp(18px,4vw,24px);text-align:match-parent}.selector-result .note{margin:16px 0;font-size:13px!important}.selector-result .btn{min-height:46px}@media(max-width:600px){.grade-grid{grid-template-columns:1fr}}';
const guideCopy = {
  heatCheck:['Share the target thermal resistance and the available insulation depth.','أرسل المقاومة الحرارية المطلوبة والسماكة المتاحة للعزل.','مطلوبہ حرارتی مزاحمت اور موصلیت کی دستیاب موٹائی بتائیں۔','आवश्यक तापीय प्रतिरोध और इन्सुलेशन के लिए उपलब्ध मोटाई बताएँ।'],
  loadChoice:['Select a load condition','اختر حالة الحمل','بوجھ کی حالت منتخب کریں','भार की स्थिति चुनें'],
 "heading": [
  "What does your project need?",
  "ما الذي يحتاجه مشروعك؟",
  "آپ کے منصوبے کی کیا ضرورت ہے؟",
  "आपकी परियोजना की क्या ज़रूरत है?"
 ],
 "lead": [
  "Choose a design challenge to see what to check before specifying XPS.",
  "اختر تحديًا تصميميًا لمعرفة ما يجب مراجعته قبل تحديد مواصفات العزل.",
  "XPS کی تفصیلات طے کرنے سے پہلے جانچ کے نکات دیکھنے کے لیے مسئلہ منتخب کریں۔",
  "XPS तय करने से पहले क्या जाँचना है, यह जानने के लिए अपनी चुनौती चुनें।"
 ],
 "heat": [
  "Heat transfer",
  "انتقال الحرارة",
  "حرارت کی منتقلی",
  "ऊष्मा का स्थानांतरण"
 ],
 "hot": [
  "How much insulation will fit?",
  "ما سماكة العزل المتاحة؟",
  "موصلیت کے لیے کتنی جگہ ہے؟",
  "इन्सुलेशन के लिए कितनी जगह है?"
 ],
 "hotText": [
  "Start with the thermal resistance your designer requires. Compare it with the space available for insulation and check the value for the selected thickness.",
  "ابدأ بالمقاومة الحرارية التي يحددها المصمم. قارنها بالحيز المتاح للعزل وتحقق من قيمة المقاومة عند السماكة المختارة.",
  "مطلوبہ حرارتی مزاحمت اور دستیاب جگہ کا موازنہ کریں۔ منتخب موٹائی کی قدر ڈیزائنر سے چیک کریں۔",
  "डिज़ाइनर से आवश्यक तापीय प्रतिरोध जानें। उपलब्ध जगह से इसकी तुलना करें और चुनी हुई मोटाई का मान जाँचें।"
 ],
 "wet": [
  "Moisture exposure",
  "التعرض للرطوبة",
  "نمی کا سامنا",
  "नमी का असर"
 ],
 "wetQ": [
  "Where will water drain?",
  "كيف ستُصرّف المياه؟",
  "پانی کہاں سے نکلے گا؟",
  "पानी कहाँ से निकलेगा?"
 ],
 "wetText": [
  "In an inverted roof, XPS sits above the waterproofing membrane. Its closed cells limit water absorption. Review the drainage path and membrane separately.",
  "على السطح المقلوب توضع ألواح العزل فوق غشاء العزل المائي. تحد الخلايا المغلقة من امتصاص الماء. راجع مسار التصريف والغشاء كلًا على حدة.",
  "الٹی چھت میں XPS واٹر پروف جھلی کے اوپر ہوتا ہے۔ بند خلیے پانی کا جذب محدود کرتے ہیں۔ نکاسی اور جھلی کا الگ جائزہ لیں۔",
  "उलटी छत में XPS जलरोधी झिल्ली के ऊपर रहता है। बंद कोशिकाएँ पानी का अवशोषण सीमित करती हैं। निकासी और झिल्ली की अलग जाँच करें।"
 ],
 "load": [
  "Compressive loads",
  "أحمال الضغط",
  "دباؤ کے بوجھ",
  "दबाव भार"
 ],
 "loadQ": [
  "How is the load applied?",
  "كيف يتوزع الحمل؟",
  "بوجھ کیسے لگتا ہے؟",
  "भार कैसे लगता है?"
 ],
 "loadText": [
  "Identify permanent loads and concentrated loads such as wheels or equipment feet. The published resistance at 10% deformation is a test value, not an allowable long-term load.",
  "حدّد الأحمال الدائمة والمركزة مثل العجلات وقواعد المعدات. المقاومة عند تشوه 10٪ قيمة اختبار وليست حملاً مسموحًا به طويل الأمد.",
  "مستقل اور یکجا بوجھ جیسے پہیوں یا مشین کی بنیاد کا وزن بتائیں۔ 10٪ تبدیلی پر مزاحمت آزمائشی قدر ہے، طویل مدتی قابل اجازت بوجھ نہیں۔",
  "स्थायी भार और पहियों या मशीन के पैरों जैसे केंद्रित भार पहचानें। 10% विकृति पर प्रतिरोध एक परीक्षण मान है, अनुमत दीर्घकालिक भार नहीं।"
 ],
 "soil": [
  "Below-grade insulation",
  "العزل تحت الأرض",
  "زیر زمین موصلیت",
  "भूमि के नीचे इन्सुलेशन"
 ],
 "soilQ": [
  "What surrounds the foundation?",
  "ما الظروف المحيطة بالأساسات؟",
  "بنیاد کے گرد کیا حالات ہیں؟",
  "नींव के आसपास कैसी स्थितियाँ हैं?"
 ],
 "soilText": [
  "Review soil contact, groundwater and the depth of the insulation with the project designer. Mark where the insulation meets the waterproofing and protection layers.",
  "راجع مع المصمم ملامسة التربة والمياه الجوفية وعمق العزل. حدّد مواضع التقاء العزل الحراري بالعزل المائي وطبقات الحماية.",
  "مٹی، زیر زمین پانی اور موصلیت کی گہرائی کا ڈیزائنر کے ساتھ جائزہ لیں۔ حفاظتی تہوں اور واٹر پروفنگ کے جوڑ دکھائیں۔",
  "डिज़ाइनर के साथ मिट्टी, भूजल और इन्सुलेशन की गहराई की समीक्षा करें। जलरोधी और सुरक्षा परतों से मिलने वाले स्थान दिखाएँ।"
 ],
 "bridge": [
  "Thermal bridges",
  "الجسور الحرارية",
  "حرارتی پل",
  "थर्मल ब्रिज"
 ],
 "bridgeQ": [
  "Where could insulation be interrupted?",
  "أين قد تنقطع طبقة العزل؟",
  "موصلیت میں کہاں خلا آ سکتا ہے؟",
  "इन्सुलेशन कहाँ टूट सकता है?"
 ],
 "bridgeText": [
  "Trace the insulation across slab edges, openings and wall junctions. A shiplap edge overlaps adjacent boards. Junctions and penetrations still need their own details.",
  "تتبّع العزل عند حواف البلاطات والفتحات والتقاء الجدران. تتداخل حواف الألواح المتراكبة، وتحتاج الوصلات والاختراقات إلى تفاصيل خاصة.",
  "سلیب کے کناروں، کھڑکیوں اور دیواروں کے جوڑوں پر موصلیت دیکھیں۔ اوورلیپ کنارے ملتے ہیں مگر جوڑوں اور سوراخوں کی الگ تفصیل درکار ہے۔",
  "स्लैब के किनारों, खुली जगहों और दीवार के जोड़ों पर इन्सुलेशन की निरंतरता जाँचें। शिपलैप किनारे एक दूसरे पर चढ़ते हैं। जोड़ों और छेदों का अलग विवरण दें।"
 ],
 "custom": [
  "Custom shapes and inserts",
  "الأشكال الخاصة وحشوات البلوك",
  "خصوصی شکلیں اور انسرٹ",
  "विशेष आकार और इन्सर्ट"
 ],
 "customQ": [
  "Will the insert fit your block?",
  "هل تناسب الحشوة تجويف البلوك؟",
  "کیا انسرٹ آپ کے بلاک میں آئے گا؟",
  "क्या इन्सर्ट आपके ब्लॉक में फिट होगा?"
 ],
 "customText": [
  "The Type 13 block insert has a rough surface. Insulation boards are smooth. Send the block drawing and cavity dimensions to SPF for a fit review.",
  "لحشوة البلوك من النوع 13 سطح خشن، بينما سطح ألواح العزل أملس. أرسل رسم البلوك وأبعاد التجويف إلى المصنع لمراجعة الملاءمة.",
  "قسم 13 کے انسرٹ کی سطح کھردری ہے۔ موصلیت کے بورڈ ہموار ہیں۔ بلاک کی ڈرائنگ اور خلا کی پیمائش SPF کو بھیجیں۔",
  "प्रकार 13 ब्लॉक इन्सर्ट की सतह खुरदरी होती है। इन्सुलेशन बोर्ड चिकने होते हैं। जाँच के लिए SPF को ब्लॉक का चित्र और खोखले भाग के माप भेजें।"
 ],
 "view": [
  "Explore the assembly",
  "استكشف طبقات التركيب",
  "تہیں دیکھیں",
  "परतें देखें"
 ],
 "app": [
  "Explore building assemblies",
  "استكشف طبقات المبنى",
  "عمارت کی تہیں دیکھیں",
  "भवन की परतें देखें"
 ],
 "tip": [
  "Choose a location, then select a layer to highlight it in the model.",
  "اختر الموضع ثم اختر طبقة لإبرازها في النموذج.",
  "جگہ منتخب کریں، پھر ماڈل میں نمایاں کرنے کے لیے تہہ منتخب کریں۔",
  "स्थान चुनें और मॉडल में किसी परत को उभारने के लिए उसे चुनें।"
 ],
 "compare": [
  "Compare board grades",
  "قارن فئات الألواح",
  "بورڈ گریڈ کا موازنہ کریں",
  "बोर्ड ग्रेड की तुलना करें"
 ]
};
const guideText = key => guideCopy[key][{en:0,ar:1,ur:2,hi:3}[lang]];
const challenges = [
  ['heat','hot','roof','heat','M5 18C1 13 10 11 5 6M12 18C8 13 17 11 12 6M19 18C15 13 24 11 19 6M2 22H22'],
  ['wet','wetQ','roof','water','M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2ZM9 15Q9 18 12 18'],
  ['load','loadQ','floor','load','M4 3V13M1 10L4 13L7 10M12 3V13M9 10L12 13L15 10M20 3V13M17 10L20 13L23 10M2 17H22V21H2Z'],
  ['soil','soilQ','foundation','water','M3 10H8M16 10H21M9 2V17H5V21H19V17H15V2M3 14H5M19 14H21'],
  ['bridge','bridgeQ','wall','heat','M2 5H14V12H10V19H2ZM22 5H17V15H13V19H22Z'],
  ['custom','customQ','specialized','layers','M3 6H9V3H15V6H21V18H15V21H9V18H3ZM7 10H17V14H7Z']
];
let challenge = 0;
function projectChecks(key) {
  return {
    roof:[t('Inverted roof','السقف المقلوب'),t('Share the roof finish, drainage layout and expected foot traffic.','أرفق نوع تشطيب السطح ومخطط التصريف وحركة المشاة المتوقعة.')],
    wall:[t('Cavity wall','الجدار المزدوج'),t('Share a wall section showing the available cavity width, ties and drainage gap.','أرفق مقطع الجدار موضحًا عرض التجويف والروابط وفراغ التصريف.')],
    floor:[t('Insulated floor','الأرضية المعزولة'),t('List the floor finish, equipment weights and any concentrated wheel loads.','حدّد تشطيب الأرضية وأوزان المعدات وأحمال العجلات المركّزة.')],
    foundation:[t('Below grade','العزل تحت الأرض'),t('Include the burial depth, groundwater conditions and waterproofing system.','أرفق عمق الدفن وظروف المياه الجوفية ونظام العزل المائي.')],
    specialized:[t('Custom XPS shapes','أشكال عزل خاصة'),t('Send a dimensioned drawing with the required clearances, quantity and load conditions.','أرسل رسمًا بالأبعاد يوضّح الخلوص المطلوب والكمية وظروف التحميل.')]
  }[key];
}
function challengeDetail() {
  const [key,question,use,mode]=challenges[challenge];
  const check=key==='heat'?guideText('heatCheck'):projectChecks(use)[1];
  const custom=key==='custom';
  const url=pagePath('applications',lang)+'?application='+use+'&view='+mode;
  return `<h2>${guideText(question)}</h2>
    <p>${guideText(key==='heat'?'hotText':key+'Text')}</p>
    <h3>${t('For your project review','لمراجعة مشروعك')}</h3><p>${check}</p>
    <div class="actions">
      <a class="btn btn-primary" href="${custom?pagePath('products',lang)+'?sample=insert':url}">${custom?t('Explore block inserts','استكشف حشوات البلوك'):guideText('view')}${icon()}</a>
      <a class="text-link" href="${custom?pagePath('quote',lang)+'?product=block-insert':'#select-title'}">${custom?t('Request an insert quote','اطلب عرض سعر للحشوة'):t('Find a board grade','اختر فئة اللوح')}${icon()}</a>
    </div>`;
}
function challengesPanel() {
  return `<div class="challenge-guide">
    <div class="challenge-menu">${challenges.map(([key,,,,path],i)=>`<button type="button" data-challenge="${i}" aria-controls="challenge-detail" aria-pressed="${i===challenge}">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>
      ${guideText(key)}${icon()}</button>`).join('')}</div>
    <section id="challenge-detail" aria-live="polite">${challengeDetail()}</section>
  </div>`;
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-challenge]');
  if(!button)return;
  challenge=Number(button.dataset.challenge);
  document.querySelectorAll('[data-challenge]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const panel=document.getElementById('challenge-detail');
  panel.innerHTML=challengeDetail();
  if(application!==challenges[challenge][2])document.getElementById('selector-load').value='';
  document.getElementById('selector-application').value=challenges[challenge][2];
  updateSelector();
  if (innerWidth<=760 && panel.getBoundingClientRect().top>innerHeight*.65) button.scrollIntoView({block:'start'});
});
function assemblyDetail(a,tabs) {
  const [name,checks]=projectChecks(application);
  const custom=application==='specialized';
  return `${tabs}
    <div class="explorer-body">
      <div class="explorer-info">
        <h2>${name}</h2><p>${a.p}</p>
        <ol class="assembly-list" data-assembly="${application}">${a.layers.map(x=>`<li>${x}</li>`).join('')}</ol>
        <div class="actions"><a class="btn btn-primary" data-discuss href="${applicationQuoteLink()}">${t('Discuss this application','استفسر عن هذا التطبيق')}${icon()}</a>
        ${custom?`<a class="text-link" href="${pagePath('products',lang)}?sample=insert">${t('Explore block inserts','استكشف حشوات البلوك')}${icon()}</a>`:`<a class="text-link" data-configure-use href="${pagePath('products',lang)}">${t('Configure for this application','حدّد مواصفات اللوح لهذا التطبيق')}${icon()}</a>`}</div>
      </div>
    </div>
    <div class="assembly-review"><h3>${t('For your project review','لمراجعة مشروعك')}</h3>
      <div><p>${checks}</p><p class="note">${t('Illustrative assembly, not a construction detail. Consult the project designer and current technical documentation.','تركيب توضيحي وليس تفصيلًا تنفيذيًا. يُرجى الرجوع إلى مصمم المشروع والوثائق الفنية الحالية.')}</p></div>
    </div>`;
}
function solutionsPage() {
  styleOnce('solutions-styles', solutionsCss);
  return intro(guideText('heading'),guideText('lead')) + challengesPanel() + `
    <section class="grade-section" aria-labelledby="select-title"><h2 id="select-title">${t('Find an indicative board grade','اختر فئة مبدئية للوح العزل')}</h2><p>${t('Choose the expected load for your application. SPF can review the selection against your project requirements.','اختر الحمل المتوقع لتطبيقك. يمكن للمصنع مراجعة الاختيار وفق متطلبات مشروعك.')}</p>${gradeSelector()}</section>
    <details class="range-spec" id="compare-title" ${location.hash==='#compare-title'?'open':''}><summary>${t('Check technical values by grade','راجع الخصائص الفنية لكل فئة')}</summary>${gradeTable()}<p class="note">${specNote()}</p></details>
    <section class="grade-section" aria-labelledby="docs-title"><h2 id="docs-title">${t('Specification documents','وثائق المواصفات')}</h2>${resourceRows()}</section>`;
}
function useName(key) {
  const use = boardUses[key];
  return use ? t(use[0], use[1]) : t('Other or undecided', 'تطبيق آخر أو غير محدد');
}
function selectionAdvice() {
  const use = boardUses[config.use];
  return use ? t(use[2], use[3]) : t('Describe your application in the quote request so SPF can review the grade.', 'صِف التطبيق في طلب عرض السعر ليراجع المصنع الفئة المناسبة.');
}
function gradeSummary() {
  const grade = productGrades.find(g => g.id === config.grade);
  if (!grade) return t('SPF will review your project requirements before suggesting a grade.', 'يراجع المصنع متطلبات مشروعك قبل اقتراح الفئة المناسبة.');
  return `<span>${t('Density', 'الكثافة')} <bdi dir="ltr">${grade.density} kg/m³</bdi></span>
    <span>${t('Flexural strength', 'مقاومة الانحناء')} <bdi dir="ltr">${grade.flexural} kPa</bdi></span>`;
}
function boardChoices() {
  return `<div>
    <label class="field-label" for="board-use">${t('Application', 'التطبيق')}</label>
    <select id="board-use" data-config="use">${['', ...Object.keys(boardUses)].map(key => option(key, useName(key), config.use)).join('')}</select>
    <p class="use-guide" role="status">${selectionAdvice()}</p>
  </div>
  <div role="group" aria-labelledby="grade-label">
    <div class="grade-heading"><strong id="grade-label">${t('Product grade', 'فئة المنتج')}</strong>
    <button data-grade="recommend" aria-pressed="${config.grade === 'recommend'}">${t('Ask SPF to advise', 'اطلب توصية المصنع')}</button></div>
    <div class="grade-options">${productGrades.map(g => `<button data-grade="${g.id}" aria-pressed="${config.grade === g.id}">
      <bdi dir="ltr">Type ${g.id}</bdi><strong dir="ltr">${g.compressive} kPa</strong></button>`).join('')}</div>
    <div class="grade-summary" role="status">${gradeSummary()}</div>
    <p class="test-basis">${t('Compressive resistance at 10% deformation. These values do not indicate allowable long-term loads.', 'مقاومة الانضغاط عند تشوّه 10٪. لا تعبّر هذه القيم عن الأحمال المسموح بها على المدى الطويل.')}
    <a href="solutions.html#compare-title">${t('Compare all grades', 'قارن جميع الفئات')}</a></p>
  </div>`;
}
function boardSection() {
  const height = config.thickness * .16;
  return `<svg viewBox="0 0 216 40" aria-hidden="true">
    <path d="M8 3v34M208 3v34" stroke="#92a7b2" stroke-dasharray="2 2"/>
    <rect x="8" y="${20-height/2}" width="200" height="${height}" fill="#397fb4" stroke="#216496"/>
  </svg><span>${t('Board dimensions', 'أبعاد اللوح')}<strong dir="ltr">1250 × 600 × ${config.thickness} ${t('mm', 'مم')}</strong></span>`;
}
function refreshChoices() {
  const use = document.getElementById('board-use');
  if (!use) return;
  use.value = config.use;
  document.querySelectorAll('[data-grade]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.grade === config.grade)));
  document.querySelector('.grade-summary').innerHTML = gradeSummary();
  document.querySelector('.use-guide').textContent = selectionAdvice();
  const section = document.querySelector('.board-section');
  if (section) section.innerHTML = boardSection();
}

let performanceMode = 'heat';
function performanceControls() {
  const options = [
    ['heat', t('Thermal insulation', 'العزل الحراري'),
      t('The closed cells slow heat transfer through the board.', 'تبطئ الخلايا المغلقة انتقال الحرارة عبر اللوح.')],
    ['water', t('Moisture resistance', 'مقاومة الرطوبة'),
      t('The closed-cell structure limits water absorption.', 'تحدّ بنية الخلايا المغلقة من امتصاص الماء.')],
    ['load', t('Compressive performance', 'مقاومة الانضغاط'),
      t('Choose a grade with your project designer based on the expected loads.', 'اختر الفئة بالتعاون مع مصمم المشروع وفق الأحمال المتوقعة.')]
  ];
  return `<div class="performance-list" role="group" aria-label="${t('Explore performance', 'استكشف الأداء')}">
    ${options.map(([key, title, description]) => `<button type="button" data-performance="${key}" aria-pressed="${performanceMode === key}">
      <strong>${title}</strong><span>${description}</span>
    </button>`).join('')}
  </div><p class="performance-note">${t('Illustrative animations. See the grade comparison for test conditions.', 'رسوم توضيحية. راجع مقارنة الفئات للاطلاع على ظروف الاختبار.')}</p>
  <a class="text-link" href="solutions.html#compare-title">${t('Compare grades', 'قارن الفئات')}${icon()}</a>`;
}

document.addEventListener('click', event => {
  const selected = event.target.closest('[data-performance]');
  if (!selected) return;
  performanceMode = selected.dataset.performance;
  for (const button of selected.parentElement.children) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  dispatch('performance', performanceMode);
});

function home(){return `<section class="story-chapter hero" data-scene="hero"><div class="wrap"><div class="copy"><div class="hero-meta">${t('SPF Company Limited · SAUDI ARABIA','SPF Company Limited · المملكة العربية السعودية')}</div><h1>${t('STAYROMAX XPS','ستايروماكس <bdi>XPS</bdi>')} <span>${t('Engineered for performance.','صُمّم لأداء متميز')}</span></h1><p>${t('Rigid extruded polystyrene insulation designed to meet the thermal and mechanical demands of modern buildings.','عزل حراري من البوليسترين المبثوق الصلب (XPS)، صُمّم لتلبية المتطلبات الحرارية والميكانيكية للمباني الحديثة.')}</p><div class="actions">${btn('products',t('Explore products','استكشف المنتجات'))}${btn('quote',t('Request a quote','طلب عرض سعر'),false)}</div><a class="text-link" href="solutions.html">${t('Explore building applications','استكشف تطبيقات العزل')}${icon()}</a></div></div><div class="hero-bottom wrap"><div class="material-spec"><div><strong>600 × 1250</strong>${t('Nominal dimensions · mm','الأبعاد الاسمية · مم')}</div><div><strong>25–200</strong>${t('Thickness range · mm','نطاق السماكة · مم')}</div><div><strong>${t('XPS','XPS')}</strong>${t('Closed-cell insulation','عزل بخلايا مغلقة')}</div></div><span class="scroll-hint">${t('Scroll to explore the material','مرّر لاستكشاف المادة')}</span></div></section>
<section class="story-chapter chapter-right" data-scene="engineering" id="performance"><div class="wrap"><div class="copy"><h2>${t('How XPS performs','خصائص ألواح XPS')}</h2>${performanceControls()}</div></div></section>
<section class="story-chapter chapter-left" data-scene="cells" id="inside-xps"><div class="wrap"><div class="copy"><h2>${t('Inside the board','داخل اللوح')}</h2><p>${t('An extrusion process forms a rigid board with a fine, closed-cell structure. The cellular material contributes to thermal insulation and resistance to moisture uptake.','تُنتج عملية البثق لوحًا صلبًا ببنية دقيقة من الخلايا المغلقة. تُسهم هذه البنية في العزل الحراري ومقاومة امتصاص الرطوبة.')}</p><p class="note">${t('Illustrative 3D cutaway. Cell shapes and sizes are shown at an enlarged, approximate scale.','مقطع توضيحي ثلاثي الأبعاد يعرض أشكال الخلايا وأحجامها بمقياس مكبّر وتقريبي.')}</p>${link('resources',t('Understand the specifications','تعرّف على المواصفات'),'text-link')}</div></div></section>
<section class="story-chapter chapter-right" data-scene="edges" id="shiplap"><div class="wrap"><div class="copy"><h2>${t('How shiplap edges fit','كيف تتداخل حواف الألواح')}</h2><p>${t('Shiplap edges create an overlapping joint between adjacent boards. Join or separate the two enlarged samples to see how the edges fit.','تُشكّل الحواف المتراكبة وصلة متداخلة بين الألواح المتجاورة. وصّل العيّنتين المكبّرتين أو افصلهما لترى كيف تتداخل الحواف.')}</p><div class="selector-panel"><button type="button" class="btn btn-primary" data-joint>${t("Join boards","وصّل اللوحين")}</button> <button class="text-link" data-macro>${t('Inspect the edge detail','افحص تفاصيل الحافة')}${icon()}</button></div><p class="note">${t('Confirm edge availability with SPF for your selected grade.','تأكد من توفر الحواف للفئة المختارة مع المصنع.')}</p></div></div></section>
<section class="story-chapter chapter-left" data-scene="applications" id="assemblies"><div class="wrap"><div class="copy" id="application-copy">${applicationContent()}</div></div></section>
<section class="story-chapter chapter-right" data-scene="products" id="configure"><div class="wrap"><div class="copy"><h2>${t('Choose your XPS board','اختر لوح العزل لمشروعك')}</h2><div class="selector-panel">${controls(true)}</div></div></div></section>
<section class="factory-section story-chapter" data-scene="manufacturing" id="spf-factory">
  <div class="wrap editorial-grid"><div class="editorial-copy interactive">
    <div class="spf-signature"><strong>SPF</strong><span>${t('SPF Company Limited','SPF Company Limited')}</span></div>
    <h2>${t('Made in<br><span>Saudi Arabia.</span>','صُنع في<br><span>السعودية.</span>')}</h2>
    <p>${t('At our factory in Dammam’s Second Industrial City, we manufacture STAYROMAX XPS insulation boards for roofs, walls, floors and foundations.','في مصنعنا بالمدينة الصناعية الثانية في الدمام، نصنع ألواح ستايروماكس XPS للعزل الحراري للأسطح والجدران والأرضيات والأساسات.')}</p>
    <div class="plant-links">
      ${link('manufacturing',`${t('Explore the factory','استكشف المصنع')}${icon()}`,'text-link')}
      ${link('quality',`${t('Quality &amp; standards','الجودة والمعايير')}${icon()}`,'text-link')}
    </div>
    <small class="route-note">${t('The globe shows illustrative routes from Dammam.','مسارات التصدير من الدمام على الكرة الأرضية توضيحية.')}</small>
    <figure class="factory-photo">
      <img src="${assets.factory}" srcset="${assets.factorySet}" sizes="(max-width:850px) 100vw, 45vw" loading="lazy" alt="${t('SPF factory in Dammam','SPF Company Limited في الدمام')}">
      <figcaption>${t('Second Industrial City','المدينة الصناعية الثانية')} · ${t('Dammam, Saudi Arabia','الدمام، السعودية')}</figcaption>
    </figure>
  </div><img class="plant-fallback" src="${assets.factory}" srcset="${assets.factorySet}" sizes="(max-width: 850px) 100vw, 45vw" loading="lazy" alt="${t('SPF factory in Dammam','SPF Company Limited في الدمام')}"></div>
</section>
<section class="solid-section story-chapter" data-scene="quality" id="quality-documents">
  <div class="wrap quality-grid">
    <div class="interactive">
      <h2>${t('Check your XPS specification','تحقّق من مواصفات العزل')}</h2>
      <p>${t('Select a document to prepare a request for SPF. Include the grade and where you plan to use the boards.','اختر وثيقة لتجهيز طلب للمصنع، وحدّد الفئة ومكان استخدام الألواح.')}</p>
      ${documentStack()}
    </div>
    <div class="interactive">${resourceRows()}<a class="text-link epd-link" href="quality.html#board-epds">${t("Board EPDs by grade", "الإقرارات البيئية حسب فئة اللوح")}${icon()}</a></div>
  </div>
</section>
<section class="story-chapter final-chapter" data-scene="final"><div class="wrap"><div class="copy"><h2>${t('The right grade.<br>For the right application.','الفئة المناسبة.<br>للتطبيق المناسب.')}</h2><p>${t('From the first specification to the final layer, start with a conversation about your project.','من أول مواصفة إلى آخر طبقة، ابدأ بالحوار حول احتياجات مشروعك.')}</p><div class="actions">${btn('quote',t('Build your quotation','جهّز طلب عرض السعر'))}${btn('resources',t('Technical resources','الموارد الفنية'),false)}</div></div></div></section>`}
const documentRequests = [
  ['tds', 'XPS technical datasheet', 'ورقة البيانات الفنية لألواح XPS',
    'Check the grade, declared properties and revision date.', 'تحقق من الفئة والخصائص المعلنة وتاريخ الإصدار.',
    'Please send the current approved STAYROMAX XPS datasheet for my grade and application, including the revision date.', 'أرجو تزويدي بورقة البيانات الفنية المعتمدة الحالية لألواح ستايروماكس XPS للفئة والتطبيق المحددين، مع تاريخ الإصدار.'],
  ['reports', 'XPS test reports', 'تقارير اختبار ألواح XPS',
    'Review the sample, test method and conditions.', 'راجع العينة وطريقة الاختبار وظروفه.',
    'Please send the relevant STAYROMAX XPS test reports, including sample identification, test methods, conditions and results.', 'أرجو تزويدي بتقارير اختبار ستايروماكس XPS ذات الصلة، مع تحديد العينة وطرق الاختبار وظروفه والنتائج.'],
  ['product', 'Product approvals', 'اعتمادات المنتج',
    'Confirm which approvals cover your XPS grade and use.', 'تحقق من الاعتمادات التي تشمل الفئة والاستخدام المحددين.',
    'Please confirm which approvals apply to my STAYROMAX XPS grade and use. Please include the issued documents, scope and validity dates.', 'أرجو تحديد الاعتمادات المنطبقة على فئة ستايروماكس XPS والاستخدام المطلوب وإرفاق الوثائق الصادرة ونطاقها وتواريخ صلاحيتها.'],
  ['company', 'SPF management systems', 'أنظمة إدارة المصنع',
    'Check the certified site, activities and dates.', 'تحقق من الموقع والأنشطة المشمولة بالشهادة وتواريخ الصلاحية.',
    'Please provide current SPF management system certificates showing the covered sites, activities and validity dates.', 'أرجو تزويدي بشهادات أنظمة الإدارة الحالية للمصنع مع المواقع والأنشطة المشمولة وتواريخ الصلاحية.'],
  ['lab', 'Laboratory accreditation', 'اعتماد المختبر',
    "Request the current scope for the specific test.", "اطلب النطاق الحالي للاختبار المطلوب.",
    'Please confirm the laboratory accreditation status and provide the current scope listing the covered test methods.', 'أرجو تأكيد حالة اعتماد المختبر وتزويدي بنطاق الاعتماد الحالي وطرق الاختبار المشمولة.'],
  ['environment', 'Environmental declarations', 'الإقرارات البيئية',
    'Match the declaration to the product and project requirements.', 'طابق الإقرار مع المنتج ومتطلبات المشروع.',
    'Please share the current environmental declarations applicable to my STAYROMAX XPS grade, including scope and issue dates.', 'أرجو تزويدي بالإقرارات البيئية الحالية المنطبقة على فئة ستايروماكس XPS المطلوبة مع نطاقها وتواريخ إصدارها.']
];
const documentHref = key => (lang !== 'en' ? lang + '-contact' : 'contact.html') + '#/contact?document=' + key + '&amp;lang=' + lang;
const requestedDocument = () => documentRequests.find(row => row[0] === urlParams().get('document'));
function documentLink(key, label) {
  const row = documentRequests.find(item => item[0] === key);
  return `<a class="text-link" href="${documentHref(key)}">${label || t('Prepare request', 'جهّز الطلب')}<span class="sr-only"> — ${t(row[1],row[2])}</span>${icon()}</a>`;
}
function documentStack() {
  const drawings = [
    '<path d="M10 35 46 14l64 13-36 22zM10 35v7l64 14 36-22v-7M74 49v7M10 50l64 14M6 53l7-6m58 20 7-6M51 8l61 12" />',
    '<path d="M30 60V8h60v52M24 60h72M60 8v13M43 21h34v6H43zM41 43h38v7H41zM48 31h24v9H48zM60 50v10M16 16v22m-5-6 5 6 5-6M104 16v22m-5-6 5 6 5-6"/>',
    '<path d="m12 21 48-15 48 15-48 15zM12 32l48 15 48-15M12 43l48 15 48-15M36 14l48 15M60 36v22" />'
  ];
  return `<div class="document-stack" role="group" aria-label="${t('Preview document covers','معاينة أغلفة الوثائق')}">
    ${documentRequests.slice(0,3).map(([key,en,ar],i) => `<button type="button" data-cover="${key}" aria-pressed="${i === 0}" aria-label="${t('Preview ','معاينة ')}${t(en,ar)}">
      <span class="document-paper" aria-hidden="true">
        <img src="${assets.logo}" alt="" loading="lazy">
        <strong>${t(en,ar)}</strong>
        <svg viewBox="0 0 120 70" fill="none" stroke="currentColor" stroke-width="1.4">${drawings[i]}</svg>
        <span class="document-lines"></span>
      </span>
    </button>`).join('')}
    <img class="document-board" src="assets/images/xps-board-preview.webp" loading="lazy" alt="">
  </div>`;
}

function setupDocumentStack() {
  const grid = document.querySelector('#quality-documents .quality-grid');
  if (!grid) return;
  const covers = grid.querySelectorAll('[data-cover]');
  const rows = grid.querySelectorAll('.resource-row');
  function select(index) {
    covers.forEach((cover,i) => cover.setAttribute('aria-pressed',String(i === index)));
    rows.forEach((row,i) => row.classList.toggle('is-previewed',i === index));
  }
  covers.forEach((cover,i) => {
    for (const item of [cover,rows[i]]) {
      item.addEventListener('pointerenter', () => select(i));
      item.addEventListener('focus', () => select(i));
      item.addEventListener('click', () => select(i));
    }
  });
  select(0);
}
function resourceRows() {
  const rows = documentRequests.slice(0, 3).map(([key, en, ar, desc, arabic]) =>
    `<a class="resource-row" href="${documentHref(key)}"><div><h3>${t(en, ar)}</h3><p>${t(desc, arabic)}</p></div>${icon()}</a>`);
  return rows.join('') + `<div class="plant-links">${link('quality', t('Standards & scope','المعايير ونطاقها'), 'text-link')}${link('resources', t('Document library','مكتبة الوثائق'), 'text-link')}${link('projects', t('Project references','مراجع المشاريع'), 'text-link')}</div>`;
}
const intro=(title,desc)=>`<div class="route-top"><div class="breadcrumbs">${link('home')}<span>/</span><span>${n(route)}</span></div><h1>${title}</h1>${desc?`<p class="route-intro">${desc}</p>`:''}</div>`;
function productPage(){return intro(t('Configure your XPS board','حدّد مواصفات لوح العزل'),t('Configure STAYROMAX XPS around your project. The smooth board updates in 3D as you change the thickness.','اضبط مواصفات ستايروماكس XPS بحسب مشروعك. يتغير عرض اللوح الأملس ثلاثي الأبعاد عند تعديل السماكة.'))+`<div class="page-split"><div class="product-visual" aria-label="${t('Interactive 3D XPS board','لوح XPS تفاعلي ثلاثي الأبعاد')}"><p class="note">${t('Illustrative model · nominal dimensions','نموذج توضيحي · أبعاد اسمية')}</p>${boardDrawing()}${inspectButton()}</div><div class="product-detail"><h2>${t('STAYROMAX XPS','ستايروماكس XPS')}</h2><p>${t('Rigid closed-cell extruded polystyrene insulation.','عزل صلب من البوليسترين المبثوق ذي الخلايا المغلقة.')}</p>${controls()}</div></div>`}
function boardDrawing(){
  return `<svg class="board-drawing" viewBox="0 0 520 310" role="img" aria-label="${t('Illustration of stacked STAYROMAX XPS boards','رسم توضيحي لألواح ستايروماكس XPS المتراكبة')}" direction="ltr">
    <path fill="#0b3453" opacity=".11" d="M14 184 331 80 510 165 188 281Z"/>
    ${[48,24,0].map(y=>`<g transform="translate(0 ${y})">
      <path fill="#73a8c0" d="M20 140 184 219 184 238 20 159Z"/>
      <path fill="#97c4d5" d="M184 219 499 112 499 131 184 238Z"/>
      <path fill="#397fb4" stroke="#8fbdd3" d="M20 140 335 35 499 112 184 219Z"/>
      <path fill="#e1f5f8" opacity=".82" d="M20 140 335 35 499 112 184 219Z"/>
      <path fill="none" stroke="#457b98" stroke-width="1.5" d="M20 150 184 229 499 122"/>
      <path fill="none" stroke="#e3f7ff" d="M20 140 184 219 499 112"/>
    </g>`).join('')}
    <text transform="matrix(1 -.335 .9 .43 266 131)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="23" fill="#102f50">STAYROMAX XPS</text>
  </svg>`;
}
function thicknessSlider(){
  const mm=t('mm','مم');
  return `<div class="board-slider">
    <label for="sample-thickness">${t('Board thickness','سماكة اللوح')}</label>
    <output for="sample-thickness" dir="auto">${config.thickness} ${mm}</output>
    <input type="range" id="sample-thickness" min="0" max="${thicknesses.length-1}" step="1" value="${thicknesses.indexOf(config.thickness)}" aria-valuetext="${config.thickness} ${mm}">
    <div class="thickness-scale" aria-hidden="true">${thicknesses.map(v=>`<span>${v}</span>`).join('')}</div>
  </div><small class="availability-note">${t("Confirm the available thickness for your grade with SPF before ordering.", "تأكد من السماكة المتاحة لفئتك مع الشركة قبل الطلب.")}</small>`;
}
document.addEventListener('input',event=>{
  const slider=event.target;
  if (slider.id === 'sample-count' && slider.validity.valid) { config.quantity=slider.valueAsNumber; sync(); }
  if(slider.id!=='sample-thickness')return;
  config.thickness=thicknesses[slider.valueAsNumber];
  const value=config.thickness+' '+t('mm','مم');
  slider.setAttribute('aria-valuetext',value);
  slider.parentElement.querySelector('output').value=value;
  document.querySelectorAll('[data-volume]').forEach(el=>el.textContent=totalsFor([{config,quantity:config.quantity}])[2]);
  save(CONFIG_KEY,config);
  dispatch('config',config);
});
function sampleSettings() {
  return `<div class="sample-settings">
    <div class="sample-edge" role="group" aria-label="${t('Edge profile','شكل الحافة')}">
      <span class="field-label">${t('Edge profile','شكل الحافة')}</span>
      <div class="segmented">${['shiplap','square'].map(edge=>`<button type="button" data-edge="${edge}" aria-pressed="${config.edge===edge}">
        <svg width="29" height="18" viewBox="0 0 29 18" aria-hidden="true"><path d="${edge==='square'?'M1 2h26v14H1Z':'M1 2h26v7h-6v7H1Z'}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
        ${edge==='square'?t('Square','مستقيمة'):t('Shiplap','متراكبة')}</button>`).join('')}</div>
    </div>
    ${thicknessSlider()}
  </div>`;
}
function sampleOrder() {
  return `<div class="config-fields sample-order">
    ${boardChoices()}
    <details class="sample-estimate"><summary>${t('Calculate boards','احسب الألواح')}</summary>${areaCalculator()}</details>
    <div class="select-row">
      <div><label class="field-label" for="sample-count">${t('Number of boards','عدد الألواح')}</label>
        <input type="number" id="sample-count" data-config="quantity" required min="1" max="9999" step="1" value="${config.quantity}"></div>
      <div><span class="field-label">${t('Nominal coverage','التغطية الاسمية')}</span>
        <output for="sample-count" data-coverage>${(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('m² nominal','م² اسميًا')}</output></div>
    </div>
  </div>
  ${liveVolume()}<div class="actions"><button type="button" class="btn btn-primary" data-add>${t('Add to quote','أضف إلى طلب السعر')}${icon()}</button>
    <a class="text-link" href="#product-grades-title">${t('Compare grades','قارن الفئات')} ↓</a>
    ${downloadButton('single')}</div>`;
}
function productStage(insert){
  const name=insert?t('Block insert','حشوة البلوك'):t('Insulation board','لوح العزل');
  const description=insert
    ? t('A shaped XPS insert for a masonry block. Send the block drawing, cavity dimensions and quantity so SPF can review the fit.','حشوة من البوليسترين المبثوق لبلوك البناء. أرسل رسم البلوك وأبعاد التجويف والكمية ليراجع المصنع مدى ملاءمتها.')
    : t('Rigid, closed-cell XPS for roofs, walls, floors and foundations. Choose a grade, thickness and edge for your project.','ألواح عزل صلبة مغلقة الخلايا للأسطح والجدران والأرضيات والأساسات. اختر الفئة والسماكة والحافة المناسبة لمشروعك.');
  const facts=insert?[
    [t('Type','النوع'),'13'],
    [t('Finish','التشطيب'),t('Rough','خشن')],
    [t('Material','المادة'),t('STAYROMAX XPS','ستايروماكس XPS')],
    [t('Profile','الشكل'),t('To suit the block cavity','حسب تجويف البلوك')],
    [t('Sizing','الأبعاد'),t('Reviewed from your drawing','حسب مراجعة الرسم')]
  ]:[
    [t('Board size','المقاس'),t('600 × 1250 mm','600 × 1250 مم')],
    [t('Finish','التشطيب'),t('Smooth','أملس')]
  ];
  return `<div class="range-stage">
    <div class="range-preview">
    <xps-sample kind="${insert?'insert':'board'}">
      <div class="sample-fallback">${insert?'<img src="assets/images/xps-block-insert.webp" width="1280" height="810" alt="">':'<img src="assets/images/xps-board-preview.webp" width="1800" height="1200" alt="">'}</div>
      <canvas tabindex="0" hidden aria-label="${name} · ${t('Drag or use arrow keys to rotate. Home resets the view.','اسحب أو استخدم الأسهم للتدوير. اضغط Home لإعادة العرض.')}"></canvas>
      ${insert?'':`<svg class="sample-guides" hidden aria-hidden="true" direction="ltr" data-unit="${t('mm','مم')}"></svg>`}
      <div class="sample-tools" hidden>
        ${insert?'':`<button data-measure type="button" aria-pressed="false">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 6h18v9H1zM5 6v4m5-4v6m5-6v4"/></svg>
          ${t('Board dimensions','أبعاد اللوح')}</button>`}
        <span><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17C4.9 16.4 2 14.4 2 12c0-2.9 4.5-5.2 10-5.2s10 2.3 10 5.2c0 2.4-2.8 4.3-7 5"/><path d="m17 13.5-3 3.7 4 2.3"/></svg>${t('Drag to rotate','اسحب للتدوير')}</span>
        <button hidden type="button" data-turn="reset" aria-label="${t('Reset view','إعادة العرض')}" title="${t('Reset view','إعادة العرض')}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/></svg></button>
      </div>
    </xps-sample>
    ${insert?'':sampleSettings()}
    </div>
    <div class="range-copy">
      <h2>${name}</h2><p>${description}</p>
      <dl>${facts.map(([k,v])=>`<div><dt>${k}</dt><dd><bdi>${v}</bdi></dd></div>`).join('')}</dl>
      ${insert?`<a class="btn btn-primary" href="quote.html?product=block-insert">${t('Request an insert quote','اطلب عرض سعر للحشوة')}${icon()}</a><p class="note">${t('Confirm the insert profile against your masonry block drawing.','تحقّق من توافق شكل الحشوة مع رسم بلوك البناء.')}</p>`:sampleOrder()}
    </div>
  </div>`;
}
function productsPage(){
  styleOnce('solutions-styles',solutionsCss);
  return `<div class="range-heading">${intro(t('XPS products','منتجات XPS'),'')}
    <div class="range-switch" role="group" aria-label="${n('products')}">
      <button data-sample="board" aria-pressed="${!showInsert}">${t('Insulation board','لوح العزل')}</button>
      <button data-sample="insert" aria-pressed="${showInsert}">${t('Block insert','حشوة البلوك')}</button>
    </div>
  </div>
  <section id="product-result">${productStage(showInsert)}</section>
  <section class="grade-section" aria-labelledby="product-grades-title" ${showInsert?'hidden':''}>
    <h2 id="product-grades-title">${t('Compare board grades','قارن فئات الألواح')}</h2>
    <p>${t('Compressive resistance at 10% deformation, measured to ASTM D 1621.','مقاومة الانضغاط عند تشوّه 10٪ وفق ASTM D 1621.')}</p>
    <div class="grade-grid">${productGrades.map(gradeCard).join('')}</div>
    <details class="range-spec"><summary>${t('Full technical comparison','المقارنة الفنية الكاملة')}</summary>${gradeTable()}<p class="note">${specNote()}</p></details>
    <a class="text-link" href="solutions.html#select-title">${t('Help me choose a grade','ساعدني في اختيار الفئة')}${icon()}</a>
  </section>
  <section class="grade-section" aria-labelledby="insert-title" ${showInsert?'':'hidden'}>
    <h2 id="insert-title">${t('What to include in your drawing','ماذا يتضمن رسم البلوك؟')}</h2>
    <p>${t('Show the outside dimensions, the location of each web and the clear space inside each cavity. Mark any taper or change in depth.','وضّح الأبعاد الخارجية ومواقع الفواصل الداخلية والفراغ المتاح داخل كل تجويف، وحدّد أي ميل أو تغيّر في العمق.')}</p>
    <a class="text-link" href="mailto:info@spf-xps.com?subject=STAYROMAX%20XPS%20block%20insert">${t('Email your drawing to SPF','أرسل الرسم للمصنع بالبريد الإلكتروني')}${icon()}</a>
  </section>`;
}

function applicationQuoteLink() {
  return pagePath('quote', lang).slice(1) + '?product=' + (application==='specialized'?'shapes':'xps-board') + '&application=' + application;
}
function applicationsPage(){return intro(guideText('app'),guideText('tip')) + `<div id="application-copy" class="assembly-explorer">${applicationContent()}</div>`;}
function factoryTour() {
  const views = [
    ['002', t("Inspecting boards on the production line","فحص الألواح على خط الإنتاج")], ['004', t("Packed boards in storage","الألواح المغلّفة في المستودع")], ['005', t("Loading boards for dispatch","تحميل الألواح للشحن")],
    ['000', t('Entrance to the SPF factory in Dammam','مدخل SPF Company Limited في الدمام')]
  ];
  return `<fieldset class="factory-tour"><legend class="sr-only">${t("Inside the Dammam factory","داخل مصنع الدمام")}</legend>
    ${views.map(([id,caption],i)=>`<div class="tour-stop">
      <input type="radio" class="sr-only" name="factory-view" id="view-${id}" ${i===0?'checked':''}>
      <label for="view-${id}"><img src="assets/images/factory/${id}.webp" alt=""><span class="sr-only">${caption}</span></label>
      <figure><img src="assets/images/factory/${id}.webp" alt="" ${i===0?'fetchpriority="high"':''}>
      <figcaption><bdi dir="ltr">0${i+1} / 04</bdi> ${caption}</figcaption></figure>
    </div>`).join('')}
  </fieldset>`;
}
function manufacturingPage() {
  return `<div class="plant-story"><div class="breadcrumbs">${link('home')}<span>/</span><span>${n(route)}</span></div>
    <div class="plant-intro"><div>
      <div class="spf-signature"><strong>SPF</strong><span>${t('SPF Company Limited','SPF Company Limited')}</span></div>
      <h1>${t('Making STAYROMAX XPS in Dammam','تصنيع ستايروماكس XPS في الدمام')}</h1>
      <p>${t('At our factory in Dammam’s Second Industrial City, Saudi Arabia, we use European extrusion technology to make rigid, closed-cell insulation boards.','في مصنعنا بالمدينة الصناعية الثانية في الدمام، المملكة العربية السعودية، نستخدم تقنية بثق أوروبية لإنتاج ألواح عزل صلبة ذات خلايا مغلقة.')}</p>
      <div class="plant-links">${btn('products',t('Explore products','استكشف المنتجات'))}${link('quality',t('Quality & documentation','الجودة والوثائق'),'text-link')}</div>
    </div>
    ${factoryTour()}</div>
    <section class="plant-process">
      <h2>${t('How we make the boards','كيف نصنّع الألواح')}</h2>
      <div class="plant-steps">
        <div><svg viewBox="0 0 240 90" aria-hidden="true">
          <path d="M16 8h54L53 31v10H33V31Z" fill="#dde8ef"/>
          <rect x="12" y="41" width="134" height="36" rx="3" fill="#dae5ed"/>
          <path d="M20 59H145M27 46l14 26 10-26 14 26 10-26 14 26 10-26 14 26 10-26 14 26M146 41l21 11v14l-21 11Z"/>
          <path d="M167 52h60v14h-60Z" fill="#69b1e3"/>
        </svg><h3>${t('Extrusion','البثق')}</h3><p>${t('The extrusion line shapes polystyrene foam into a continuous sheet.','يشكّل خط البثق رغوة البوليسترين على هيئة لوح متصل.')}</p></div>
        <div><svg viewBox="0 0 240 90" aria-hidden="true">
          <path d="M14 45 80 9l145 22-67 37Z" fill="#93cbef"/><path d="M14 45v14l144 23V68Z" fill="#60a6d9"/><path d="M158 68v14l67-38V31Z" fill="#367eb9"/>
          <path d="M63 53v13m0-13 65-36M111 60v14m0-14 66-36" stroke-dasharray="4 3"/>
        </svg><h3>${t('Board sizing','تجهيز الألواح')}</h3><p>${t('The sheet is cut into boards. A standard 1,250 × 600 mm board covers a nominal 0.75 m².','يُقطّع اللوح المتصل إلى ألواح بمقاسات محددة. يغطي اللوح القياسي بمقاس ١٢٥٠ × ٦٠٠ مم مساحة اسمية تبلغ ٠٫٧٥ م².')}</p></div>
        <div><svg viewBox="0 0 240 90" aria-hidden="true">
          <path d="M50 42Q50 9 92 9h65q34 0 34 27m-8-8 8 9 8-9M191 49q0 32-38 32H87q-37 0-37-27m-8 8 8-9 8 9"/>
          <path d="M80 37l35-9 4 14-35 9Zm40 12 33-13 5 14-33 13ZM89 57l18-5 3 9-18 5Z" fill="#77bde9"/>
        </svg><h3>${t('Material recovery','استعادة المواد')}</h3><p>${t('SPF collects and reprocesses scrap generated during production at the factory.','يجمع المصنع بقايا المواد الناتجة عن التصنيع ويعيد معالجتها داخليًا.')}</p></div>
      </div>
    </section>
    <section class="plant-lab"><img src="assets/images/factory/006.webp" loading="lazy" alt="${t("Technician operating laboratory equipment","فني يشغّل معدات المختبر")}"><div>
      <h2>${t('Check your grade’s documentation','راجع وثائق فئة العزل')}</h2>
      <p>${t('Ask SPF for the current technical datasheet and test reports for your selected grade and application.','اطلب من المصنع ورقة البيانات الفنية الحالية وتقارير الاختبار الخاصة بالفئة والتطبيق المحددين.')}</p>
      <div class="plant-links">${documentLink('tds',t('Request datasheet','اطلب ورقة البيانات'))}${documentLink('reports',t("Request test reports","اطلب تقارير الاختبار"))}</div>
    </div></section>
  </div>`;
}
const certificationGroups = [
  ['company', 'Management systems', 'أنظمة الإدارة', [
    ['ISO 9001:2015', 'Quality management', 'إدارة الجودة'],
    ['ISO 14001:2015', 'Environmental management', 'الإدارة البيئية'],
    ['ISO 45001:2018', 'Occupational health and safety', 'الصحة والسلامة المهنية'],
    ['ISO 50001:2018', 'Energy management', 'إدارة الطاقة'],
  ]],
  ['lab', 'Laboratory competence', 'كفاءة المختبر', [
    ['ISO/IEC 17025:2017', 'Laboratory competence', 'كفاءة المختبرات'],
  ]],
  ['reports', 'Product standards & test methods', 'معايير المنتج وطرق الاختبار', [
    ['EN 13164:2012+A1:2015', 'XPS product standard', 'معيار منتج XPS'],
    ['ASTM C 518', 'Thermal resistance', 'المقاومة الحرارية'],
    ['ASTM D 1621', 'Compressive resistance', 'مقاومة الانضغاط'],
    ['ASTM E 84', 'Surface burning characteristics', 'خصائص الاحتراق السطحي'],
  ]],
  ['environment', 'Environmental & sustainability', 'البيئة والاستدامة', [
    ['EPD', 'Type IV, V, VI and VII', 'الأنواع IV وV وVI وVII'],
    ['HPD', 'Health Product Declaration', 'إقرار المكونات الصحية'],
    ['EN/ISO 14021:2021', 'Environmental labels', 'البيانات البيئية'],
    ['GRS 4.0', 'Global Recycled Standard', 'المعيار العالمي لإعادة التدوير'],
    ['LEED', "Supporting documents for project review", "وثائق داعمة لمراجعة المشروع"],
  ]],
  ['product', 'Compliance & origin', 'المطابقة والمنشأ', [
    ['UL Certificate of Compliance', 'UL 723 · does not authorize the UL Mark', 'UL 723 · لا يجيز استخدام علامة UL'],
  ]],
];
function testGuide() {
  const notes = [t("Check the sample thickness and mean test temperature.","راجع سماكة العينة ومتوسط درجة حرارة الاختبار."),t("Check the reported stress and the strain at which it was measured.","راجع الإجهاد المسجل والانفعال عند قياسه."),t("Review flame spread and smoke development separately.","راجع مؤشري انتشار اللهب وتطوّر الدخان كلًّا على حدة.")];
  const methods = certificationGroups.find(([key])=>key==='reports')[3].filter(([ref])=>ref.startsWith('ASTM'));
  return `<section class="test-guide">
    <div><h2>${t("Reading an XPS test report","قراءة تقرير اختبار XPS")}</h2><p>${t("Match the sample grade and thickness to your specification. Then check the method and test conditions.","طابق فئة العينة وسماكتها مع مواصفات مشروعك، ثم راجع طريقة الاختبار وظروفه.")}</p>
    ${documentLink('reports',t("Request test reports","اطلب تقارير الاختبار"))}</div>
    <dl>${methods.map(([ref,en,ar],i)=>`<div><dt><a href="https://store.astm.org/standards/${ref.slice(5).replace(' ','').toLowerCase()}" dir="ltr" target="_blank" rel="noopener">${ref} ↗</a></dt>
    <dd><strong>${t(en,ar)}</strong><p>${notes[i]}</p></dd></div>`).join('')}</dl>
  </section>`;
}
function boardDeclarations() {
  const records = [['IV',28907], ['VI',28906], ['VII',28908], ['V',28909]];
  const expiry = new Intl.DateTimeFormat(lang, {dateStyle:'long', calendar:'gregory', timeZone:'UTC'}).format(new Date('2031-03-22'));
  return `<section class="scope-index" id="board-epds" aria-labelledby="epd-title">
    <div><h2 id="epd-title">${t("Environmental product declarations", "الإقرارات البيئية للمنتجات")}</h2>
      <p>${t("Choose your board grade to open its record in the International EPD System. The records list the former company name.", "اختر فئة اللوح لفتح سجلها في النظام الدولي للإقرارات البيئية. تظهر السجلات باسم الشركة السابق.")}</p>
      <p>${t("Validity date", "تاريخ انتهاء الصلاحية")} · <time datetime="2031-03-22">${expiry}</time></p>
      ${documentLink('environment', t('Request documentation','اطلب الوثائق'))}
    </div>
    <div class="epd-list">${records.map(([grade,id]) => `<a href="https://www.environdec.com/library/epd${id}" target="_blank" rel="noopener noreferrer">
      <strong>${t('Type','النوع')} <bdi>${grade}</bdi></strong>
      <bdi dir="ltr">EPD-IES-00${id}:001</bdi><span aria-hidden="true">↗</span>
    </a>`).join('')}</div>
  </section>`;
}
function qualityPage() {
  return `<div class="quality-page">
    <div class="breadcrumbs">${link('home')}<span>/</span>${n(route)}</div>
    <div class="quality-lead">
      <div><h1>${t('Quality and test documentation', 'وثائق الجودة والاختبارات')}</h1>
      <p>${t('Start with the datasheet for your STAYROMAX XPS grade. Use the test report to check how a property was measured and the approval to confirm which uses it covers.', 'ابدأ بورقة البيانات الفنية لفئة ستايروماكس XPS المطلوبة. راجع تقرير الاختبار لمعرفة طريقة قياس الخاصية، ووثيقة الاعتماد للتأكد من الاستخدامات المشمولة.')}</p>
      <div class="actions">${documentLink('tds',t('Request datasheet','اطلب ورقة البيانات'))}${link('resources',t('Document library','مكتبة الوثائق'),'text-link')}</div></div>
      <figure><img src="assets/images/factory/006.webp" alt="${t("Technician operating laboratory equipment","فني يشغّل معدات المختبر")}"><figcaption>${t('SPF laboratory · Dammam, Saudi Arabia','مختبر المصنع · الدمام، المملكة العربية السعودية')}</figcaption></figure>
    </div>
    ${testGuide()}
    ${boardDeclarations()}
    <section class="scope-index"><div><h2>${t('What each document covers','نطاق كل وثيقة')}</h2>
    <p>${t('These references come from the company profile. Ask SPF for issued copies and check the scope, document number and validity dates before specifying a product.', 'هذه المراجع واردة في الملف التعريفي للشركة. اطلب من المصنع نسخًا صادرة وتحقق من النطاق ورقم الوثيقة وتواريخ الصلاحية قبل اعتماد المنتج.')}</p><a class="text-link" href="${profilePdf}" target="_blank" rel="noopener">${t("View company profile (PDF)","عرض الملف التعريفي للشركة (PDF)")} ↗</a></div>
    <div>${certificationGroups.map(([key,en,ar,items],i) => {
      const row = documentRequests.find(item => item[0] === key);
      return `<details class="scope-group" ${i === 0 ? 'open' : ''}>
        <summary>${t(en,ar)}</summary>
        <p>${t(row[3],row[4])}</p>
        <dl>${items.map(([ref,description,arabic])=>`<div><dt><bdi dir="ltr">${ref}</bdi></dt><dd>${t(description,arabic)}</dd></div>`).join('')}</dl>
        ${documentLink(key)}
      </details>`;
    }).join('')}</div></section>
    <p class="scope-note">${t('Management system certificates apply to the activities and sites listed. A test report describes the samples tested. Neither establishes product approval for a specific project.', 'تخص شهادات أنظمة الإدارة الأنشطة والمواقع المحددة فيها. يصف تقرير الاختبار العينات المفحوصة. ولا تثبت أي من الوثيقتين اعتماد المنتج لمشروع محدد.')}</p>
  </div>`;
}
const resourceFilters = [
  ['all', 'All documents', 'كل الوثائق'],
  ['corporate', 'Corporate documents', 'وثائق الشركة'],
  ['technical', 'Technical data and tests', 'البيانات الفنية والاختبارات'],
  ['approval', 'Approvals and declarations', 'الاعتمادات والإقرارات'],
  ['factory', 'Factory and laboratory', 'المصنع والمختبر']
];
const resourceGroups = {
  tds: 'technical', reports: 'technical', product: 'approval', environment: 'approval',
  company: 'factory', lab: 'factory'
};
const libraryProducts = [
  ['all','All products','كل المنتجات'],
  ['xps-board','Insulation board','لوح العزل'],
  ['block-insert','Block insert','حشوة البلوك']
];
function requestTitle(row,product) {
  if (product === 'block-insert' && row[0] === 'tds') return t('XPS technical datasheet','ورقة البيانات الفنية لحشوة XPS');
  if (product === 'block-insert' && row[0] === 'reports') return t('XPS test reports','تقارير اختبار حشوة XPS');
  return t(row[1],row[2]);
}
function requestMessage(row, product = urlParams().get('product')) {
  if (['company','lab'].includes(row[0])) return t(row[5],row[6]);
  if (product === 'block-insert') {
    return labelOf(quoteProducts,product) + '\n' + requestTitle(row,product) + '\n' +
      t('Please confirm availability and send the current documents for this insert.', 'يرجى تأكيد التوفر وإرسال أحدث الوثائق الخاصة بهذه الحشوة.');
  }
  return (product === 'xps-board' ? labelOf(quoteProducts,product) + '\n' : '') + t(row[5],row[6]);
}
function requestCard(row,product) {
  const [key,,,desc,arabic] = row;
  const title = requestTitle(row,product);
  const href = documentHref(key) + (product === 'all' ? '' : '&amp;product=' + product);
  return `<article class="resource-card request-card">
    <div><span class="resource-meta">${labelOf(resourceFilters, resourceGroups[key])}</span>
    <h3>${title}</h3><p>${t(desc,arabic)}</p>
    <details><summary>${t('Preview your message','معاينة رسالتك')}<span class="sr-only"> — ${title}</span></summary><p>${requestMessage(row,product)}</p></details></div>
    <div class="actions"><a class="text-link" href="${href}">${t('Prepare request','جهّز الطلب')}<span class="sr-only"> — ${title}</span>${icon()}</a></div></article>`;
}
function renderResources() {
  const list = document.getElementById('resource-list');
  if (!list) return;
  const query = document.getElementById('resource-search').value.trim().toLowerCase();
  const type = document.getElementById('resource-type').value;
  const product = document.getElementById('resource-product').value;
  const terms = query.split(/\s+/);
  const matches = text => terms.every(term => text.toLowerCase().includes(term));
  const requests = documentRequests.filter(row => {
    if (type !== 'all' && resourceGroups[row[0]] !== type) return false;
    if (product !== 'all' && ['company','lab'].includes(row[0])) return false;
    const group = certificationGroups.find(g=>g[0] === row[0]);
    const keywords = row[0] === 'tds' ? 'TDS data sheet insulation العزل' : '';
    const labels = [requestTitle(row,product),t(row[3],row[4]),labelOf(resourceFilters,resourceGroups[row[0]])];
    if (!['company','lab'].includes(row[0])) {
      for (const id of ['xps-board','block-insert']) {
        if (product === 'all' || product === id) labels.push(labelOf(quoteProducts,id),quoteProducts.find(p=>p[0]===id)[1]);
      }
    }
    return matches(row.concat(group || [], keywords, labels).flat(3).join(' '));
  });
  const showProfile = product === 'all' && (type === 'all' || type === 'corporate') &&
    matches(t('Company Profile','الملف التعريفي للشركة') + ' SPF STAYROMAX XPS corporate documents company profile PDF brochure الملف التعريفي للشركة وثائق الشركة ستايروماكس');
  document.getElementById('company-profile').hidden = !showProfile;
  const total = requests.length + Number(showProfile);
  document.getElementById('resource-count').textContent = t('{n} of {total} results','عدد النتائج {n} من {total}').replace('{n}',total).replace('{total}',documentRequests.length + 1);
  list.innerHTML = total ? requests.map(row => requestCard(row,product)).join('') :
    `<p class="empty-state">${t('No matches. Try another term or clear the filters.','لا توجد نتائج. جرّب عبارة أخرى أو امسح عوامل التصفية.')}</p>`;
}

const resourcesCss = '.resource-title{font-size:clamp(22px,2.6vw,30px);margin-top:40px}.resource-tools{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;margin-top:28px}.resource-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-top:26px}.resource-card{background:#fff;border:1px solid var(--line);border-radius:8px;padding:20px;display:flex;flex-direction:column;gap:10px}.resource-meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--muted)}.resource-card h3{font-size:16px}.resource-card .actions{margin-top:auto;display:flex;gap:16px;flex-wrap:wrap}.resource-card .text-link{font-size:13px;display:inline-flex;align-items:center;gap:6px}.resource-card .text-link svg{width:15px;height:15px}@media(max-width:600px){.resource-tools{grid-template-columns:1fr}}';
function resourcesPage(){
  styleOnce('resources-styles', resourcesCss);
  return intro(t('STAYROMAX XPS documents','وثائق ستايروماكس XPS'),t('Download the company profile or select a product to request technical documents from SPF.', 'حمّل الملف التعريفي للشركة أو اختر منتجًا لطلب وثائقه الفنية من المصنع.'))
    + `<div class="resource-tools"><div><label class="field-label" for="resource-search">${t('Search documents and standards','ابحث في الوثائق والمعايير')}</label><input id="resource-search" type="search" placeholder="${t('XPS TDS, test reports, ISO 9001…','تقارير الاختبار، XPS، ISO 9001…')}"></div>
    <div><label class="field-label" for="resource-product">${t('Product','المنتج')}</label><select id="resource-product">${libraryProducts.map(([v,en,ar])=>option(v,t(en,ar),'all')).join('')}</select></div>
    <div><label class="field-label" for="resource-type">${t('Filter documents','تصفية الوثائق')}</label><select id="resource-type">${resourceFilters.map(([v,en,ar])=>option(v,t(en,ar),'all')).join('')}</select></div></div>
    <div class="library-info"><span role="status" id="resource-count"></span><button type="button" data-reset-library>${t('Clear filters','مسح عوامل التصفية')}</button></div>
    ${profileSection(true)}<div class="resource-grid" id="resource-list"></div>`;
}
const sectors = {
  parks: ['Parks & landscaping','الحدائق وتنسيق المواقع'],
  education: ['Education','التعليم'],
  culture: ['Culture & sport','الثقافة والرياضة'],
  infrastructure: ['Infrastructure & industry','البنية التحتية والصناعة'],
  commerce: ['Commercial','تجاري'],
  housing: ['Housing','الإسكان'],
  health: ['Healthcare','الرعاية الصحية'],
  other: ['Other references','مراجع أخرى']
};
const locations = {
  diriyah: ['Diriyah','الدرعية'], qiddiya: ['Qiddiya','القدية'], jizan: ['Jizan','جازان'],
  east: ['Eastern Region','المنطقة الشرقية'], sindalah: ['Sindalah Island','جزيرة سندالة'],
  west: ['Makkah–Jeddah','مكة المكرمة – جدة'], riyadh: ['Riyadh','الرياض'],
  khamis: ['Khamis Mushait','خميس مشيط'], jubail: ['Jubail','الجبيل'],
  unknown: ['Location unspecified','الموقع غير محدد']
};
// SPF XPS register, pages 2–3. Preserve separate packages, revisions and missing dates.
// The Ajbal material submittal AGR-MS-ST-017 also identifies the consultant and contractor.
const projectReferences = [
  [1,'Ajbal Garden · Al Zohour Park','أجبال جاردن · حديقة الزهور','parks','','AGR-MS-ST-017','13.01.2026','Ajbal · ACKD Consult · RUWA'],
  [2,'Al Batin school maintenance · Phase 1','صيانة مدارس الباطن · المرحلة الأولى','education','','304758 · 23 · TBC005992','02.10.2025'],
  [3,'Al Batin school maintenance · Phase 2','صيانة مدارس الباطن · المرحلة الثانية','education','','304759 · 23 · TBC005994','02.10.2025'],
  [4,'Royal Diriyah Opera House · DG2 Boulevard Southwest','دار الأوبرا الملكية بالدرعية · البوليفارد الجنوبي الغربي DG2','culture','diriyah','BV-BSW-105-0000-ECM-MAT-CE-000053 · BV-BSW-105-0000-ECM-RCS-CE-000090','22.12.2025 – 25.12.2025'],
  [5,'Qiddiya Resort Core · District Cooling Plant 05','منتجع القدية · محطة التبريد المركزي 05','infrastructure','qiddiya','QC00912024-TDC-TEC-MTS-CIV-5A-A01-00016 · JCB-WTRAN-011715','11.09.2025'],
  [6,'Qiddiya Resort Core · District Cooling Plant 05','منتجع القدية · محطة التبريد المركزي 05','infrastructure','qiddiya','QC00912024-TDC-TEC-CRS-CIV-5A-A01-00037 · JCB-WTRAN-011715','28.08.2025'],
  [7,'Ajdan Infiniti Complex · Food & beverage','مجمع أجدان إنفينيتي · الأغذية والمشروبات','commerce','','ACO-AJD-INF-ARC-DS-006 · 1905-PHIA-ACO-LOA-001','10.11.2025'],
  [8,'Municipal infrastructure · Jizan Region','البنية التحتية البلدية · منطقة جازان','infrastructure','jizan','05 · 04','03.11.2025'],
  [9,'Qana Al-Farsali school renovation · Project 1','ترميم مباني مدارس قانا الفرسالي · المشروع الأول','education','','NA10-NOJ-QAN-MAT-AR-APC-00053-1 · NA10','18.09.2025'],
  [10,'Al-Majdouie Villa · Site 841','فيلا المجدوعي · موقع 841','housing','','MAT-CIV-017-01 · 841','23.07.2025'],
  [11,'Qiddiya Resort Core · District Cooling Plant 2001','منتجع القدية · محطة التبريد المركزي 2001','infrastructure','qiddiya','699221-V-2001-0426 · Rev 01','23.07.2025'],
  [12,'Qiddiya Resort Core · District Cooling Plant 2001','منتجع القدية · محطة التبريد المركزي 2001','infrastructure','qiddiya','699221-V-2001-0426 · 699221-0163','06.07.2025'],
  [13,'Al Mashriqiya','المشرقية','housing','','RH2102 · MSH-B-AR-281','17.05.2022','National Housing Company (NHC)'],
  [14,'Al Assalah','الأصالة','housing','','MNZ-ASA-2B-AR-37','27.11.2022','National Housing Company (NHC)'],
  [15,'Aliya Qurtuba Apartments · P1020QA','شقق عليا قرطبة · P1020QA','housing','','AECC-P1020-QA-MAT-A-0004 · Rev 00','24.02.2022'],
  [16,'TBC pre-fab school · Batn Program','مدرسة مسبقة الصنع · برنامج الباطن','education','east','PRE-FAB-G01-MS-ARCH-035-REV-001 · TBC-C&O-301','23.04.2022'],
  [17,'Batn Al-Sharq schools · All walls','مدارس بطن الشرق · جميع الجدران','education','','SAC-CON-ALL-ARC-MS-015-R00-GEN · 550','19.12.2021'],
  [18,'Sports halls','الصالات الرياضية','culture','','MPH-10 · 1316','30.08.2023','Saudi Semat'],
  [19,'Miyan Villas','فلل ميان','housing','','PM-MV-1012-MSB-ST-8-Rev0 · 1, 220','15.11.2023'],
  [20,'King Salman Park · Landscape works CP-6.00','حديقة الملك سلمان · أعمال تنسيق المواقع CP-6.00','parks','','KSP-NJV-LSN-COM-ARC-PQD-0364 · Rev 00 · 20230718011','02.04.2024'],
  [21,'Sindalah Island · Stage 4A landscape works','جزيرة سندالة · تنسيق المواقع للمرحلة 4A','parks','sindalah','13-211002-4800000206-NAP-LAN-MAT-000033 · Rev 01 · 4800000206/062','03.02.2024','NEOM · نيوم'],
  [22,'Sindalah Island · Cluster 2','جزيرة سندالة · المجموعة الثانية','other','sindalah','DAH-WTRAN-011405 · 13-122001-4800000206-NAP-LAN-MAT-000011','09.11.2023','NEOM · نيوم'],
  [23,'Barak Al-Atheem Park · Renovation','تجديد حديقة بارك العثيم','parks','jizan','C.R. 1010097128',''],
  [24,'Al Sadan · NHC program','السدن · برنامج الشركة الوطنية للإسكان','housing','west','CACC-CBEC-MK02SJ-SAT-STR-0023 · Rev 00','24.07.2025','National Housing Company (NHC)'],
  [25,'ROSHN SEDRA · Phase 2','روشن سدرة · المرحلة الثانية','housing','riyadh','00102-SPJ-001505-MAT-ARC-000227','16.05.2026','ROSHN · Gulf Green Co.'],
  [26,'Khamis Mushait Mall','مول خميس مشيط','commerce','khamis','CF 1.8/mar-arch-012','27.04.2026','Maitham Al Wakeel Contracting'],
  [27,'Riyas NGL project','مشروع رياس لسوائل الغاز الطبيعي','infrastructure','jubail','','18.05.2026','Wahath Al Awazel International'],
  [28,'Morcia project','مشروع مورسيا','other','riyadh','RW-1448-1-ABR CONTRACTING','16.05.2026','STATION'],
  [29,'We Care Medical Center','مركز وي كير الطبي','health','','IBT001/22 · Site 40','','Ibtikar Al Arouba Construction']
].map(([id,en,ar,sector,place,ref,date,parties = '']) => ({
  id, en, ar, sector, place: place || 'unknown', ref, date, parties
}));
const projectFilters = { search: '', sector: '', place: '' };
function projectQuote(p) {
  return `<a class="text-link" href="quote.html#/quote?product=xps-board&amp;reference=${p.id}&amp;lang=${lang}">${t('Quote a similar project','اطلب تسعير مشروع مشابه')}${icon()}</a>`;
}
function referenceMessage(p) {
  return t('Please quote STAYROMAX XPS for a similar project. SPF register reference','أرجو تسعير ألواح ستايروماكس XPS لمشروع مشابه. المرجع في سجل المصنع') +
    ` #${p.id} · ${t(p.en,p.ar)}` + (p.ref ? ' · ' + p.ref : '') +
    t('. Please confirm the suitable grade and thickness for my application.', '. يرجى تأكيد الفئة والسماكة المناسبتين لتطبيقي.');
}
function projectRow(p) {
  const page = p.id <= 14 ? 2 : 3;
  const missing = t('Not listed','غير مذكور');
  return `<details class="register-entry" data-record="${p.id}">
    <summary><span class="record-no" dir="ltr">${String(p.id).padStart(2,'0')}</span>
      <strong>${t(p.en,p.ar)}</strong><span>${t(...sectors[p.sector])}</span>
      <bdi dir="ltr">${p.date || '—'}</bdi></summary>
    <div class="record-body"><dl>
      <div><dt>${t('Location','الموقع')}</dt><dd>${t(...locations[p.place])}</dd></div>
      ${p.parties ? `<div><dt>${t('Organizations listed','الجهات المذكورة')}</dt><dd><bdi>${escape(p.parties)}</bdi></dd></div>` : ''}
      <div><dt>${t('Reference / contract','المرجع أو العقد')}</dt><dd><bdi>${escape(p.ref || missing)}</bdi></dd></div>
    </dl><div class="plant-links">${projectQuote(p)}<a class="text-link" href="${assets.register}#page=${page}" target="_blank" rel="noopener">${t('Register page','صفحة السجل')} ${page}${icon()}</a></div></div>
  </details>`;
}
function filterProjects() {
  const panel = document.getElementById('project-filters');
  if (!panel) return;
  for (const button of document.querySelectorAll('[data-area]')) {
    button.setAttribute('aria-pressed', String(button.dataset.area === projectFilters.place));
  }
  const query = projectFilters.search.trim().toLowerCase();
  let count = 0;
  for (const p of projectReferences) {
    const row = document.querySelector('[data-record="' + p.id + '"]');
    const text = [p.en,p.ar,p.parties,p.ref,p.date,t(...locations[p.place]),t(...sectors[p.sector]),t(p.en,p.ar),...locations[p.place],...sectors[p.sector]].join(' ').toLowerCase();
    row.hidden = !text.includes(query) || Boolean(projectFilters.place && p.place !== projectFilters.place) ||
      Boolean(projectFilters.sector && p.sector !== projectFilters.sector);
    if (!row.hidden) count++;
  }
  const total = projectReferences.length;
  document.getElementById('reference-count').textContent = t('{n} of {total} references','عدد النتائج {n} من {total}').replace('{n}',count).replace('{total}',total);
  document.getElementById('project-empty').hidden = count > 0;
}
function showProjectResults(area, id) {
  const panel = document.getElementById('project-filters');
  for (const field of panel.querySelectorAll('[name]')) {
    projectFilters[field.name] = field.value = field.name==='place' ? area : '';
  }
  filterProjects();
  const record = id && document.querySelector('[data-record="'+id+'"]');
  if (record) record.open = true;
  const target = record ? record.querySelector('summary') : document.getElementById('project-register');
  target.focus({preventScroll:true});
  target.scrollIntoView?.({block:'start'});
}
function updateProjects(event) {
  if (event.type === 'click') {
    const control = event.target.closest('[data-feature],[data-area],[data-show-record]');
    if (control?.dataset.feature) {
      selectedProject = Number(control.dataset.feature);
      for (const button of document.querySelectorAll('[data-feature]')) {
        const active = button === control;
        button.setAttribute('aria-pressed', String(active));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
      }
      return;
    }
    if (control) return showProjectResults(control.dataset.area || '', control.dataset.showRecord);
  }
  if (!event.target.closest('#project-filters')) return;
  if (event.type === 'click') {
    if (!event.target.closest('[data-clear-projects]')) return;
    showProjectResults('');
    document.getElementById('project-search').focus({preventScroll:true});
    return;
  } else {
    const field = event.target;
    if (!Object.hasOwn(projectFilters, field.name)) return;
    projectFilters[field.name] = field.value;
  }
  filterProjects();
}
for (const type of ['input','change','click']) document.addEventListener(type, updateProjects);

function projectSelect(key, label, all, values) {
  return `<label><span class="field-label">${label}</span><select name="${key}">${option('',all,projectFilters[key])}${Object.entries(values).map(([value,title])=>option(value,t(...title),projectFilters[key])).join('')}</select></label>`;
}
// Saudi Arabia outline from Natural Earth, Admin 0 countries, 1:110m (public domain).
// Label leaders indicate general areas only, not construction site coordinates.
const projectAreas = {
  sindalah:[73,164,92,98], diriyah:[318,221,265,125], jubail:[397,168,475,87],
  qiddiya:[312,227,183,214], riyadh:[325,226,333,279], east:[413,245,499,307],
  west:[173,296,112,323], khamis:[248,369,150,410], jizan:[252,394,365,414]
};
function projectMap() {
  const caption = t("Select a location to filter the register. Markers show approximate areas.","اختر موقعًا لتصفية السجل. تشير العلامات إلى مناطق تقريبية.");
  return `<figure class="project-map"><div class="area-map" dir="ltr">
    <svg viewBox="0 0 600 460" aria-hidden="true">
      <defs><pattern id="area-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="#6faac6"/></pattern></defs>
      <polygon points="80,116 103,119 113,112 118,104 134,101 137,93 144,89 123,66 165,55 169,51 194,58 226,74 285,120 324,122 343,124 348,135 363,134 371,154 381,159 385,167 399,177 400,187 398,194 401,202 407,208 410,216 413,222 419,226 425,225 429,233 430,239 438,262 501,274 505,269 515,285 501,331 438,354 377,363 358,373 343,397 333,401 328,393 320,395 299,392 296,390 271,391 266,393 257,387 251,398 254,408 244,415 242,405 235,398 234,389 223,381 212,362 206,343 191,327 182,323 168,301 165,285 166,272 154,246 145,237 133,232 126,219 127,214 122,202 115,197 107,180 94,161 84,146 73,146 77,133 77,125 80,116" fill="url(#area-dots)" stroke="#72a8c1"/>
      ${Object.values(projectAreas).map(([x,y,u,v])=>`<path d="M${x} ${y}L${u} ${v}" stroke="#135383"/><circle cx="${x}" cy="${y}" r="4" fill="#123e72"/>`).join('')}
    </svg>
    ${Object.entries(projectAreas).map(([key,[,,u,v]])=>`<button type="button" data-area="${key}" aria-controls="project-register" style="left:${u/6}%;top:${v/4.6}%"><span dir="auto">${t(...locations[key])}</span></button>`).join('')}
  </div><figcaption>${caption}</figcaption></figure>`;
}
const highlights = [[1,'Ajbal','أجبال'],[5,'Qiddiya','القدية'],[21,'Sindalah Island','جزيرة سندالة'],[25,'ROSHN SEDRA','روشن سدرة']];
let selectedProject = 1;
function projectHighlights() {
  return `<section class="highlights"><h2>${t("Featured references","مراجع مختارة")}</h2>
    <div class="highlight-options">${highlights.map(([id,en,ar])=>`<button type="button" data-feature="${id}" aria-controls="feature-${id}" aria-pressed="${id===selectedProject}">${t(en,ar)}</button>`).join('')}</div>
    ${highlights.map(([id])=>{
      const p = projectReferences.find(item=>item.id===id);
      const facts = id===1 ? [['Client','العميل','Ajbal'],['Consultant','الاستشاري','ACKD Consult'],['Contractor','المقاول','RUWA']] :
        [['Location','الموقع',t(...locations[p.place])],['Document date','تاريخ الوثيقة',p.date]];
      return `<article id="feature-${id}" class="park-feature" ${id===selectedProject?'':'hidden'}>
        <div><span><bdi>#${id}</bdi> · ${id===1?t('Roof and terrace insulation','عزل الأسطح والتراسات'):t(...sectors[p.sector])}</span>
        <h3>${t(p.en,p.ar)}</h3>
        ${id===1?`<p>${t('The material submittal lists a 50 mm extruded insulation board with a density of 32–35 kg/m³. Confirm the final installation details with SPF.','يذكر طلب اعتماد المواد لوح عزل مبثوقًا بسماكة ٥٠ مم وكثافة ٣٢–٣٥ كجم/م³. تواصل مع المصنع لتأكيد تفاصيل التنفيذ النهائي.')}</p>`:p.parties?`<p>${escape(p.parties)}</p>`:''}
        <div class="plant-links">${projectQuote(p)}<button type="button" class="text-link" data-show-record="${id}">${t("View register entry","عرض القيد في السجل")}${icon()}</button></div></div>
        <dl>${facts.map(([en,ar,value])=>`<div><dt>${t(en,ar)}</dt><dd><bdi>${value}</bdi></dd></div>`).join('')}
        <div><dt>${t('Reference / contract','المرجع أو العقد')}</dt><dd dir="ltr">${escape(p.ref)}</dd></div></dl>
      </article>`;
    }).join('')}</section>`;
}
function projectsPage() {
  return `<div class="portfolio">
    <div class="breadcrumbs">${link('home')}<span>/</span>${n(route)}</div>
    <div class="portfolio-lead">
      <div><h1>${t('XPS project references','مشاريع العزل بألواح XPS')}</h1>
        <p>${t('Explore SPF’s project records for housing, schools, parks and infrastructure. Find a comparable project and use its reference when requesting a quote.','استعرض سجل مشاريع المصنع في الإسكان والمدارس والحدائق والبنية التحتية. اختر مشروعًا مشابهًا وأرفق مرجعه بطلب عرض السعر.')}</p>
        <div class="actions"><a class="btn btn-primary" href="#project-register">${t('Browse references','تصفّح المراجع')}${icon()}</a>
        <small class="register-scope">${t("The register uses the former company name.", "يحمل السجل اسم الشركة السابق.")}</small><a class="text-link" href="${assets.register}" download>${t('Download register','تنزيل السجل')} (PDF)${icon('download')}</a></div>
      </div>
      ${projectMap()}
    </div>
    ${projectHighlights()}
    <section id="project-register" tabindex="-1"><h2>${t('Project register','سجل المشاريع')}</h2>
      <p>${t('Each row corresponds to an SPF register entry. Dates refer to documents. One project can have several packages or revisions.','يمثّل كل صف قيدًا في سجل المصنع. التواريخ تخصّ الوثائق، وقد يضم المشروع أكثر من حزمة أو مراجعة.')}</p>
      <div id="project-filters">
        <label><span class="field-label">${t('Search the register','البحث في السجل')}</span><input id="project-search" type="search" name="search" value="${escape(projectFilters.search)}" placeholder="${t('Project, company or reference','المشروع أو الشركة أو المرجع')}"></label>
        ${projectSelect('sector',t('Sector','القطاع'),t('All sectors','كل القطاعات'),sectors)}
        ${projectSelect('place',t('Location','الموقع'),t('All locations','كل المواقع'),locations)}
        <div class="library-info"><span id="reference-count" role="status"></span><button data-clear-projects>${t('Clear filters','مسح عوامل التصفية')}</button></div>
      </div>
      <p id="project-empty" hidden>${t('No matching references. Try a different search or clear the filters.','لا توجد مراجع مطابقة. غيّر عبارة البحث أو امسح عوامل التصفية.')}</p>
      ${projectReferences.map(projectRow).join('')}
    </section>
  </div>`;
}
function aboutPage() {
  const founder = t('Sheikh Yousef Bin Mohammed Al Brek Al-Dossary','الشيخ يوسف بن محمد آل بريك الدوسري');
  return `<article class="company-story">
    <div class="breadcrumbs">${link('home')}<span>/</span><span>${t('Our company','عن الشركة')}</span></div>
    <div class="company-opening">
      <div>
        <div class="spf-signature"><strong>SPF</strong><span>${t('SPF Company Limited','SPF Company Limited')}</span></div>
        <h1>${t('Our Story','قصتنا')}</h1>
        <p>${t('In 1995, {name} founded Stayromax in Dammam.','في عام 1995، أسس {name} ستايروماكس في الدمام.').replace('{name}',founder)}</p>
        <p>${t('We began with expanded polystyrene (EPS), making insulation for buildings and packaging for food and industry.','بدأنا بتصنيع منتجات البوليسترين الممدد (EPS) لعزل المباني وتغليف المنتجات الغذائية والصناعية.')}</p>
        <p>${t('Today, his son, Mr. Mohamed Yousef Al Dossary, is CEO of Yousef M. Al-Dossary & Sons Holding Group Co. Our product range now includes STAYROMAX XPS insulation boards.','ويشغل ابنه، الأستاذ محمد يوسف الدوسري، منصب الرئيس التنفيذي لمجموعة يوسف محمد الدوسري وأولاده القابضة. وتشمل منتجاتنا اليوم ألواح ستايروماكس XPS للعزل الحراري.')}</p>
        ${link('projects',t('See our XPS projects','استعرض مشاريعنا في عزل XPS'),'text-link')}
      </div>
      <figure><div class="company-portrait"><img src="assets/images/company-founder.webp" width="1200" height="1501" alt="${founder}"></div>
        <figcaption>${founder} · ${t('Founder','\u0627\u0644\u0645\u0624\u0633\u0633')}</figcaption>
      </figure>
    </div>
    <section class="company-plant">
      <figure><img src="assets/images/factory-1600.webp" alt="${t('SPF Company Limited entrance in Dammam','مدخل SPF Company Limited في الدمام')}" loading="lazy">
      <figcaption>${t('Second Industrial City, Dammam','المدينة الصناعية الثانية، الدمام')}</figcaption></figure>
      <div><h2>${t('Our Manufacturing','عمليات التصنيع')}</h2>
        <p>${t('At our 50,000 m² factory in Dammam’s Second Industrial City, we extrude polystyrene into rigid boards with a closed-cell structure. Builders use these boards to insulate roofs, walls, floors and foundations.','في مصنعنا الذي يمتد على مساحة 50,000 م² في المدينة الصناعية الثانية بالدمام، نستخدم تقنية البثق لتحويل البوليسترين إلى ألواح صلبة ذات خلايا مغلقة. وتُستخدم هذه الألواح في عزل الأسطح والجدران والأرضيات والأساسات.')}</p>
        ${btn('manufacturing',t('Inside the factory','داخل المصنع'))}
      </div>
    </section>
    <section class="company-group" id="our-group" aria-labelledby="group-title">
      <img src="assets/images/aldossary-group.svg" width="1500" height="1500" loading="lazy" alt="${t('Yousef M. Al-Dossary & Sons Holding Group Co.','مجموعة يوسف محمد الدوسري وأولاده القابضة')}">
      <div>
        <h2 id="group-title">${t('Our Group','مجموعتنا')}</h2>
        <p>${t('SPF Company Limited (SPF) is a member of Yousef M. Al-Dossary & Sons Holding Group Co., a Saudi group with businesses in manufacturing, contracting and real estate.','SPF Company Limited (SPF) إحدى شركات مجموعة يوسف محمد الدوسري وأولاده القابضة، وهي مجموعة سعودية تعمل في قطاعات الصناعة والمقاولات والعقارات.')}</p>
        <p>${t('SPF manufactures polystyrene products in Dammam, including STAYROMAX XPS thermal insulation boards for the construction industry.','تصنّع الشركة في الدمام منتجات البوليسترين، ومنها ألواح ستايروماكس XPS للعزل الحراري المستخدمة في قطاع البناء والتشييد.')}</p>
        <div class="group-links">
          <a class="text-link" href="http://www.aldossary-group.com/Site/Index.aspx" target="_blank" rel="noopener noreferrer">${t('Visit Group Website','زيارة موقع المجموعة')}<span aria-hidden="true">↗</span></a>
          ${link('contact',t('Contact the XPS team','تواصل مع فريق XPS'),'text-link')}
        </div>
      </div>
    </section>
    <section class="company-ceo" id="ceo" aria-labelledby="ceo-title">
      <div class="leadership-photo"><img src="assets/images/mohamed-al-dossary.webp" width="640" height="800" loading="lazy" alt=""></div>
      <div class="ceo-profile">
        <h2 id="ceo-title">${t('Executive Leadership','القيادة التنفيذية')}</h2>
        <div>
          <h3>${t('Mr. Mohamed Yousef Al Dossary','الأستاذ محمد يوسف الدوسري')}</h3>
          <strong>${t('Chief Executive Officer','الرئيس التنفيذي')}</strong>
          <span>${t('Yousef M. Al-Dossary & Sons Holding Group Co.','مجموعة يوسف محمد الدوسري وأولاده القابضة')}</span>
        </div>
        <p>${t('As the son of Sheikh Yousef Bin Mohammed Al Brek Al-Dossary, he represents the second generation of the family leading the holding group and its industrial businesses.','ينتمي الأستاذ محمد يوسف الدوسري، نجل الشيخ يوسف بن محمد آل بريك الدوسري، إلى الجيل الثاني من العائلة الذي يتولى قيادة المجموعة القابضة وشركاتها الصناعية.')}</p>
      </div>
    </section>
    <section class="company-board" id="board-of-directors" aria-labelledby="board-title">
      <div>
        <h2 id="board-title">${t('Board of Directors','مجلس الإدارة')}</h2>
        <p>${t('Yousef M. Al-Dossary & Sons Holding Group Co.','مجموعة يوسف محمد الدوسري وأولاده القابضة')}</p>
      </div>
      <figure>
        <div class="leadership-photo"><img src="assets/images/ali-al-dossary.webp" width="640" height="800" loading="lazy" alt=""></div>
        <figcaption>${t('Mr. Ali Yousef Al Dossary','الأستاذ علي يوسف الدوسري')}
          <span>${t('Chairman of the Board','رئيس مجلس الإدارة')}</span>
        </figcaption>
      </figure>
      <figure>
        <div class="leadership-photo"><img src="assets/images/sami-al-dossary.webp" width="640" height="800" loading="lazy" alt=""></div>
        <figcaption>${t('Eng. Sami Yousef Al Dossary','المهندس سامي يوسف الدوسري')}
          <span>${t('Deputy Chairman of the Board','نائب رئيس مجلس الإدارة')}</span>
        </figcaption>
      </figure>
    </section>
    ${profileSection()}
  </article>`;
}
function careersPage(){return intro(t('Build what comes next.','شارك في بناء المستقبل.'),t('Explore a future in manufacturing, technical service and the built environment.','استكشف مستقبلًا في التصنيع والخدمات الفنية وقطاع البناء.'))+`<div class="article-body"><h2>${t('Opportunities at SPF','فرص لدى المصنع')}</h2><p>${t('For general inquiries, tell us which area of manufacturing or technical service interests you.','للاستفسارات العامة، حدّد مجال التصنيع أو الخدمة الفنية الذي يهمك.')}</p><p>${t('Include your experience and preferred role in the inquiry.','اذكر خبراتك والدور الوظيفي الذي ترغب فيه.')}</p>${btn('contact',t('Prepare an inquiry','جهّز استفسارًا'))}</div>`}
const configLabel=c=>{const cfg=c.config||c;return `${cfg.thickness} ${t('mm','مم')} · ${t('Smooth','أملس')} · ${cfg.edge==='shiplap'?t('Shiplap','متراكبة'):t('Square','مستقيمة')} · ${cfg.grade==='recommend'?t('Grade to be advised','الفئة حسب التوصية'):'Type '+cfg.grade}${cfg.use?' · '+useName(cfg.use):''}`};
function cartContent(drawer=false){const heading = drawer ? 'h3' : 'h2';return cart.length?`${cart.map((c,i)=>`<div class="cart-item">${boardDrawing()}<div><${heading}>${t('STAYROMAX XPS','ستايروماكس XPS')}</${heading}><p>${configLabel(c)}</p><p data-line-coverage>${(c.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})} ${t('m² nominal coverage','م² تغطية اسمية')}</p></div><label><span class="sr-only">${t('Quantity for item','كمية الصنف')} ${i+1}</span><input type="number" required inputmode="numeric" min="1" max="9999" value="${c.quantity}" data-cart-quantity="${c.id}" aria-label="${t('Quantity','الكمية')} ${i+1}"></label><button class="remove-item" data-remove="${c.id}" aria-label="${t('Remove item','احذف الصنف')} ${i+1}">×</button></div>`).join('')}${boardTotals()}${downloadButton('basket')}<p class="form-note">${estimateText('gross')}</p><div class="actions">${drawer && route==='quote' ? `<button class="btn btn-primary" data-close-cart>${t('Return to request','العودة إلى الطلب')}</button>` : btn('quote',t('Prepare quotation request','جهّز طلب عرض السعر'))}${drawer?link('cart',t('View selection','عرض الاختيارات'),'btn btn-light'):btn('products',t('Continue exploring','متابعة الاستكشاف'),false)}</div>`:`<div class="empty-state"><${heading}>${t('Your project starts here.','مشروعك يبدأ هنا.')}</${heading}><p class="muted">${t('Add a configured board to build your quotation request.','أضف لوحًا بمواصفات محددة لتجهيز طلب عرض السعر.')}</p><div class="actions">${btn('product',t('Configure a board','اضبط مواصفات لوح'))}</div></div>`}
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
  const products = quoteProducts;
  return `<div class="form-grid">${formStep(1, t('Your contact details','بيانات التواصل'))}
    <div><label class="field-label" for="request-role">${t('Your role', 'دورك')} *</label><select id="request-role" name="role" required aria-describedby="request-role-error"><option value="">${t('Select your role', 'اختر دورك')}</option>${quoteRoles.map(r => `<option value="${r}"${r === quoteDraft.role ? ' selected' : ''}>${roleLabel(r)}</option>`).join('')}</select><p class="field-error" id="request-role-error" hidden></p></div>
    <div><label class="field-label" for="request-name">${t('Name', 'الاسم')} *</label><input id="request-name" name="name" required minlength="2" maxlength="100" autocomplete="name" value="${escape(quoteDraft.name)}" aria-describedby="request-name-error"><p class="field-error" id="request-name-error" hidden></p></div>
    <div class="wide"><label class="field-label" for="request-company">${t('Company', 'الشركة')}</label><input id="request-company" name="company" maxlength="100" autocomplete="organization" value="${escape(quoteDraft.company)}" aria-describedby="request-company-error"><p class="field-error" id="request-company-error" hidden></p></div>
    <p class="wide form-note" id="reply-method">${t("Enter a phone number or email address.", "أدخل رقم الهاتف أو البريد الإلكتروني.")}</p><div><label class="field-label" for="request-phone">${t('Phone', 'الهاتف')}</label><input id="request-phone" name="phone" type="tel" minlength="8" maxlength="20" inputmode="tel" autocomplete="tel" dir="ltr" value="${escape(quoteDraft.phone)}" aria-describedby="reply-method request-phone-error"><p class="field-error" id="request-phone-error" hidden></p></div>
    <div><label class="field-label" for="request-email">${t('Email', 'البريد الإلكتروني')}</label><input id="request-email" type="email" name="email" maxlength="180" autocomplete="email" dir="ltr" value="${escape(quoteDraft.email)}" aria-describedby="reply-method request-email-error"><p class="field-error" id="request-email-error" hidden></p></div>
    ${formStep(2, t('Project requirements','متطلبات المشروع'))}<div class="wide"><label class="field-label" for="request-product">${t('Product', 'المنتج')} *</label><select id="request-product" name="product" required aria-describedby="request-product-error"><option value="">${t('Select a product', 'اختر منتجًا')}</option>${products.map(p => `<option value="${escape(p[0])}"${p[0] === quoteDraft.product ? ' selected' : ''}>${t(p[1], p[2])}</option>`).join('')}</select><p class="field-error" id="request-product-error" hidden></p></div>
    <div><label class="field-label" for="request-city">${t('City', 'المدينة')}</label><input id="request-city" name="city" list="saudi-cities" maxlength="80" autocomplete="address-level2" value="${escape(quoteDraft.city)}" aria-describedby="request-city-error"><datalist id="saudi-cities">${saudiCities.map(c => `<option value="${escape(t(c[0], c[1]))}"></option>`).join('')}</datalist><p class="field-error" id="request-city-error" hidden></p></div>
    <div><label class="field-label" for="request-quantity">${t('Quantity', 'الكمية')}</label><input id="request-quantity" name="quantity" maxlength="80" placeholder="${t('e.g. 5000 m² or 200 boards', 'مثال: 5000 م² أو 200 لوح')}" value="${escape(quoteDraft.quantity)}" aria-describedby="request-quantity-hint request-quantity-error"><small id="request-quantity-hint" class="quantity-hint" ${cart.length && quoteDraft.product !== 'block-insert' ? '' : 'hidden'}>${t('Your basket quantities are included automatically.','تُدرج كميات السلة تلقائيًا في الطلب.')}</small><p class="field-error" id="request-quantity-error" hidden></p></div>
    <div class="wide"><label class="field-label" for="request-message">${t('Project / inquiry details', 'تفاصيل المشروع / الاستفسار')}</label><textarea id="request-message" name="message" maxlength="2000" placeholder="${t('Application, location, quantity and required documents…', 'التطبيق والموقع والكمية والوثائق المطلوبة…')}" aria-describedby="request-message-error">${escape(quoteDraft.message)}</textarea><p class="field-error" id="request-message-error" hidden></p></div>
  </div>`;
}
function termsPage() {
  return intro(n('terms'), t("How to use the STAYROMAX XPS website, product information and quotation tools provided by SPF Company Limited.", "كيفية استخدام موقع ستايروماكس XPS ومعلومات المنتجات وأدوات طلب عروض الأسعار التي توفرها SPF Company Limited.")) + `<article class="privacy-copy">
    <small>${t("Draft for review", "مسودة للمراجعة")}</small>
    <h2>${t("Quotation requests", "طلبات عروض الأسعار")}</h2><p>${t("Sending a request does not place an order or reserve stock. Before ordering, check the written quotation from SPF for product availability, price, taxes, delivery costs, lead time and validity. Ask SPF to confirm any missing details.", "لا يُعد إرسال الطلب أمر شراء ولا يحجز المخزون. قبل الشراء، راجع عرض السعر المكتوب من الشركة للتحقق من توفر المنتج والسعر والضرائب وتكاليف التسليم ومدته وصلاحية العرض. اطلب تأكيد أي تفاصيل ناقصة.")}</p>
    <h2>${t("Specifications and estimates", "المواصفات والتقديرات")}</h2><p>${t("Use site estimates for planning. Check dimensions and quantities against your drawings. Before specifying a grade, review its current datasheet and applicable test reports with your project designer.", "استخدم تقديرات الموقع للتخطيط وراجع الأبعاد والكميات وفق مخططاتك. قبل تحديد فئة المنتج، راجع نشرة بياناتها الحالية وتقارير الاختبار ذات الصلة مع مصمم المشروع.")}</p>
    <h2>${t("3D models and diagrams", "النماذج ثلاثية الأبعاد والرسومات")}</h2><p>${t("Models illustrate product shapes and applications. Colours and proportions may vary. Arrows and animations do not measure performance. Use approved project drawings for installation.", "توضح النماذج أشكال المنتجات وتطبيقاتها وقد تختلف الألوان والنسب. لا تقيس الأسهم والرسوم المتحركة الأداء. استخدم مخططات المشروع المعتمدة للتركيب.")}</p>
    <h2>${t("Copyright and trademarks", "حقوق النشر والعلامات التجارية")}</h2><p>${t("Respect the rights of SPF and other owners of logos, photographs, models and documents. Keep credit and copyright notices intact. Obtain permission for republication unless a licence or applicable law already allows it.", "احترم حقوق الشركة وأصحاب الشعارات والصور والنماذج والوثائق. احتفظ ببيانات النسب وإشعارات حقوق النشر. استأذن قبل إعادة النشر ما لم يسمح به ترخيص أو النظام المعمول به.")}</p>
    <h2>${t("External links and services", "الروابط والخدمات الخارجية")}</h2><p>${t("External sites, WhatsApp and email providers have their own terms and privacy policies. Review them before sharing project or contact details.", "للمواقع الخارجية وواتساب ومزودي البريد شروط وسياسات خصوصية خاصة بهم. راجعها قبل مشاركة معلومات المشروع أو بيانات التواصل.")}</p>
    ${link('privacy', n('privacy'), 'text-link')}
    ${link('contact', n('contact'), 'text-link')}
  </article>`;
}
function privacyPage() {
  return intro(n('privacy'), t("How SPF Company Limited handles inquiries, quotation drafts and browser storage.", "كيف تتعامل SPF Company Limited مع الاستفسارات ومسودات الطلبات وتخزين البيانات في المتصفح.")) + `<article class="privacy-copy">
    <small>${t("Draft for review", "مسودة للمراجعة")}</small>
    <h2>${t("Your inquiry", "استفسارك")}</h2><p>${t("SPF Company Limited in Dammam, Saudi Arabia uses the name, contact details and project information you send to answer questions and prepare quotations. Include only what we need to respond.", "تستخدم SPF Company Limited في الدمام بالسعودية الاسم وبيانات التواصل وتفاصيل المشروع التي ترسلها للرد وإعداد عروض الأسعار. أرسل فقط ما نحتاجه للرد.")}</p><p>${t("Opening a draft passes its contents to WhatsApp or your email app. WhatsApp links can also appear in browser history. SPF receives your message when you send it. Your provider handles drafts and messages under its own policy.", "عند فتح المسودة ينتقل محتواها إلى واتساب أو تطبيق البريد وقد تظهر روابط واتساب في سجل التصفح. تتلقى الشركة رسالتك عند إرسالها. يتعامل مزود الخدمة مع المسودات والرسائل وفق سياسته.")}</p>
    <h2>${t("On this device", "على هذا الجهاز")}</h2><p>${t("This browser remembers preferences and product selections. Saving a quote is optional. Up to five recent requests, including contact details, are stored here. The site removes expired copies on your next visit after 30 days. Anyone using this browser may see them.", "يتذكر المتصفح التفضيلات واختيارات المنتجات. حفظ الطلب اختياري ويشمل بيانات التواصل لآخر خمسة طلبات كحد أقصى. يحذف الموقع كل نسخة في أول زيارة بعد مرور 30 يومًا على حفظها. يمكن لمستخدمي المتصفح الاطلاع عليها.")}</p><p>${t("Delete individual or all saved requests on the quotation page. Clear site data in browser settings to remove preferences too. This does not erase downloads, browser history or messages already sent.", "احذف طلبًا أو جميع الطلبات المحفوظة من صفحة عرض السعر. لمسح التفضيلات أيضًا امسح بيانات الموقع في المتصفح. لا يؤثر ذلك على التنزيلات أو سجل التصفح أو الرسائل المرسلة.")}</p>
    ${link('quote', t("Manage saved requests", "إدارة الطلبات المحفوظة"), 'text-link')}
    <h2>${t("Hosting and privacy requests", "الاستضافة وطلبات الخصوصية")}</h2><p>${t("Cloudflare hosts this site and may process IP addresses and request details to serve and protect it. The 30 days apply only to browser copies. Contact SPF about retention of sent inquiries or to request access, a copy, correction or deletion.", "تستضيف Cloudflare الموقع وقد تعالج عنوان الإنترنت وبيانات الطلب لتشغيله وحمايته. تخص مهلة 30 يومًا نسخ المتصفح فقط. تواصل معنا للاستفسار عن مدة حفظ الرسائل أو لطلب الاطلاع على بياناتك أو نسخها أو تصحيحها أو حذفها.")}</p>
    <a class="text-link" dir="ltr" href="mailto:${XPS_EMAIL}">${XPS_EMAIL}</a>
    <a class="text-link" dir="ltr" href="tel:+${SALES_WHATSAPP}">${XPS_MOBILE}</a>
  </article>`;
}
function quoteForm() {
  return `<form id="request-form" data-kind="quote" novalidate>${quoteFields()}${formStep(3, t('Review your request','راجع طلبك'))}<details id="quote-preview"><summary>${t('Preview your message', 'معاينة الرسالة')}</summary><pre></pre></details><p class="privacy-note">${t("A quote request does not place an order or reserve stock.", "طلب عرض السعر لا يعني الشراء أو حجز المخزون.")} <a href="terms.html" target="_blank" rel="noopener">${n("terms")}</a></p><label class="save-request"><input type="checkbox" id="save-request"><span>${t("Save this request in this browser for 30 days (up to five requests). Avoid shared devices.", "احفظ الطلب في هذا المتصفح لمدة 30 يومًا (خمسة طلبات كحد أقصى). تجنب الأجهزة المشتركة.")}</span></label><button class="btn btn-primary" type="submit">${t('Open WhatsApp draft', 'افتح مسودة واتساب')}${icon()}</button><button class="btn btn-light" type="submit" value="email">${t('Open email draft', 'افتح مسودة بريد إلكتروني')}</button><div class="form-errors" id="form-errors" role="alert" hidden></div><div class="form-status" id="form-status" role="status" tabindex="-1"></div></form>${savedQuotesMarkup()}`;
}
const inquiryTypes = [['product', 'Product inquiry', 'استفسار عن منتج'], ['technical', 'Technical specification', 'مواصفات فنية'], ['project', 'Project support', 'دعم مشروع'], ['documents', 'Documentation request', 'طلب وثائق'], ['distributor', 'Distributor inquiry', 'استفسار توزيع'], ['general', 'General contact', 'تواصل عام']];
const inquiryApplications = [['none', 'Not specified', 'غير محدد'], ['block-insert','Block insert','حشوة البلوك'], ['roof', 'Roof', 'السقف'], ['wall', 'Wall', 'الجدار'], ['floor', 'Floor', 'الأرضية'], ['foundation', 'Foundation', 'الأساسات'], ['specialized', 'Specialized', 'متخصصة'], ['other', 'Other', 'أخرى']];
const inquiryGrades = [['advise', 'To be advised', 'حسب التوصية'], ['13','Type 13 · Block insert','النوع 13 · حشوة البلوك'], ['IV', 'Type IV', 'النوع IV'], ['VI', 'Type VI', 'النوع VI'], ['VII', 'Type VII', 'النوع VII'], ['V', 'Type V', 'النوع V']];
const labelOf = (list, value) => { const found = list.find(x => x[0] === value); return found ? t(found[1], found[2]) : value; };
function changeLanguage(next) {
  if (!supported(next)) return;
  const y = scrollY;
  const form = document.querySelector('#request-form[data-kind="contact"]');
  const draft = form && new FormData(form);
  const row = requestedDocument();
  const autoMessage = draft && row && [null, 'xps-board', 'block-insert'].find(id => draft.get('message') === requestMessage(row, id));
  if (draft && row && autoMessage !== undefined) draft.delete('message');
  const search = document.getElementById('resource-search')?.value;
  const productFilter = document.getElementById('resource-product')?.value;
  const filter = document.getElementById('resource-type')?.value;
  const expanded = document.querySelectorAll('.register-entry[open]');
  const selector = document.getElementById('selector-load');
  const selection = selector && [document.getElementById('selector-application').value, selector.value];
  const translateContext = route === 'quote' && quoteDraft.message === requestContext();
  lang = next;
  if (translateContext) quoteDraft.message = requestContext();
  save('stx-lang', lang);
  syncUrlLang(lang);
  render();
  if (selection) {
    document.getElementById('selector-application').value = selection[0];
    document.getElementById('selector-load').value = selection[1];
    updateSelector();
  }
  for (const entry of expanded) {
    document.querySelector('[data-record="' + entry.dataset.record + '"]').open = true;
  }
  if (draft) {
    const fields = document.getElementById('request-form').elements;
    updateFamily(fields, draft.get('family'));
    if (row && !draft.has('message')) fields.message.value = requestMessage(row, autoMessage);
    draft.forEach((value, key) => { fields.namedItem(key).value = value; });
  }
  if (filter) {
    document.getElementById('resource-search').value = search;
    document.getElementById('resource-product').value = productFilter;
    document.getElementById('resource-type').value = filter;
    renderResources();
  }
  if (document.getElementById('cart-dialog').open) showCart(false);
  scrollTo({top:y,behavior:'instant'});
}
function insertRequest() {
  return urlParams().get('product') === 'block-insert' && ['tds','reports','product','environment'].includes(requestedDocument()?.[0]);
}
function inquiryOptions(items, insert) {
  return items.filter(([v]) => (v === 'block-insert' || v === '13') === insert)
    .map(([v,en,ar]) => `<option value="${v}">${t(en,ar)}</option>`).join('');
}
function updateFamily(fields, family) {
  const insert = family === 'block-insert';
  fields.family.value = family;
  fields.application.innerHTML = inquiryOptions(inquiryApplications, insert);
  fields.grade.innerHTML = inquiryOptions(inquiryGrades, insert);
}
function prepareDocumentRequest() {
  const row = requestedDocument();
  if (!row) return;
  const fields = document.getElementById('request-form').elements;
  fields.topic.value = 'documents';
  fields.message.value = requestMessage(row);
  if (insertRequest()) {
    fields.grade.value = '13';
    fields.application.value = 'block-insert';
    return;
  }
  if (!['company','lab'].includes(row[0])) {
    fields.application.value = config.use || 'none';
    fields.grade.value = config.grade === 'recommend' ? 'advise' : config.grade;
  }
}
document.addEventListener('click', event => {
  if (!event.target.closest('[data-reset-library]')) return;
  const search = document.getElementById('resource-search');
  search.value = '';
  document.getElementById('resource-product').value = 'all';
  document.getElementById('resource-type').value = 'all';
  renderResources();
  search.focus();
});
function contactForm() {
  return `<form id="request-form" data-kind="contact"><div class="form-grid">${formStep(1, t('Your inquiry','موضوع الاستفسار'))}<div class="wide"><label class="field-label" for="inquiry-type">${t('What is this about?', 'ما موضوع الاستفسار؟')}</label><select id="inquiry-type" name="topic">${inquiryTypes.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join('')}</select></div><div class="wide"><label class="field-label" for="inquiry-family">${t("Product family", "فئة المنتج")}</label><select id="inquiry-family" name="family">${libraryProducts.slice(1).map(([v,en,ar])=>`<option value="${v}"${(v === "block-insert") === insertRequest() ? " selected" : ""}>${t(en,ar)}</option>`).join("")}</select></div><div><label class="field-label" for="inquiry-application">${t('Application (optional)', 'التطبيق (اختياري)')}</label><select id="inquiry-application" name="application">${inquiryOptions(inquiryApplications, insertRequest())}</select></div><div><label class="field-label" for="inquiry-grade">${t('Product grade (optional)', 'فئة المنتج (اختياري)')}</label><select id="inquiry-grade" name="grade">${inquiryOptions(inquiryGrades, insertRequest())}</select></div>${formStep(2, t('Contact details','بيانات التواصل'))}<div><label class="field-label" for="request-name">${t('Name', 'الاسم')} *</label><input id="request-name" name="name" required maxlength="120" autocomplete="name"></div><div><label class="field-label" for="request-email">${t('Email', 'البريد الإلكتروني')} *</label><input id="request-email" type="email" name="email" required maxlength="180" autocomplete="email" dir="ltr"></div><div><label class="field-label" for="request-company">${t('Company', 'الشركة')}</label><input id="request-company" name="company" maxlength="180" autocomplete="organization"></div><div><label class="field-label" for="request-phone">${t('Phone', 'الهاتف')}</label><input id="request-phone" name="phone" type="tel" maxlength="40" autocomplete="tel" dir="ltr"></div><div class="wide"><label class="field-label" for="request-message">${t('Project / inquiry details', 'تفاصيل المشروع / الاستفسار')} *</label><textarea id="request-message" name="message" required minlength="10" maxlength="5000" placeholder="${t('Application, location, quantity and required documents…', 'التطبيق والموقع والكمية والوثائق المطلوبة…')}"></textarea></div></div><p class="form-note">${t('Review the draft, then open it in your email app or download a copy.','راجع المسودة، ثم افتحها في تطبيق البريد أو نزّل نسخة منها.')}</p><button class="btn btn-primary" type="submit">${t('Prepare request', 'جهّز الطلب')}${icon()}</button><div class="form-status" id="form-status" role="status"></div><textarea class="request-output" id="request-output" readonly aria-label="${t('Prepared request text', 'نص الطلب المُجهّز')}"></textarea><div id="request-actions" class="actions"></div></form>`;
}
function validateQuote(data) {
  const errors = {};
  if (!quoteRoles.includes(data.role)) { errors.role = t('Choose your role.', 'اختر دورك.'); }
  const name = String(data.name || '').trim();
  if (name.length < 2) { errors.name = t('Enter your name (at least 2 characters).', 'أدخل اسمك (حرفان على الأقل).'); }
  else if (name.length > 100) { errors.name = t('Name must be 100 characters or fewer.', 'يجب ألا يتجاوز الاسم 100 حرف.'); }
  if (String(data.company || '').length > 100) { errors.company = t('Company must be 100 characters or fewer.', 'يجب ألا يتجاوز اسم الشركة 100 حرف.'); }
  const phone = normalizePhone(data.phone);
  if (phone && (!/^[\d\s+()-]{8,20}$/.test(phone) || phone.replace(/\D/g, '').length < 8 || phone.replace(/\D/g, '').length > 15)) { errors.phone = t('Enter a valid phone number (8–15 digits).', 'أدخل رقم هاتف صالحًا (8–15 رقمًا).'); }
  const email = String(data.email || '').trim();
  if (!phone && !email) { errors.phone = t("Enter a phone number or email address.", "أدخل رقم الهاتف أو البريد الإلكتروني."); }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { errors.email = t('Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صالحًا.'); }
  if (!validProduct(data.product)) { errors.product = t('Choose a product.', 'اختر منتجًا.'); }
  if (String(data.city || '').length > 80) { errors.city = t('City must be 80 characters or fewer.', 'يجب ألا يتجاوز اسم المدينة 80 حرفًا.'); }
  if (String(data.quantity || '').length > 80) { errors.quantity = t('Quantity must be 80 characters or fewer.', 'يجب ألا تتجاوز الكمية 80 حرفًا.'); }
  if (String(data.message || '').length > 2000) { errors.message = t('Message must be 2000 characters or fewer.', 'يجب ألا تتجاوز الرسالة 2000 حرف.'); }
  return errors;
}
function showQuoteErrors(form, errors, focus = true) {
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
  if (focus && keys.length) {
    const first = form.elements[keys[0]];
    if (first) { first.focus(); }
  }
}
function whatsAppText(request) {
  const lines = [
    t('New Quote Request — STAYROMAX XPS', 'طلب عرض سعر جديد — ستايروماكس XPS'),
    '',
    [t('Product', 'المنتج'), productLabel(request.product)],
    [t('City', 'المدينة'), request.city],
    [t('Quantity', 'الكمية'), request.quantity],
    [t('Project details', 'تفاصيل المشروع'), request.message]
  ];
  if (cart.length && request.product !== 'block-insert') {
    lines.push('', t('Board selection', 'الألواح المختارة'));
    cart.forEach((item, i) => lines.push(`${i + 1}. ${t('STAYROMAX XPS','ستايروماكس XPS')} — ${configLabel(item)} — ${item.quantity} ${t('boards', 'لوحًا')}`));
    const area = cart.reduce((sum,item) => sum + item.quantity, 0) * .75;
    lines.push([estimateText('volume'),totalsFor(cart)[2]]);
    lines.push([t('Nominal coverage','التغطية الاسمية'), `${area.toLocaleString(lang)} ${t('m²','م²')}`]);
  }
  lines.push('', t('Contact details','بيانات التواصل'),
    [t('Name','الاسم'),request.name], [t('Role','الدور'), roleLabel(request.role)],
    [t('Company','الشركة'),request.company], [t('Phone','الهاتف'),request.phone && isRtl(lang) ? '\u2066' + request.phone + '\u2069' : request.phone], [t('Email','البريد الإلكتروني'),request.email]);
  return lines.filter(line => !Array.isArray(line) || line[1]).map(line => Array.isArray(line) ? line.join(': ') : line).join('\n');
}
function normalizePhone(value) {
  return String(value || '').trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
}
function quoteValues(form) {
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) data[key] = data[key].trim();
  data.phone = normalizePhone(data.phone);
  return data;
}
function handleRequestEdit(event) {
  const form = event.target.closest('#request-form');
  if (!form) return;
  if (form.dataset.kind === 'quote') {
    if (event.target.name === 'product' && event.type === 'change') refreshSelection();
    updatePreview();
    if (form.querySelector('[aria-invalid]')) {
      const errors = validateQuote(quoteValues(form));
      showQuoteErrors(form, errors, false);
    }
  } else {
    if (event.target.name === 'family' && event.type === 'change') {
      const fields = form.elements;
      const row = requestedDocument();
      if (row && [undefined, 'xps-board', 'block-insert'].some(id => fields.message.value === requestMessage(row, id))) {
        fields.message.value = requestMessage(row, fields.family.value);
      }
      updateFamily(fields, fields.family.value);
    }
    clearInquiryOutput();
  }
}
function clearInquiryOutput() {
  const output = document.getElementById('request-output');
  if (!output || !output.classList.contains('visible')) return;
  output.value = '';
  output.classList.remove('visible');
  document.getElementById('request-actions').replaceChildren();
  document.getElementById('form-status').textContent = '';
}
document.addEventListener('input', handleRequestEdit);
document.addEventListener('change', handleRequestEdit);
function updatePreview() {
  const preview = document.getElementById('quote-preview');
  if (!preview || !preview.open) return;
  preview.querySelector('pre').textContent = whatsAppText(quoteValues(document.getElementById('request-form')));
}
document.addEventListener('toggle', event => {
  if (event.target.id === 'quote-preview') updatePreview();
}, true);

function submitQuote(form, channel) {
  const data = quoteValues(form);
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
    selection: data.product === 'block-insert' ? [] : cart.map(item => ({ ...item.config, quantity: item.quantity })),
    timestamp: new Date().toISOString(),
  };
  const remember = form.querySelector('#save-request').checked;
  const saved = remember && save('stayromax_quotes', readQuotes().concat(request).slice(-quoteLimit));
  const email = channel === "email";
  const body = encodeURIComponent(whatsAppText(request));
  const url = email ? `mailto:${XPS_EMAIL}?subject=STAYROMAX%20XPS&body=${body}` : `https://wa.me/${SALES_WHATSAPP}?text=${body}`;
  const popup = window.open(url, '_blank');
  const opened = Boolean(popup);
  if (popup) { popup.opener = null; }
  const status = document.getElementById('form-status');
  const parts = [
    !remember ? '' : saved
      ? t('Your request is saved in this browser.', 'حُفظ طلبك في هذا المتصفح.')
      : t('Your request could not be saved in this browser.', 'تعذّر حفظ طلبك في هذا المتصفح.'),
    email ? `<a class="text-link" href="${url}">${t('Reopen email draft', 'إعادة فتح مسودة البريد')}</a> · ${XPS_EMAIL}` : opened
      ? t('WhatsApp was opened in a new tab.', 'فُتح واتساب في تبويب جديد.')
      : `${t('WhatsApp was blocked by the browser.', 'حجب المتصفح فتح واتساب.')} <a class="text-link" href="${url}" target="_blank" rel="noopener">${t('Open the message', 'افتح الرسالة')}${icon()}</a>`,
  ];
  status.innerHTML = parts.join(' ');
  if (saved || (!remember && opened)) {
    form.reset();
    form.querySelectorAll('input, select, textarea').forEach(el => { el.value = ''; });
    Object.keys(quoteDraft).forEach(key => { quoteDraft[key] = ''; });
    renderSavedQuotes();
    refreshSelection();
    const preview = document.getElementById('quote-preview');
    if (preview) { preview.open = false; preview.querySelector('pre').textContent = ''; }
  }
  status.focus();
}
const quoteLimit = 5;
function readQuotes() {
  const stored = read('stayromax_quotes', []);
  const now = Date.now();
  const recent = Array.isArray(stored) ? stored.filter(item => {
    const age = now - Date.parse(item?.timestamp);
    return age >= 0 && age < 30 * 86400000;
  }).slice(-quoteLimit) : [];
  if (!Array.isArray(stored) || recent.length !== stored.length) save('stayromax_quotes', recent);
  return recent;
}
const quoteStamp = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' });
};
function savedQuotesMarkup() {
  const quotes = readQuotes();
  return `<section class="saved-quotes" id="saved-quotes" aria-labelledby="saved-quotes-title"${quotes.length ? '' : ' hidden'}><h2 id="saved-quotes-title" style="font-size:22px">${t('Saved requests', 'الطلبات المحفوظة')}</h2><p class="form-note">${t('Stored only in this browser. Delete them at any time.', 'محفوظة في هذا المتصفح فقط. يمكنك حذفها في أي وقت.')}</p><ul class="saved-quote-list">${quotes.map((q, i) => `<li class="saved-quote"><div><strong>${escape(q.name || '')}</strong><p>${escape(productLabel(q.product || ''))} · ${escape(quoteStamp(q.timestamp))}</p>${Array.isArray(q.selection) ? q.selection.filter(Boolean).map(item => `<p>${escape(configLabel(clean(item)))} × ${clean(item).quantity}</p>`).join('') : ''}</div><button type="button" class="remove-item" data-quote-remove="${i}" aria-label="${t('Delete request', 'احذف الطلب')} ${i + 1}">×</button></li>`).join('')}</ul><button type="button" class="btn btn-light" data-quote-clear>${t('Clear all saved requests', 'احذف كل الطلبات المحفوظة')}</button></section>`;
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
function formStep(number, title) {
  return `<div class="form-step wide"><span aria-hidden="true">${number}</span><h2>${title}</h2></div>`;
}
const estimateCopy = {
 "area": [
  "Area",
  "المساحة",
  "رقبہ",
  "क्षेत्र"
 ],
 "more": [
  "Add area",
  "أضف مساحة",
  "رقبہ شامل کریں",
  "क्षेत्र जोड़ें"
 ],
 "waste": [
  "Cutting allowance (%)",
  "نسبة هدر القص (%)",
  "کٹائی کی اضافی مقدار (%)",
  "कटाई के लिए अतिरिक्त मात्रा (%)"
 ],
 "rule": [
  "Areas are combined before rounding up to whole boards.",
  "تُجمع المساحات قبل التقريب لأعلى إلى عدد صحيح من الألواح.",
  "تمام رقبے جمع کرنے کے بعد بورڈز کی تعداد اگلے مکمل عدد تک بڑھائی جاتی ہے۔",
  "सभी क्षेत्रों को जोड़कर बोर्ड की संख्या अगले पूर्ण अंक तक बढ़ाई जाती है।"
 ],
 "limit": [
  "Split this estimate into quantities of up to 9,999 boards.",
  "قسّم التقدير إلى كميات لا تتجاوز كل منها 9,999 لوحًا.",
  "تخمینہ تقسیم کریں۔ ہر حصے میں زیادہ سے زیادہ 9,999 بورڈ رکھیں۔",
  "अनुमान को अधिकतम 9,999 बोर्ड के हिस्सों में बाँटें।"
 ],
 "volume": [
  "Material volume",
  "حجم المادة",
  "مواد کا حجم",
  "सामग्री का आयतन"
 ],
 "download": [
  "Download selection PDF",
  "تنزيل الاختيارات بصيغة PDF",
  "انتخاب کی PDF ڈاؤن لوڈ کریں",
  "चयन की PDF डाउनलोड करें"
 ],
 "title": [
  "Board selection",
  "الألواح المختارة",
  "منتخب بورڈ",
  "बोर्ड चयन"
 ],
 "open": [
  "Reopen this selection",
  "فتح هذه الاختيارات",
  "انتخاب دوبارہ کھولیں",
  "चयन फिर से खोलें"
 ],
 "note": [
  "Selection summary only. Confirm specifications and availability with SPF.",
  "ملخص للاختيارات فقط. يرجى تأكيد المواصفات والتوفر مع المصنع.",
  "یہ صرف انتخاب کا خلاصہ ہے۔ تفصیلات اور دستیابی کی تصدیق SPF سے کریں۔",
  "यह केवल चयन का सारांश है। विनिर्देशों और उपलब्धता की पुष्टि SPF से करें।"
 ],
 "fail": [
  "Could not create the PDF. Please try again.",
  "تعذّر إنشاء الملف. حاول مرة أخرى.",
  "PDF نہیں بن سکی۔ دوبارہ کوشش کریں۔",
  "PDF नहीं बन सकी। फिर प्रयास करें।"
 ],
 "bad": [
  "This selection link is invalid.",
  "رابط الاختيارات غير صالح.",
  "انتخاب کا لنک درست نہیں ہے۔",
  "चयन का लिंक अमान्य है।"
 ],
 "full": [
  "The basket can hold up to 100 selections.",
  "تتسع السلة لمئة اختيار كحد أقصى.",
  "ٹوکری میں زیادہ سے زیادہ 100 انتخاب رکھ سکتے ہیں۔",
  "टोकरी में अधिकतम 100 चयन रख सकते हैं।"
 ],
 "net": [
  "Project area",
  "مساحة المشروع",
  "منصوبے کا رقبہ",
  "परियोजना क्षेत्र"
 ],
 "gross": [
  "Board coverage includes any extra boards you added for cutting.",
  "تشمل التغطية أي ألواح إضافية أضفتها لهدر القص.",
  "کوریج میں کٹائی کے لیے شامل کیے گئے اضافی بورڈ بھی شامل ہیں۔",
  "कवरेज में कटाई के लिए जोड़े गए अतिरिक्त बोर्ड भी शामिल हैं।"
 ]
};
function estimateText(key) {
  return estimateCopy[key][{en:0,ar:1,ur:2,hi:3}[lang]];
}
function totalsFor(items) {
  const count=items.reduce((sum,item)=>sum+item.quantity,0);
  const volume=items.reduce((sum,item)=>sum+item.quantity*item.config.thickness*75,0)/100000;
  return [count.toLocaleString(lang),(count*.75).toLocaleString(lang)+' '+t('m²','م²'),
    volume.toLocaleString(lang,{maximumFractionDigits:5})+' m³'];
}
function summaryLabels() {
  return [t('Boards','عدد الألواح'),t('Nominal coverage','التغطية الاسمية'),estimateText('volume')];
}
function downloadButton(scope) {
  return `<button type="button" class="text-link selection-download" data-pdf="${scope}">${estimateText('download')} ↓</button>`;
}
function boardTotals(items=cart) {
  const labels=summaryLabels();
  return `<div class="board-totals" ${items===cart?'data-basket-totals':''}>${totalsFor(items).map((value,i)=>`<div><strong><bdi>${value}</bdi></strong>${labels[i]}</div>`).join('')}</div>`;
}
// Versioned, compact QR fields. No customer data or storage identifiers.
const shareFields = [[25,30,40,50,60,70,75,100,150,200],['shiplap','square'],['recommend','IV','VI','VII','V'],['','roof','wall','floor','foundation','specialized']];
function selectionLink(items) {
  const codes=items.map(({config:c,quantity})=>[c.thickness,c.edge,c.grade,c.use].map((v,i)=>shareFields[i].indexOf(v)).join('')+quantity.toString(36).padStart(3,'0'));
  return siteOrigin+pagePath('cart',lang)+'?boards=1'+codes.join('');
}
function sharedBoards() {
  const value=urlParams().get('boards')||'';
  if(!/^1(?:[0-9][01][0-4][0-5][a-z0-9]{3}){1,100}$/.test(value)) return [];
  const items=[];
  for(let i=1;i<value.length;i+=7) {
    const [thickness,edge,grade,use]=shareFields.map((field,k)=>field[value[i+k]]);
    const quantity=parseInt(value.slice(i+4,i+7),36);
    if(!quantity||quantity>9999)return [];
    items.push(cartItem({thickness,edge,grade,use,quantity}));
  }
  return items;
}
function sharedPage() {
  const items=sharedBoards();
  if(!items.length)return intro(estimateText('bad'),'')+link('products');
  return intro(estimateText('title'),estimateText('note'))+
    items.map(c=>`<p class="selection-line"><bdi>STAYROMAX XPS × ${c.quantity}</bdi> · ${configLabel(c)}</p>`).join('')+
    boardTotals(items)+`<div class="actions"><button class="btn btn-primary" data-import-boards>${t('Add to quote','أضف إلى طلب السعر')}</button>${downloadButton('shared')}</div>`;
}
document.addEventListener('click',async event=>{
  if(event.target.closest('[data-import-boards]')) {
    const items=sharedBoards();
    if(!items.length)return;
    if(cart.length+items.length>100)return notify(estimateText('full'));
    cart.push(...items);
    history.replaceState(null,'',location.pathname);
    persistCart();
    return;
  }
  const button=event.target.closest('[data-pdf]');
  if(!button || button.disabled)return;
  const scope=button.dataset.pdf;
  const count=document.querySelector('[data-config=quantity]');
  if(scope==='single' && count && !count.reportValidity())return;
  const items=scope==='single'?[cartItem(config)]:scope==='shared'?sharedBoards():cart.map(cartItem);
  if(!items.length)return;
  button.disabled=true;
  button.setAttribute('aria-busy','true');
  try {
    const data={
      lang,rtl:isRtl(lang),url:selectionLink(items),title:estimateText('title'),open:estimateText('open'),
      note:estimateText('note'),contact:XPS_EMAIL+'   /   '+XPS_MOBILE,
      labels:summaryLabels(),totals:totalsFor(items),lines:items.map(c=>{
        const g=productGrades.find(grade=>grade.id===c.config.grade);
        const properties=g ? [
          t('Density','الكثافة')+' \u2066'+g.density+' kg/m³\u2069',
          t('Flexural strength','مقاومة الانحناء')+' \u2066'+g.flexural+' kPa\u2069',
          t('Compressive resistance at 10% deformation','مقاومة الانضغاط عند تشوه 10%')+' \u2066'+g.compressive+' kPa\u2069'
        ].join('    ·    ') : t('Grade to be advised','الفئة حسب التوصية');
        return {label:configLabel(c),values:totalsFor([c]),properties};
      })
    };
    const {downloadSelection}=await import('./selection-pdf.js');
    await downloadSelection(data);
  } catch(error) {
    console.error(error);
    notify(estimateText('fail'));
  } finally {
    button.disabled=false;
    button.removeAttribute('aria-busy');
  }
});

function selectionSummary(product = quoteDraft.product) {
  if (product === 'block-insert') {
    return `<section class="request-selection"><h2>${productLabel(product)}</h2>
      <img src="assets/images/xps-block-insert.webp" alt="" style="width:100%;max-height:220px;object-fit:contain">
      <p>${t("Include the block drawing and cavity dimensions. Saved insulation boards are excluded from this request.","أرفق رسم البلوك وأبعاد التجويف. لا يشمل هذا الطلب ألواح العزل المحفوظة.")}</p></section>`;
  }
  if (!cart.length && urlParams().has('grade') && requestContext()) {
    return `<section class="request-selection"><h2>${t('Technical review','المراجعة الفنية')}</h2><p>${t('Your selection is in the project details. Include the expected loads and assembly details for SPF to review.','أدرجنا اختيارك في تفاصيل المشروع. أضف الأحمال المتوقعة وطبقات التركيب ليراجعها فريق المصنع.')}</p></section>`;
  }
  return `<section class="request-selection"><div class="selection-heading">
    <h2>${t('Your selection','اختياراتك')}</h2>
    ${cart.length ? `<button type="button" data-open-cart>${t('Edit basket','تعديل السلة')}</button>` : ''}
    </div>
    <div class="selection-visual">${boardDrawing()}</div>
    ${cart.length ? boardTotals() + downloadButton("basket") + cart.map(c=>`<div class="selection-line">
      <strong>${t('STAYROMAX XPS','ستايروماكس XPS')} × ${c.quantity}</strong><p>${configLabel(c)}</p></div>`).join('') +
      `<p>${estimateText('gross')}</p>`
      : `<p>${t('No boards selected. Describe your project below or add a board to specify its grade and thickness.', 'لم تحدّد ألواحًا بعد. صِف مشروعك في النموذج أو أضف لوحًا لتحديد الفئة والسماكة.')}</p>
        <a class="text-link" href="index.html#configure">${t('Choose a board','اختر لوحًا')}${icon()}</a>`}
  </section>`;
}
function factoryContact() {
  return `<section class="factory-contact">
    <img src="${assets.factory}" srcset="${assets.factorySet}" sizes="(max-width:850px) 95vw, 420px" alt="${t('SPF factory entrance in Dammam','مدخل المصنع في الدمام')}">
    <div><h2>${t('SPF Company Limited','SPF Company Limited')}</h2>
    ${factoryAddress()}
    <a href="tel:+${SALES_WHATSAPP}">${t('XPS mobile','جوال XPS')}<bdi dir="ltr">${XPS_MOBILE}</bdi></a>
    <a href="mailto:${XPS_EMAIL}">${t('Email','البريد الإلكتروني')}<bdi dir="ltr">${XPS_EMAIL}</bdi></a>
    <a href="https://wa.me/${SALES_WHATSAPP}" target="_blank" rel="noopener">${t('XPS WhatsApp','واتساب XPS')}<bdi dir="ltr">${XPS_MOBILE}</bdi></a>
    </div></section>`;
}
function formPage(quote=false) {
  const doc = !quote && requestedDocument();
  const review = quote && urlParams().has('grade') && requestContext();
  const heading = review ? t('Request a grade review', 'اطلب مراجعة الفئة') : quote ? t('Request a project quote','اطلب عرض سعر لمشروعك') :
    doc ? t('Request documentation','طلب وثائق') : t('Contact STAYROMAX XPS','تواصل مع ستايروماكس XPS');
  const description = review || (quote && urlParams().has('application') && requestContext()) || (quote ? t('Tell us about your project and request a quote by WhatsApp or email.', 'أدخل تفاصيل مشروعك واطلب عرض سعر عبر واتساب أو البريد الإلكتروني.') :
    doc ? t(doc[1], doc[2]) : t('Call the XPS team, start a WhatsApp chat or prepare an email inquiry.', 'اتصل بفريق XPS أو تواصل عبر واتساب أو جهّز استفسارك بالبريد الإلكتروني.'));
  return intro(heading,description) + `<div class="request-layout">
    <div class="request-main"><p class="privacy-note">${t("SPF uses the details you send to respond. Opening a draft shares its contents with WhatsApp or your email app. Press Send to deliver it to SPF.", "نستخدم بياناتك للرد. فتح المسودة يشارك محتواها مع واتساب أو تطبيق البريد. اضغط إرسال لتصل إلى الشركة.")} <a href="privacy.html" target="_blank" rel="noopener">${n("privacy")}</a></p>${quote ? quoteForm() : contactForm()}</div>
    <aside>${quote ? `<div id="quote-items">${selectionSummary()}</div>` : factoryContact()}
      <div class="request-route">${quote ? `<div class="xps-direct"><a href="tel:+${SALES_WHATSAPP}" dir="ltr">${XPS_MOBILE}</a><a href="mailto:${XPS_EMAIL}" dir="ltr">${XPS_EMAIL}</a></div>` : ''}${quote ? link('contact', t('Contact the XPS team','تواصل مع فريق XPS') + icon(),'text-link') :
        link('quote',t('Request a project quote','اطلب عرض سعر لمشروعك') + icon(),'text-link')}</div>
    </aside></div>`;
}
function refreshSelection() {
  clearInquiryOutput();
  const box = document.getElementById('quote-items');
  if (box) {
    const product = document.getElementById('request-product').value;
    box.innerHTML = selectionSummary(product);
    localizeLinks();
    document.getElementById('request-quantity-hint').hidden = !cart.length || product === 'block-insert';
  }
  updatePreview();
}

function updateMotionControl() {
  const control = document.getElementById('motion-control');
  const label = paused ? t('Resume motion','استئناف الحركة') : t('Pause motion','إيقاف الحركة');
  control.title = label;
  control.setAttribute('aria-label',label);
  control.setAttribute('aria-pressed',String(paused));
  control.hidden = !['home','products','product','applications'].includes(route);
  control.innerHTML = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">${paused
    ? '<path d="M6 4a1 1 0 0 1 1.5-.87l13 8a1 1 0 0 1 0 1.74l-13 8A1 1 0 0 1 6 20Z"/>'
    : '<rect x="5.5" y="4" width="4" height="16" rx="1.4"/><rect x="14.5" y="4" width="4" height="16" rx="1.4"/>'}</svg>`;
}

function floatingControls() {
  updateMotionControl();
  let chat = document.getElementById('xps-whatsapp');
  if (!chat) {
    chat = document.createElement('a');
    chat.id = 'xps-whatsapp';
    chat.href = `https://wa.me/${SALES_WHATSAPP}`;
    chat.target = '_blank';
    chat.rel = 'noopener noreferrer';
    chat.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path fill-rule="evenodd" d="M12 1a10.9 10.9 0 1 1-5.23 20.47L1 23l1.56-5.62A10.9 10.9 0 0 1 12 1Zm0 1.9a9 9 0 0 0-7.52 13.95l.21.34-.92 3.27 3.28-.87.34.2A9 9 0 1 0 12 2.9Z"/>
      <path d="M8.3 6.6c.3 0 .55.04.7.4l1.05 2.48c.12.29.07.48-.1.71l-.85 1.04c-.13.15-.15.31-.03.52.93 1.61 2.2 2.69 3.92 3.39.27.11.43.06.58-.13l1.18-1.42c.17-.2.35-.24.62-.13l2.52 1.18c.27.13.38.23.36.54-.05 1.6-1.35 2.67-3.09 2.67-2.69 0-6.69-2.64-8.47-5.85-1.15-2.09-.83-3.97.44-5.14.31-.28.61-.26 1.17-.26Z"/>
    </svg>`;
    const quickContact = document.createElement('aside');
    document.getElementById('motion-control').after(quickContact);
    quickContact.append(chat);
  }
  chat.title = t('Chat with the XPS team on WhatsApp','تواصل مع فريق العزل عبر واتساب');
  chat.setAttribute('aria-label',chat.title);
  chat.parentElement.setAttribute('aria-label',n('contact'));
}
let previousPage;
function render(){if(!document.getElementById('site-header')||!document.getElementById('main')||!document.getElementById('site-footer'))return;route=(location.hash.startsWith('#/')?location.hash.slice(2).split('?')[0]:'')||document.body.dataset.page||'home';if(!names[route])route='home';
  if (route === 'products' && previousPage !== route) config.thickness = 100;
  previousPage = route;
  if(route==='quote'){const requested=urlParams().get('product');if(!quoteDraft.product)quoteDraft.product=validProduct(requested)?requested:(cart.length?'xps-board':'');}document.documentElement.lang=lang;document.documentElement.dir=isRtl(lang)?'rtl':'ltr';document.body.dir=document.documentElement.dir;document.body.dataset.route=route;updateMetadata();document.getElementById('cart-dialog')?.setAttribute('aria-label',t('Your selection','اختياراتك'));document.getElementById('site-header').innerHTML=header();const pages={terms:termsPage,privacy:privacyPage,products:productsPage,product:productPage,solutions:solutionsPage,applications:applicationsPage,manufacturing:manufacturingPage,quality:qualityPage,resources:resourcesPage,projects:projectsPage,about:aboutPage,careers:careersPage,contact:()=>formPage(false),quote:()=>formPage(true),cart:()=>urlParams().has('boards')?sharedPage():intro(n('cart'),t('Your saved product configurations.','مواصفات المنتجات المحفوظة.'))+cartContent()};document.getElementById('main').innerHTML=route==='home'?home():`<section class="route-page"><div class="wrap">${pages[route]()}</div></section>`;if(route==='projects')filterProjects();if(route==='solutions'){document.getElementById('selector-application').value=application;updateSelector();}if(route==='home')setupDocumentStack();if(route==='resources')renderResources();if(route==='contact')prepareDocumentRequest();document.getElementById('site-footer').innerHTML=footer();floatingControls();document.getElementById('skip-link').textContent=t('Skip to content','انتقل إلى المحتوى');localizeLinks();dispatch('config',config);dispatch('route',route);}
function dispatch(name,detail){document.dispatchEvent(new CustomEvent('stayromax:'+name,{detail}))}
function sync(){config=clean(config);document.querySelectorAll('[data-volume]').forEach(el=>el.textContent=totalsFor([{config,quantity:config.quantity}])[2]);refreshChoices();save(CONFIG_KEY,config);dispatch('config',config);document.querySelectorAll('[data-edge]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.edge===config.edge));document.querySelectorAll('[data-coverage]').forEach(e=>e.textContent=(config.quantity*.75).toLocaleString(lang,{maximumFractionDigits:2})+' '+t('m² nominal','م² اسميًا'));document.querySelectorAll('.spec-table:not(.grade-table)').forEach(e=>e.outerHTML=table());}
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
function persistCart(quantityOnly=false){cartState={items:cart,updatedAt:new Date().toISOString(),version:(cartState.version||0)+1};save(CART_KEY,cartState);const total=cart.reduce((s,c)=>s+c.quantity,0);document.querySelectorAll('[data-count]').forEach(e=>e.textContent=total);document.querySelector('.basket-button')?.setAttribute('aria-label',basketLabel(total));if (quantityOnly) {
  document.querySelectorAll('[data-cart-quantity]').forEach(input => {
    const item = cart.find(entry => entry.id === input.dataset.cartQuantity);
    if (!item) return;
    input.value = item.quantity;
    input.closest('.cart-item').querySelector('[data-line-coverage]').textContent = (item.quantity * .75).toLocaleString(lang) + ' ' + t('m² nominal coverage','م² تغطية اسمية');
  });
  document.querySelectorAll('[data-basket-totals]').forEach(box => { box.outerHTML = boardTotals(); });
} else {
  if (document.getElementById('cart-dialog').open) showCart(false);
  if (route === 'cart') render();
}
refreshSelection();}
function showCart(open=true){const dialog=document.getElementById('cart-dialog');dialog.innerHTML=`<div class="drawer-inner"><div class="drawer-top"><h2>${n('cart')}</h2><button class="drawer-close" data-close-cart aria-label="${t('Close selection','إغلاق الاختيارات')}">×</button></div>${cartContent(true)}</div>`;if(open&&!dialog.open)dialog.showModal()}
let inspectionStart = 0;
window.addEventListener('scroll', () => {
  if (inspect && Math.abs(window.scrollY - inspectionStart) > 12) setInspect(false);
}, { passive: true });

let inspectOrigin;
function setInspect(value, trigger){
  if (value && route === 'home' && window.innerWidth <= 850) {
    const slot = trigger?.closest('.story-chapter')?.querySelector('.mobile-board-slot');
    slot?.scrollIntoView?.({block:'center', behavior:'instant'});
  }
  if (value && route === 'product') document.querySelector('.product-visual')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  if (value) inspectionStart = window.scrollY;
  const macro = document.querySelector('[data-macro]');
  if (macro) {
    macro.firstChild.nodeValue = value
      ? t('Exit close-up', 'إنهاء العرض المقرّب')
      : t('Inspect the edge detail', 'افحص تفاصيل الحافة');
  }
  inspect=value;document.body.dataset.inspect=String(inspect);dispatch('mode',inspect?'inspect':'story');
  const canvas = document.getElementById('product-canvas');
  if (inspect) {
    inspectOrigin = trigger;
    if (canvas?.tabIndex === 0) canvas.focus({preventScroll:true});
  } else {
    if (canvas && document.activeElement === canvas) inspectOrigin?.focus({preventScroll:true});
    inspectOrigin = null;
  }
  document.querySelectorAll('button[data-inspect]').forEach(b=>b.textContent=inspect?t('Exit 360° view','إنهاء عرض 360°'):t('Inspect in 360°','فحص بزاوية 360°'));if(inspect)notify(t('Drag to rotate. Use the button or Escape to exit.','اسحب للتدوير. استخدم الزر أو Escape للخروج.'))}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.matches('[data-language]')){changeLanguage(b.dataset.language);document.querySelector('.locale-picker summary')?.focus({preventScroll:true});return;}if(b.matches('[data-menu]')){setNavigation(b.getAttribute('aria-expanded') !== 'true')}if(b.matches('[data-edge]')){config.edge=b.dataset.edge;sync()}
if(b.matches('[data-sample]')){
  showInsert=b.dataset.sample==='insert';
  document.querySelectorAll('[data-sample]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  document.getElementById('product-result').innerHTML=productStage(showInsert);
  document.getElementById('product-grades-title').parentElement.hidden=showInsert;
  document.getElementById('insert-title').parentElement.hidden=!showInsert;
  const url=new URL(location.href);
  if(showInsert)url.searchParams.set('sample','insert');else url.searchParams.delete('sample');
  history.replaceState(null,'',url);
  localizeLinks();
}
if(b.matches('[data-application]')){application=b.dataset.application;const selector=document.getElementById('selector-application');if(selector){selector.value=application;updateSelector()}document.getElementById('application-copy').innerHTML=applicationContent();if(route==='applications'){const url=new URL(location.href);url.searchParams.set('application',application);history.replaceState(null,'',url);}const discuss=document.querySelector('[data-discuss]');if(discuss)discuss.href=applicationQuoteLink();if(['roof','wall','floor','foundation','specialized'].includes(application))dispatch('application',application)}if(b.matches('[data-configure-use]')){config.use=application;sync()}if(b.matches('[data-grade]')){config.grade=b.dataset.grade;sync()}if(b.matches('[data-add]')){const q=document.querySelector('[data-config=quantity]');if(q&&!q.reportValidity())return;sync();const variant=variantKey(config);const match=cart.find(c=>c.variantId===variant);if(!match && cart.length>=100)return notify(estimateText('full'));if(match && match.quantity+config.quantity>9999)return notify(estimateText('limit'));if(match){match.quantity=Math.min(9999,match.quantity+config.quantity);match.config.quantity=match.quantity;}else cart.push(cartItem({config:{...config}}));persistCart();showCart()}if(b.matches('[data-open-cart]'))showCart();if(b.matches('[data-close-cart]'))document.getElementById('cart-dialog').close();if(b.matches('[data-remove]')){cart=cart.filter(c=>c.id!==b.dataset.remove);persistCart()}if(b.matches('[data-quote-remove]'))removeSavedQuote(Number(b.dataset.quoteRemove));if(b.matches('[data-quote-clear]'))clearSavedQuotes();if(b.matches('button[data-inspect],[data-macro]'))setInspect(!inspect,b);if(b.id==='motion-control'){paused=!paused;dispatch('pause',paused);updateMotionControl();if(window.stayromaxLenis){paused?window.stayromaxLenis.stop():window.stayromaxLenis.start();}}if(b.matches('a[href^="#/"]')){document.getElementById('cart-dialog').close();setInspect(false);if(location.hash===b.getAttribute('href'))scrollTo({top:0,behavior:paused?'instant':'smooth'});} });

document.addEventListener('change',e=>{if(e.target.closest('#request-form[data-kind=quote]')&&e.target.name)quoteDraft[e.target.name]=e.target.value;if(e.target.matches('[data-config]')){if(!e.target.reportValidity())return;config[e.target.dataset.config]=e.target.value;sync()}if(e.target.matches('[data-cart-quantity]')){const item=cart.find(c=>c.id===e.target.dataset.cartQuantity);if(!e.target.reportValidity()){if(item)e.target.value=item.quantity;return;}if(item){item.quantity=clean({quantity:e.target.value}).quantity;item.config.quantity=item.quantity;}persistCart(true)}if(e.target.id==='selector-application')document.getElementById('selector-load').value='';if(e.target.id==='selector-load'||e.target.id==='selector-application'){updateSelector()}if(e.target.id==='resource-type'||e.target.id==='resource-product'){renderResources()}});
document.addEventListener('input',e=>{if(e.target.closest('#request-form[data-kind=quote]')&&e.target.name)quoteDraft[e.target.name]=e.target.value;if(e.target.id==='resource-search'){renderResources()}});
document.addEventListener('submit',e=>{if(e.target.id!=='request-form')return;e.preventDefault();if(e.target.dataset.kind==='quote'){submitQuote(e.target,e.submitter?.value);return;}if(!e.target.reportValidity())return;const d=new FormData(e.target);const text=[t('STAYROMAX — Request draft (not sent)','ستايروماكس — مسودة طلب (لم تُرسل)'),`${t('Name','الاسم')}: ${d.get('name')}`,`${t('Email','البريد')}: ${d.get('email')}`,`${t('Company','الشركة')}: ${d.get('company')}`,`${t('Phone','الهاتف')}: ${d.get('phone')}`,`${t('Inquiry type','نوع الاستفسار')}: ${labelOf(inquiryTypes,d.get('topic'))}`,`${t("Product family", "فئة المنتج")}: ${labelOf(libraryProducts,d.get('family'))}`,`${t('Application','التطبيق')}: ${labelOf(inquiryApplications,d.get('application'))}`,`${t('Product grade','فئة المنتج')}: ${labelOf(inquiryGrades,d.get('grade'))}`,'',...(d.get('family') === 'block-insert' ? [] : cart).map((c,i)=>`${i+1}. ${t('STAYROMAX XPS','ستايروماكس XPS')} — ${configLabel(c)} — ${c.quantity} ${t('boards','لوحًا')} — ${(c.quantity*.75).toFixed(2)} m²`),'',String(d.get('message')),'',nominalNote()].join('\n');const output=document.getElementById('request-output');output.value=text;output.classList.add('visible');document.getElementById('form-status').textContent=t('Draft ready. Review it before sending from your email app.','المسودة جاهزة. راجعها قبل الإرسال من تطبيق البريد.');document.getElementById('request-actions').innerHTML=`<a id="email-request" class="btn btn-primary">${t('Open email draft','افتح مسودة البريد')}${icon()}</a><button type="button" class="btn btn-light" id="download-request">${t('Download request (.txt)','تنزيل الطلب (.txt)')}${icon('download')}</button>`;document.getElementById('email-request').href='mailto:'+XPS_EMAIL+'?subject='+encodeURIComponent(labelOf(inquiryTypes,d.get('topic'))+' · STAYROMAX')+'&body='+encodeURIComponent(text);document.getElementById('download-request').onclick=()=>{const url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='STAYROMAX-request.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};});
window.addEventListener('hashchange',()=>{if(location.hash==='#compare-title' && route==='solutions')document.getElementById('compare-title').open=true;if(!location.hash.startsWith('#/'))return;setInspect(false);render();scrollTo({top:0,behavior:'instant'});document.getElementById('main')?.focus({preventScroll:true})});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{paused=e.matches;dispatch('pause',paused);if(window.stayromaxLenis){paused?window.stayromaxLenis.stop():window.stayromaxLenis.start()}updateMotionControl()});
readQuotes();
quoteDraft.message = requestContext();
styleOnce('quote-form-styles',quoteCss);
render();
window.StayromaxApp={getConfig:()=>({...config}),getLanguage:()=>lang,getQuotes:readQuotes};
})();
