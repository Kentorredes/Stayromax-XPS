/* Knowledge Centre, FAQ, Articles, Energy, Installation, News and Export pages.
   Language comes from <html lang>. Content data lives in xps-portal-data.js. */
(function () {
  'use strict';

  const ORIGIN = 'https://stayromax-xps.pages.dev';
  const LANGS = { en: 0, ar: 1, hi: 2, ur: 3 };
  const RTL = ['ar', 'ur'];
  let lang = document.documentElement.lang || 'en';
  if (!(lang in LANGS)) { lang = 'en'; }
  const LI = LANGS[lang];

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const T = (en, ar, hi, ur) => [en, ar, hi, ur][LI] || en;
  const P = arr => (Array.isArray(arr) ? (arr[LI] || arr[0] || '') : (arr || ''));
  const D = window.XPS_PORTAL_DATA || {};

  const root = '../';
  const homeHref = () => root + (lang === 'en' ? 'index.html' : lang + '.html');
  const pageHref = slug => root + (lang === 'en' ? slug + '.html' : lang + '-' + slug + '.html');
  const portalHref = (section, l) => root + section + '/' + ((l || lang) === 'en' ? 'index.html' : (l || lang) + '.html');
  const contactHref = () => pageHref('contact');
  const quoteHref = () => pageHref('quote');
  const resourcesHref = () => pageHref('resources');
  const qualityHref = () => pageHref('quality');

  function langSwitch() {
    const path = location.pathname;
    const dir = path.slice(0, path.lastIndexOf('/') + 1);
    const query = location.search;
    return '<div class="portal-lang" role="group" aria-label="' + esc(T('Language', 'اللغة', 'भाषा', 'زبان')) + '">' +
      Object.keys(LANGS).map(code => {
        const file = code === 'en' ? 'index.html' : code + '.html';
        return '<a href="' + esc(dir + file + query) + '" lang="' + code + '"' + (code === lang ? ' aria-current="true"' : '') + '>' +
          ({ en: 'EN', ar: 'عربي', hi: 'हिंदी', ur: 'اردو' }[code]) + '</a>';
      }).join('') + '</div>';
  }

  function header() {
    const current = document.body.dataset.portal;
    const links = [
      [homeHref(), T('Home', 'الرئيسية', 'होम', 'ہوم'), 'home'],
      [pageHref('products'), T('Products', 'المنتجات', 'उत्पाद', 'پروڈکٹس'), 'products'],
      [pageHref('applications'), T('Applications', 'التطبيقات', 'अनुप्रयोग', 'ایپلیکیشنز'), 'applications'],
      [resourcesHref(), T('Resources', 'الموارد الفنية', 'संसाधन', 'وسائل'), 'resources'],
      [qualityHref(), T('Quality', 'الجودة', 'गुणवत्ता', 'کوالٹی'), 'quality'],
      [portalHref('knowledge'), T('Knowledge', 'المعرفة', 'ज्ञान', 'علم'), 'knowledge'],
      [portalHref('export'), T('Export', 'التصدير', 'निर्यात', 'برآمد'), 'export'],
      [contactHref(), T('Contact', 'تواصل', 'संपर्क', 'رابطہ'), 'contact'],
    ];
    return '<header class="site-header portal-header" id="site-header"><div class="header-inner">' +
      '<a class="brand" href="' + esc(homeHref()) + '" aria-label="STAYROMAX home"><img src="' + root + 'Logos/stayromax-vector- SVG.svg" alt="STAYROMAX" width="151" height="43"><span>XPS<br>INSULATION</span></a>' +
      '<nav class="nav" id="portal-nav" aria-label="' + esc(T('Main navigation', 'التنقل الرئيسي', 'मुख्य नेविगेशन', 'مین نیویگیشن')) + '">' +
      links.map(l => '<a href="' + esc(l[0]) + '"' + (current === l[2] || (current === 'articles' && l[2] === 'knowledge') || (current === 'faq' && l[2] === 'knowledge') || (current === 'energy' && l[2] === 'knowledge') || (current === 'installation' && l[2] === 'knowledge') || (current === 'news' && l[2] === 'knowledge') ? ' aria-current="page"' : '') + '>' + esc(l[1]) + '</a>').join('') +
      '<a class="nav-quote" href="' + esc(quoteHref()) + '">' + esc(T('Request a quote', 'طلب عرض سعر', 'कोटेशन माँगें', 'قیمت کی درخواست')) + '</a>' +
      '</nav><div class="header-tools">' + langSwitch() +
      '<button type="button" class="portal-menu-button" data-portal-menu aria-controls="portal-nav" aria-expanded="false" aria-label="' + esc(T('Open navigation menu', 'افتح قائمة التنقل', 'नेविगेशन मेनू खोलें', 'نیویگیشن مینو کھولیں')) + '">☰</button>' +
      '</div></div></header>';
  }

  function footer() {
    return '<footer class="portal-footer" id="site-footer"><div class="wrap"><div class="portal-footer-grid">' +
      '<div><a href="' + esc(homeHref()) + '"><img src="' + root + 'Logos/stayromax-vector- SVG.svg" alt="STAYROMAX" width="151" height="43"></a>' +
      '<p>' + esc(T('STAYROMAX is a product brand of SPF Company Limited, a member of Yousef M. Al-Dossary & Sons Holding Group Co.', 'ستايروماكس علامة تجارية لمنتجات SPF Company Limited، إحدى شركات مجموعة يوسف محمد الدوسري وأولاده القابضة.', 'STAYROMAX, SPF Company Limited का उत्पाद ब्रांड है, जो Yousef M. Al-Dossary & Sons Holding Group Co. का सदस्य है।', 'STAYROMAX، SPF Company Limited کا پروڈکٹ برانڈ ہے، جو یوسف ایم الدوسری اینڈ سنز ہولڈنگ کمپنی کا رکن ہے۔')) + '</p>' +
      '<a href="' + root + 'assets/stayromax-xps-profile.pdf" download>' + esc(T('Company Profile', 'الملف التعريفي', 'कंपनी प्रोफ़ाइल', 'کمپنی پروفائل')) + ' · PDF 13.3 MB</a></div>' +
      '<nav aria-label="' + esc(T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')) + '"><h2>' + esc(T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')) + '</h2>' +
      '<a href="' + esc(portalHref('knowledge')) + '">' + esc(T('Overview', 'نظرة عامة', 'अवलोकन', 'جائزہ')) + '</a>' +
      '<a href="' + esc(portalHref('faq')) + '">' + esc(T('FAQs', 'الأسئلة الشائعة', 'सामान्य प्रश्न', 'عام سوالات')) + '</a>' +
      '<a href="' + esc(portalHref('articles')) + '">' + esc(T('Technical articles', 'المقالات الفنية', 'तकनीकी लेख', 'تکنیکی مضامین')) + '</a>' +
      '<a href="' + esc(portalHref('energy-conservation')) + '">' + esc(T('Energy conservation', 'ترشيد الطاقة', 'ऊर्जा संरक्षण', 'توانائی کا تحفظ')) + '</a>' +
      '<a href="' + esc(portalHref('installation-guides')) + '">' + esc(T('Installation guides', 'أدلة التركيب', 'स्थापना गाइड', 'تنصیب گائیڈ')) + '</a>' +
      '<a href="' + esc(portalHref('news')) + '">' + esc(T('Company news', 'أخبار الشركة', 'कंपनी समाचार', 'کمپنی خبریں')) + '</a></nav>' +
      '<nav aria-label="' + esc(T('Company', 'الشركة', 'कंपनी', 'کمپنی')) + '"><h2>' + esc(T('Company', 'الشركة', 'कंपनी', 'کمپنی')) + '</h2>' +
      '<a href="' + esc(pageHref('about')) + '">' + esc(T('About SPF', 'عن SPF', 'SPF के बारे में', 'SPF کے بارے میں')) + '</a>' +
      '<a href="' + esc(pageHref('manufacturing')) + '">' + esc(T('Manufacturing', 'التصنيع', 'निर्माण', 'تیاری')) + '</a>' +
      '<a href="' + esc(qualityHref()) + '">' + esc(T('Quality & certificates', 'الجودة والشهادات', 'गुणवत्ता और प्रमाणपत्र', 'کوالٹی اور سرٹیفکیٹ')) + '</a>' +
      '<a href="' + esc(pageHref('projects')) + '">' + esc(T('Projects', 'المشاريع', 'परियोजनाएँ', 'منصوبے')) + '</a>' +
      '<a href="' + esc(resourcesHref()) + '">' + esc(T('Technical download centre', 'مركز التنزيلات الفني', 'तकनीकी डाउनलोड केंद्र', 'تکنیکی ڈاؤن لوڈ مرکز')) + '</a></nav>' +
      '<section aria-label="' + esc(T('Contact', 'التواصل', 'संपर्क', 'رابطہ')) + '"><h2>' + esc(T('Contact the XPS team', 'تواصل مع فريق XPS', 'XPS टीम से संपर्क', 'XPS ٹیم سے رابطہ')) + '</h2>' +
      '<a href="tel:+966508886726"><bdi dir="ltr">0508886726</bdi></a>' +
      '<a href="mailto:info@spf-xps.com"><bdi dir="ltr">info@spf-xps.com</bdi></a>' +
      '<a href="https://wa.me/966508886726" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>' +
      '<p>' + esc(T('Second Industrial City, Dammam, Saudi Arabia', 'المدينة الصناعية الثانية، الدمام، السعودية', 'दूसरा औद्योगिक शहर, दम्माम, सऊदी अरब', 'دوسرا صنعتی شہر، دمام، سعودی عرب')) + '<br>' +
      '<a href="https://www.google.com/maps/search/?api=1&amp;query=Second%20Industrial%20City%2C%20Dammam%2C%20Saudi%20Arabia" target="_blank" rel="noopener noreferrer">' + esc(T('View industrial area on Google Maps', 'عرض المنطقة الصناعية على خرائط جوجل', 'Google Maps पर औद्योगिक क्षेत्र देखें', 'گوگل میپس پر صنعتی علاقہ دیکھیں')) + ' ↗</a></p></section>' +
      '</div><div class="portal-legal"><bdi dir="ltr">© ' + new Date().getFullYear() + ' SPF Company Limited</bdi>' +
      '<div><a href="' + esc(pageHref('privacy')) + '">' + esc(T('Privacy policy', 'سياسة الخصوصية', 'गोपनीयता नीति', 'رازداری کی پالیسی')) + '</a> · <a href="' + esc(pageHref('terms')) + '">' + esc(T('Terms of use', 'شروط الاستخدام', 'उपयोग की शर्तें', 'استعمال کی شرائط')) + '</a></div></div>' +
      '</div></footer>';
  }

  function crumbs(items) {
    return '<nav class="portal-crumbs" aria-label="' + esc(T('Breadcrumb', 'مسار التنقل', 'ब्रेडक्रम्ब', 'بریڈ کرمب')) + '">' +
      '<a href="' + esc(homeHref()) + '">' + esc(T('Home', 'الرئيسية', 'होम', 'ہوم')) + '</a><span>/</span>' +
      items.map((item, i) => (i < items.length - 1 ? '<a href="' + esc(item[1]) + '">' + esc(item[0]) + '</a><span>/</span>' : '<span>' + esc(item[0]) + '</span>')).join('') + '</nav>';
  }

  function cta() {
    return '<section class="portal-cta"><div><h2>' + esc(T('Need product data for your project?', 'هل تحتاج بيانات المنتج لمشروعك؟', 'अपनी परियोजना के लिए उत्पाद डेटा चाहिए?', 'اپنے منصوبے کے لیے پروڈکٹ ڈیٹا چاہیے؟')) + '</h2>' +
      '<p>' + esc(T('Download the verified datasheets or send the grade, thickness and quantity to the SPF team.', 'حمّل أوراق البيانات التي تم التحقق منها أو أرسل الفئة والسماكة والكمية لفريق SPF.', 'सत्यापित डेटा शीट डाउनलोड करें या ग्रेड, मोटाई और मात्रा SPF टीम को भेजें।', 'تصدیق شدہ ڈیٹا شیٹ ڈاؤن لوڈ کریں یا گریڈ، موٹائی اور مقدار SPF ٹیم کو بھیجیں۔')) + '</p></div>' +
      '<div><a class="xps-btn xps-btn--primary" href="' + esc(resourcesHref()) + '">' + esc(T('Open download centre', 'افتح مركز التنزيلات', 'डाउनलोड केंद्र खोलें', 'ڈاؤن لوڈ مرکز کھولیں')) + '</a> ' +
      '<a class="xps-btn" href="' + esc(quoteHref()) + '">' + esc(T('Request a quote', 'طلب عرض سعر', 'कोटेशन माँगें', 'قیمت کی درخواست')) + '</a></div></section>';
  }

  function sources(list) {
    if (!list || !list.length) { return ''; }
    return '<section class="portal-sources"><h2>' + esc(T('Sources and review', 'المصادر والمراجعة', 'स्रोत और समीक्षा', 'ماخذ اور جائزہ')) + '</h2><ul>' +
      list.map(s => '<li>' + (s[1] ? '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + ' ↗</a>' : esc(s[0])) + '</li>').join('') +
      '<li>' + esc(T('Review date: 30 December 2026. Technical approval by the SPF reviewer is pending. Confirm project-specific details with SPF or the project engineer.', 'تاريخ المراجعة: 30 ديسمبر 2026. موافقة المراجع الفني في SPF قيد الانتظار. أكّد التفاصيل الخاصة بالمشروع مع SPF أو مهندس المشروع.', 'समीक्षा तिथि: 30 दिसंबर 2026। SPF समीक्षक की तकनीकी मंजूरी लंबित है। परियोजना-विशिष्ट विवरण SPF या परियोजना इंजीनियर से पुष्टि करें।', 'جائزے کی تاریخ: 30 دسمبر 2026۔ SPF جائزہ کار کی تکنیکی منظوری زیرِ التوا ہے۔ منصوبہ مخصوص تفصیلات SPF یا منصوبہ انجینئر سے تصدیق کریں۔')) + '</li></ul></section>';
  }

  /* ---------- Knowledge landing ---------- */
  function renderKnowledge() {
    const cards = [
      [portalHref('faq'), T('Frequently asked questions', 'الأسئلة الشائعة', 'सामान्य प्रश्न', 'عام سوالات'), T('Short answers about XPS, grades, sizes, ordering, delivery and the company.', 'إجابات موجزة عن XPS والفئات والمقاسات والطلب والتسليم والشركة.', 'XPS, ग्रेड, आकार, ऑर्डर, डिलीवरी और कंपनी के बारे में संक्षिप्त उत्तर।', 'XPS، گریڈ، سائز، آرڈر، ترسیل اور کمپنی کے بارے میں مختصر جوابات۔')],
      [portalHref('articles'), T('Technical articles', 'المقالات الفنية', 'तकनीकी लेख', 'تکنیکی مضامین'), T('Eleven source-grounded explainers on XPS material, grades, roofs, villas, geofoam and datasheets.', 'أحد عشر شرحًا موثقًا عن مادة XPS والفئات والأسطح والفلل وGeofoam وأوراق البيانات.', 'XPS सामग्री, ग्रेड, छत, विला, geofoam और डेटाशीट पर ग्यारह स्रोत-आधारित व्याख्याएँ।', 'XPS مواد، گریڈ، چھتیں، ولاز، geofoam اور ڈیٹا شیٹ پر گیارہ ماخذ پر مبنی وضاحتیں۔')],
      [portalHref('energy-conservation'), T('Energy conservation', 'ترشيد الطاقة', 'ऊर्जा संरक्षण', 'توانائی کا تحفظ'), T('Official Saudi insulation and electricity figures, how insulation works and a thickness table.', 'الأرقام السعودية الرسمية للعزل والكهرباء، وكيف يعمل العزل، وجدول السماكات.', 'सऊदी इन्सुलेशन और बिजली के आधिकारिक आँकड़े, इन्सुलेशन कैसे काम करता है और मोटाई तालिका।', 'سعودی موصلیت اور بجلی کے سرکاری اعداد و شمار، موصلیت کیسے کام کرتی ہے اور موٹائی کا جدول۔')],
      [portalHref('installation-guides'), T('Installation guides', 'أدلة التركيب', 'स्थापना गाइड', 'تنصیب گائیڈ'), T('Practical handling and installation guidance for roofs, walls, floors, block inserts and geofoam.', 'إرشادات عملية للتداول والتركيب في الأسطح والجدران والأرضيات وحشوات البلوك وGeofoam.', 'छत, दीवार, फ़र्श, ब्लॉक इन्सर्ट और geofoam के लिए व्यावहारिक संभाल और स्थापना मार्गदर्शन।', 'چھتوں، دیواروں، فرشوں، بلاک انسرٹ اور geofoam کے لیے عملی سنبھال اور تنصیب رہنمائی۔')],
      [portalHref('news'), T('Company news', 'أخبار الشركة', 'कंपनी समाचार', 'کمپنی خبریں'), T('Documented dates and milestones from the official SPF website and company profile.', 'تواريخ وإنجازات موثقة من الموقع الرسمي والملف التعريفي لـ SPF.', 'आधिकारिक SPF वेबसाइट और कंपनी प्रोफ़ाइल से प्रलेखित तिथियाँ और मील के पत्थर।', 'سرکاری SPF ویب سائٹ اور کمپنی پروفائل سے دستاویزی تاریخیں اور سنگ میل۔')],
      [portalHref('export'), T('Export and delivery', 'التصدير والتسليم', 'निर्यात और डिलीवरी', 'برآمد اور ترسیل'), T('The 105-country network, GCC road delivery, order steps, documents and export contact.', 'شبكة 105 دول، والتسليم البري في الخليج، وخطوات الطلب والوثائق والتواصل للتصدير.', '105 देशों का नेटवर्क, GCC सड़क डिलीवरी, ऑर्डर चरण, दस्तावेज़ और निर्यात संपर्क।', '105 ممالک کا نیٹ ورک، GCC سڑک ترسیل، آرڈر مراحل، دستاویزات اور برآمدی رابطہ۔')],
    ];
    return '<div class="portal-hero">' + crumbs([[T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')]]) +
      '<span class="xps-eyebrow">' + esc(T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')) + '</span>' +
      '<h1>' + esc(T('STAYROMAX XPS Knowledge Centre', 'مركز معرفة ستايروماكس XPS', 'STAYROMAX XPS ज्ञान केंद्र', 'STAYROMAX XPS علمی مرکز')) + '</h1>' +
      '<p>' + esc(T('Practical, source-grounded technical information for designers, consultants, contractors and owners. Every page lists its sources and review date.', 'معلومات فنية عملية موثقة بالمصادر للمصممين والاستشاريين والمقاولين والمالكين. تعرض كل صفحة مصادرها وتاريخ مراجعتها.', 'डिज़ाइनर, सलाहकार, ठेकेदार और मालिकों के लिए व्यावहारिक, स्रोत-आधारित तकनीकी जानकारी। हर पृष्ठ अपने स्रोत और समीक्षा तिथि दिखाता है।', 'ڈیزائنرز، کنسلٹنٹس، کنٹریکٹرز اور مالکان کے لیے عملی، ماخذ پر مبنی تکنیکی معلومات۔ ہر صفحہ اپنے ماخذ اور جائزے کی تاریخ دکھاتا ہے۔')) + '</p></div>' +
      '<div class="portal-grid">' + cards.map(c => '<article class="portal-card"><h2>' + esc(c[1]) + '</h2><p>' + esc(c[2]) + '</p><a class="portal-card-link" href="' + esc(c[0]) + '">' + esc(T('Open page', 'افتح الصفحة', 'पृष्ठ खोलें', 'صفحہ کھولیں')) + ' →</a></article>').join('') + '</div>' +
      '<div class="portal-grid"><article class="portal-card"><h2>' + esc(T('Technical documents', 'الوثائق الفنية', 'तकनीकी दस्तावेज़', 'تکنیکی دستاویزات')) + '</h2><p>' + esc(T('Direct downloads for the verified board, insert and safety data sheets, plus the company profile.', 'تنزيل مباشر لأوراق بيانات الألواح والحشوات والسلامة التي تم التحقق منها، مع الملف التعريفي للشركة.', 'सत्यापित बोर्ड, इन्सर्ट और सुरक्षा डेटा शीट के लिए सीधे डाउनलोड, और कंपनी प्रोफ़ाइल।', 'تصدیق شدہ بورڈ، انسرٹ اور حفاظتی ڈیٹا شیٹ کے لیے براہِ راست ڈاؤن لوڈ، اور کمپنی پروفائل۔')) + '</p><a class="portal-card-link" href="' + esc(resourcesHref()) + '">' + esc(T('Open download centre', 'افتح مركز التنزيلات', 'डाउनलोड केंद्र खोलें', 'ڈاؤن لوڈ مرکز کھولیں')) + ' →</a></article>' +
      '<article class="portal-card"><h2>' + esc(T('Certificates and test evidence', 'الشهادات وأدلة الاختبار', 'प्रमाणपत्र और परीक्षण प्रमाण', 'سرٹیفکیٹ اور ٹیسٹ ثبوت')) + '</h2><p>' + esc(T('Certification gallery, issuing bodies, certificate numbers, scope and validity dates.', 'معرض الشهادات والجهات المصدرة وأرقام الشهادات والنطاق وتواريخ الصلاحية.', 'प्रमाणपत्र गैलरी, जारीकर्ता, प्रमाणपत्र संख्या, दायरा और वैधता तिथियाँ।', 'سرٹیفکیٹ گیلری، جاری کنندگان، سرٹیفکیٹ نمبر، دائرہ اور مدتِ اعتبار کی تاریخیں۔')) + '</p><a class="portal-card-link" href="' + esc(qualityHref()) + '">' + esc(T('Open quality page', 'افتح صفحة الجودة', 'गुणवत्ता पृष्ठ खोलें', 'کوالٹی صفحہ کھولیں')) + ' →</a></article></div>' +
      cta();
  }

  /* ---------- FAQ ---------- */
  function renderFaq() {
    const items = (D.faq || []).map(item =>
      '<details><summary>' + esc(P(item.q)) + '</summary><p>' + esc(P(item.a)) + '</p></details>').join('');
    return '<div class="portal-hero">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [T('FAQs', 'الأسئلة الشائعة', 'सामान्य प्रश्न', 'عام سوالات')]]) +
      '<span class="xps-eyebrow">' + esc(T('Frequently asked questions', 'الأسئلة الشائعة', 'सामान्य प्रश्न', 'عام سوالات')) + '</span>' +
      '<h1>' + esc(T('XPS insulation questions, answered', 'إجابات عن أسئلة عزل XPS', 'XPS इन्सुलेशन प्रश्नों के उत्तर', 'XPS موصلیت کے سوالات کے جوابات')) + '</h1>' +
      '<p>' + esc(T('Short answers about the material, grades, ordering, delivery and the company. Answers link to the detailed pages and original documents.', 'إجابات موجزة عن المادة والفئات والطلب والتسليم والشركة. ترتبط الإجابات بالصفحات التفصيلية والوثائق الأصلية.', 'सामग्री, ग्रेड, ऑर्डर, डिलीवरी और कंपनी के बारे में संक्षिप्त उत्तर। उत्तर विस्तृत पृष्ठों और मूल दस्तावेज़ों से जुड़े हैं।', 'مواد، گریڈ، آرڈر، ترسیل اور کمپنی کے بارے میں مختصر جوابات۔ جوابات تفصیلی صفحات اور اصل دستاویزات سے منسلک ہیں۔')) + '</p></div>' +
      '<div class="portal-faq">' + items + '</div>' +
      sources([[T('Official SPF FAQ (spf-xps.com/faq.html)', 'الأسئلة الشائعة الرسمية لـ SPF (spf-xps.com/faq.html)', 'आधिकारिक SPF सामान्य प्रश्न (spf-xps.com/faq.html)', 'سرکاری SPF عام سوالات (spf-xps.com/faq.html)'), 'https://spf-xps.com/faq.html'],
        [T('XPS boards technical data (spf-xps.com/xps-boards.html)', 'البيانات الفنية لألواح XPS (spf-xps.com/xps-boards.html)', 'XPS बोर्ड तकनीकी डेटा (spf-xps.com/xps-boards.html)', 'XPS بورڈ تکنیکی ڈیٹا (spf-xps.com/xps-boards.html)'), 'https://spf-xps.com/xps-boards.html'],
        [T('Technical data sheet PDF (resources page)', 'ورقة البيانات الفنية PDF (صفحة الموارد)', 'तकनीकी डेटा शीट PDF (संसाधन पृष्ठ)', 'تکنیکی ڈیٹا شیٹ PDF (وسائل صفحہ)'), resourcesHref()]]) + cta();
  }

  /* ---------- Articles list and detail ---------- */
  function renderArticles() {
    const params = new URLSearchParams(location.search);
    const slug = params.get('slug');
    const articles = D.articles || {};
    const keys = Object.keys(articles);
    if (slug && articles[slug]) { return renderArticle(articles[slug], keys); }
    const cards = keys.map(key => {
      const a = articles[key];
      return '<article class="xps-card"><div class="xps-badges"><span class="xps-badge">' + esc(P(a.category)) + '</span></div>' +
        '<h3>' + esc(P(a.title)) + '</h3><p>' + esc(P(a.summary)) + '</p>' +
        '<dl class="xps-meta"><dt>' + esc(T('Review date', 'تاريخ المراجعة', 'समीक्षा तिथि', 'جائزے کی تاریخ')) + '</dt><dd><bdi dir="ltr">30 Dec 2026</bdi></dd></dl>' +
        '<div class="xps-actions"><a class="xps-btn xps-btn--primary" href="' + esc((lang === 'en' ? 'index.html' : lang + '.html') + '?slug=' + encodeURIComponent(key)) + '">' +
        esc(T('Read article', 'اقرأ المقال', 'लेख पढ़ें', 'مضمون پڑھیں')) + '</a></div></article>';
    }).join('');
    return '<div class="portal-hero">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [T('Technical articles', 'المقالات الفنية', 'तकनीकी लेख', 'تکنیکی مضامین')]]) +
      '<span class="xps-eyebrow">' + esc(T('Technical articles', 'المقالات الفنية', 'तकनीकी लेख', 'تکنیکی مضامین')) + '</span>' +
      '<h1>' + esc(T('XPS insulation guides and explainers', 'أدلة وشروحات عزل XPS', 'XPS इन्सुलेशन गाइड और व्याख्या', 'XPS موصلیت گائیڈز اور وضاحتیں')) + '</h1>' +
      '<p>' + esc(T('Eleven source-grounded articles for Saudi building projects. Each article names the official source behind its facts and its review status.', 'أحد عشر مقالًا موثقًا بمصادره لمشاريع البناء في السعودية. يذكر كل مقال المصدر الرسمي لحقائقه وحالة مراجعته.', 'सऊदी भवन परियोजनाओं के लिए स्रोत-आधारित ग्यारह लेख। हर लेख अपने तथ्यों का आधिकारिक स्रोत और समीक्षा स्थिति बताता है।', 'سعودی تعمیراتی منصوبوں کے لیے ماخذ پر مبنی گیارہ مضامین۔ ہر مضمون اپنے حقائق کا سرکاری ماخذ اور جائزے کی حیثیت بتاتا ہے۔')) + '</p></div>' +
      '<div class="xps-grid">' + cards + '</div>' + cta();
  }

  function renderArticle(a, keys) {
    const sections = (a.sections || []).map(s => '<h2>' + esc(P(s.h)) + '</h2><p>' + esc(P(s.p)) + '</p>').join('');
    const facts = (a.facts || []).length ? '<dl class="portal-facts">' + a.facts.map(f => '<div><dt>' + esc(P(f[0])) + '</dt><dd><bdi dir="ltr">' + esc(P(f[1])) + '</bdi></dd></div>').join('') + '</dl>' : '';
    const idx = keys.indexOf(a.slug);
    const nextKey = keys[(idx + 1) % keys.length];
    const next = nextKey && keys.length > 1 ? D.articles[nextKey] : null;
    const self = (lang === 'en' ? 'index.html' : lang + '.html') + '?slug=' + encodeURIComponent(a.slug);
    return '<article class="portal-article">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [portalHref('articles'), T('Technical articles', 'المقالات الفنية', 'तकनीकी लेख', 'تکنیکی مضامین')], [P(a.category)]]) +
      '<div class="xps-badges"><span class="xps-badge">' + esc(P(a.category)) + '</span><span class="xps-badge xps-badge--warn">' + esc(T('Review pending SPF technical approval', 'المراجعة بانتظار الموافقة الفنية لـ SPF', 'SPF तकनीकी मंजूरी लंबित', 'SPF تکنیکی منظوری زیرِ التوا')) + '</span></div>' +
      '<h1>' + esc(P(a.title)) + '</h1><div class="portal-meta"><span>' + esc(T('Review date: 30 December 2026', 'تاريخ المراجعة: 30 ديسمبر 2026', 'समीक्षा तिथि: 30 दिसंबर 2026', 'جائزے کی تاریخ: 30 دسمبر 2026')) + '</span><span>' + esc(T('Reading time: about 2 minutes', 'مدة القراءة: دقيقتان تقريبًا', 'पढ़ने का समय: लगभग 2 मिनट', 'مطالعے کا وقت: تقریباً 2 منٹ')) + '</span></div>' +
      '<p style="margin-top:18px;font-size:17px">' + esc(P(a.summary)) + '</p>' + facts + sections +
      sources((a.sources || []).concat([[T('Download centre (verified documents)', 'مركز التنزيلات (الوثائق التي تم التحقق منها)', 'डाउनलोड केंद्र (सत्यापित दस्तावेज़)', 'ڈاؤن لوڈ مرکز (تصدیق شدہ دستاویزات)'), resourcesHref()]])) +
      '<p style="margin-top:24px"><a class="xps-btn" href="' + esc(self.replace(/[?].*$/, '')) + '">← ' + esc(T('All articles', 'كل المقالات', 'सभी लेख', 'تمام مضامین')) + '</a>' +
      (next ? ' <a class="xps-btn xps-btn--primary" href="' + esc((lang === 'en' ? 'index.html' : lang + '.html') + '?slug=' + encodeURIComponent(next.slug)) + '">' +
        esc(T('Next: ', 'التالي: ', 'अगला: ', 'اگلا: ')) + esc(P(next.title)) + ' →</a>' : '') + '</p></article>' + cta();
  }

  /* ---------- Energy conservation ---------- */
  function renderEnergy() {
    const rows = [
      ['2.5 cm', '0.83', '2,400'],
      ['5 cm', '1.67', '1,200'],
      ['10 cm', '3.33', '600'],
      ['20 cm', '6.67', '300'],
    ];
    const facts = [
      [T('Homes with insulation, 2024', 'المنازل المعزولة، 2024', 'इन्सुलेशन वाले घर, 2024', 'موصلیت والے گھر، 2024'), '45.8%'],
      [T('Electricity used by homes, 2024', 'كهرباء المنازل، 2024', 'घरों में बिजली खपत, 2024', 'گھروں میں بجلی کا استعمال، 2024'), '161,200 GWh'],
      [T('Possible saving, cooling and heating', 'التوفير الممكن في التبريد والتدفئة', 'संभावित बचत, कूलिंग और हीटिंग', 'ممکنہ بچت، کولنگ اور ہیٹنگ'), '30–40%'],
      [T('Minimum thermal resistance, 25.4 mm at 24 °C', 'أقل مقاومة حرارية، 25.4 مم عند 24 °م', 'न्यूनतम तापीय प्रतिरोध, 25.4 मिमी 24 °C पर', 'کم از کم حرارتی مزاحمت، 25.4 ملی میٹر 24 °C پر'), '0.88 m²·K/W'],
    ];
    const steps = [
      [T('The sun heats the building', 'الشمس تسخّن المبنى', 'सूरज भवन को गर्म करता है', 'سورج عمارت کو گرم کرتا ہے'), T('Roofs and walls take in heat for hours every day.', 'تمتص الأسطح والجدران الحرارة لساعات كل يوم.', 'छतें और दीवारें हर दिन कई घंटे गर्मी लेती हैं।', 'چھتیں اور دیواریں ہر روز کئی گھنٹے گرمی لیتی ہیں۔')],
      [T('Insulation slows the heat', 'العزل يبطئ مرور الحرارة', 'इन्सुलेशन गर्मी को धीमा करता है', 'موصلیت گرمی کو سست کرتی ہے'), T('Closed-cell XPS lets only a small part of it through.', 'يسمح XPS ذو الخلايا المغلقة بمرور جزء صغير منها فقط.', 'बंद-कोशिका XPS उसका केवल छोटा हिस्सा पार होने देता है।', 'بند خلیوں والا XPS اس کا صرف تھوڑا حصہ گزرنے دیتا ہے۔')],
      [T('Cooling works less', 'التكييف يعمل أقل', 'कूलिंग कम काम करती है', 'کولنگ کم کام کرتی ہے'), T('The air conditioning has less heat to remove, so it runs for less time.', 'يكون على التكييف إزالة حرارة أقل، فيعمل لمدة أقصر.', 'एयर कंडीशनिंग को हटाने के लिए कम गर्मी मिलती है, इसलिए वह कम समय चलती है।', 'ایئر کنڈیشننگ کو ہٹانے کے لیے کم گرمی ملتی ہے، اس لیے وہ کم وقت چلتی ہے۔')],
      [T('The Kingdom saves energy', 'المملكة توفّر الطاقة', 'राज्य ऊर्जा बचाता है', 'مملکت توانائی بچاتی ہے'), T('Less demand on summer afternoons, when the grid is busiest.', 'طلب أقل في عصر الصيف حين يكون الشبكة أكثر انشغالًا.', 'गर्मियों की दोपहर में कम मांग, जब ग्रिड सबसे व्यस्त होता है।', 'موسم گرما کی دوپہر میں کم طلب، جب گرڈ سب سے زیادہ مصروف ہوتا ہے۔')],
    ];
    return '<div class="portal-hero">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [T('Energy conservation', 'ترشيد الطاقة', 'ऊर्जा संरक्षण', 'توانائی کا تحفظ')]]) +
      '<span class="xps-eyebrow">' + esc(T('Energy conservation', 'ترشيد الطاقة', 'ऊर्जा संरक्षण', 'توانائی کا تحفظ')) + '</span>' +
      '<h1>' + esc(T('Energy conservation in Saudi Arabia', 'ترشيد الطاقة في المملكة العربية السعودية', 'सऊदी अरब में ऊर्जा संरक्षण', 'سعودی عرب میں توانائی کا تحفظ')) + '</h1>' +
      '<p>' + esc(T('A well-insulated building needs less cooling. Less cooling means less electricity. These are the official Saudi figures behind that statement, and how XPS insulation fits into the building envelope.', 'المبنى المعزول جيدًا يحتاج تبريدًا أقل، والتبريد الأقل يعني كهرباء أقل. هذه الأرقام السعودية الرسمية وراء ذلك، وموقع عزل XPS في غلاف المبنى.', 'अच्छी तरह इन्सुलेटेड भवन को कम कूलिंग चाहिए। कम कूलिंग का अर्थ कम बिजली है। यह उस बात के पीछे के आधिकारिक सऊदी आँकड़े हैं, और भवन आवरण में XPS इन्सुलेशन की भूमिका।', 'اچھی طرح موصل عمارت کو کم کولنگ چاہیے۔ کم کولنگ کا مطلب کم بجلی ہے۔ یہ اس بات کے پیچھے سرکاری سعودی اعداد و شمار ہیں، اور عمارت کے غلاف میں XPS موصلیت کا کردار۔')) + '</p></div>' +
      '<dl class="portal-facts">' + facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd><bdi dir="ltr">' + esc(f[1]) + '</bdi></dd></div>').join('') + '</dl>' +
      '<section class="xps-section"><h2>' + esc(T('How insulation works', 'كيف يعمل العزل', 'इन्सुलेशन कैसे काम करता है', 'موصلیت کیسے کام کرتی ہے')) + '</h2><ol class="xps-steps">' +
      steps.map(s => '<li><strong>' + esc(s[0]) + '</strong><span>' + esc(s[1]) + '</span></li>').join('') + '</ol></section>' +
      '<section class="xps-section"><h2>' + esc(T('Thickness and heat flow', 'السماكة وتدفق الحرارة', 'मोटाई और ऊष्मा प्रवाह', 'موٹائی اور حرارت کا بہاؤ')) + '</h2>' +
      '<p class="xps-lead">' + esc(T('Heat passing through 100 m² of insulation when one side is 20 °C hotter than the other, as published on the official SPF energy page. Calculated for the insulation alone at λ = 0.030 W/m·K. A real roof or wall has other layers and thermal bridges.', 'الحرارة المارة عبر 100 م² من العزل عندما يكون أحد الجانبين أسخن بـ20 °م من الآخر، كما نُشر في صفحة الطاقة الرسمية لـ SPF. محسوبة للعزل وحده عند λ = 0.030 واط/م·ك. السقف أو الجدار الحقيقي له طبقات وجسور حرارية أخرى.', 'एक तरफ 20 °C अधिक गर्म होने पर 100 m² इन्सुलेशन से गुजरने वाली ऊष्मा, जैसा आधिकारिक SPF ऊर्जा पृष्ठ पर प्रकाशित है। केवल इन्सुलेशन के लिए λ = 0.030 W/m·K पर गणना। वास्तविक छत या दीवार में अन्य परतें और तापीय पुल होते हैं।', 'ایک طرف 20 °C زیادہ گرم ہونے پر 100 m² موصلیت سے گزرنے والی حرارت، جیسا کہ سرکاری SPF توانائی صفحے پر شائع ہوا۔ صرف موصلیت کے لیے λ = 0.030 W/m·K پر حساب۔ حقیقی چھت یا دیوار میں دیگر تہیں اور حرارتی پل ہوتے ہیں۔')) + '</p>' +
      '<div class="xps-table-wrap"><table class="xps-table"><thead><tr><th scope="col">' + esc(T('Thickness', 'السماكة', 'मोटाई', 'موٹائی')) + '</th><th scope="col">R, m²·K/W</th><th scope="col">' + esc(T('Heat through 100 m², W', 'الحرارة عبر 100 م²، واط', '100 m² से ऊष्मा, W', '100 m² سے حرارت، W')) + '</th></tr></thead><tbody>' +
      rows.map(r => '<tr><td><bdi dir="ltr">' + esc(r[0]) + '</bdi></td><td><bdi dir="ltr">' + esc(r[1]) + '</bdi></td><td><bdi dir="ltr">' + esc(r[2]) + '</bdi></td></tr>').join('') + '</tbody></table></div>' +
      '<p class="xps-note">' + esc(T('Source conflict for review: the official energy page shows R = 0.83 m²·K/W at 2.5 cm using λ = 0.030, while the official board data sheet states a minimum R of 0.88 m²·K/W at 25.4 mm and 24 °C mean temperature (ASTM C518). Use the datasheet value only when confirmed by SPF and the project designer.', 'تعارض للمراجعة: تعرض صفحة الطاقة الرسمية R = 0.83 م²·ك/واط عند 2.5 سم باستخدام λ = 0.030، بينما تذكر ورقة بيانات الألواح الرسمية حدًا أدنى R = 0.88 م²·ك/واط عند 25.4 مم ومتوسط حرارة 24 °م (ASTM C518). استخدم قيمة ورقة البيانات فقط بعد تأكيدها من SPF ومصمم المشروع.', 'समीक्षा हेतु स्रोत अंतर: आधिकारिक ऊर्जा पृष्ठ λ = 0.030 से 2.5 cm पर R = 0.83 m²·K/W दिखाता है, जबकि आधिकारिक बोर्ड डेटा शीट 25.4 mm और 24 °C औसत तापमान पर न्यूनतम R 0.88 m²·K/W (ASTM C518) बताती है। डेटाशीट मान केवल SPF और परियोजना डिज़ाइनर की पुष्टि के बाद उपयोग करें।', 'جائزے کے لیے ماخذ تضاد: سرکاری توانائی صفحہ λ = 0.030 سے 2.5 cm پر R = 0.83 m²·K/W دکھاتا ہے، جبکہ سرکاری بورڈ ڈیٹا شیٹ 25.4 mm اور 24 °C اوسط درجہ حرارت پر کم از کم R 0.88 m²·K/W (ASTM C518) بتاتی ہے۔ ڈیٹا شیٹ قدر صرف SPF اور منصوبہ ڈیزائنر کی تصدیق کے بعد استعمال کریں۔')) + '</p></section>' +
      '<section class="xps-section"><h2>' + esc(T('Building code and where to start', 'كود البناء ومن أين تبدأ', 'भवन संहिता और कहाँ से शुरू करें', 'بلڈنگ کوڈ اور کہاں سے شروع کریں')) + '</h2>' +
      '<p class="xps-lead">' + esc(T('Thermal insulation is part of the rules for new buildings in Saudi Arabia. The limits are in the energy parts of the Saudi Building Code: SBC 602 for low-rise homes and SBC 601 for other buildings. The project engineering office applies the current edition. Start with the roof, which takes the sun all day, then the walls. Insulate while you build; it is much harder to add later.', 'العزل الحراري جزء من متطلبات المباني الجديدة في السعودية. الحدود في الأجزاء الطاقية من كود البناء السعودي: SBC 602 للمساكن منخفضة الارتفاع وSBC 601 للمباني الأخرى. يطبّق المكتب الهندسي للمشروع الإصدار الحالي. ابدأ بالسقف لأنه يتعرض للشمس طوال اليوم ثم الجدران. اعزل أثناء البناء لأن إضافته لاحقًا أصعب بكثير.', 'सऊदी अरब में नए भवनों के नियमों में तापीय इन्सुलेशन शामिल है। सीमाएँ सऊदी भवन संहिता के ऊर्जा भागों में हैं: कम ऊँचाई वाले घरों के लिए SBC 602 और अन्य भवनों के लिए SBC 601। परियोजना का इंजीनियरिंग कार्यालय वर्तमान संस्करण लागू करता है। छत से शुरू करें, जो सारा दिन धूप लेती है, फिर दीवारें। निर्माण के समय इन्सुलेट करें; बाद में जोड़ना कहीं कठिन है।', 'سعودی عرب میں نئی عمارات کے قواعد میں حرارتی موصلیت شامل ہے۔ حدود سعودی بلڈنگ کوڈ کے توانائی حصوں میں ہیں: کم بلندی والے گھروں کے لیے SBC 602 اور دیگر عمارات کے لیے SBC 601۔ منصوبے کا انجینئرنگ دفتر موجودہ ایڈیشن لاگو کرتا ہے۔ چھت سے شروع کریں جو سارا دن دھوپ لیتی ہے، پھر دیواریں۔ تعمیر کے دوران موصلیت کریں؛ بعد میں شامل کرنا کہیں مشکل ہے۔')) + '</p></section>' +
      sources([[T('Official SPF energy conservation page', 'صفحة ترشيد الطاقة الرسمية لـ SPF', 'आधिकारिक SPF ऊर्जा संरक्षण पृष्ठ', 'سرکاری SPF توانائی تحفظ صفحہ'), 'https://spf-xps.com/energy-conservation.html'],
        [T('General Authority for Statistics — Household Energy Statistics 2023 and 2024 (cited by SPF)', 'الهيئة العامة للإحصاء — إحصاءات الطاقة المنزلية 2023 و2024 (نقلًا عن SPF)', 'सामान्य सांख्यिकी प्राधिकरण — घरेलू ऊर्जा सांख्यिकी 2023 और 2024 (SPF द्वारा उद्धृत)', 'جنرل اتھارٹی فار سٹیٹسٹکس — گھریلو توانائی کے اعداد و شمار 2023 اور 2024 (SPF کے حوالے سے)'), ''],
        [T('Saudi Energy Efficiency Center, reported by Saudi Press Agency, March 2020 (cited by SPF)', 'المركز السعودي لكفاءة الطاقة، نقلًا عن وكالة الأنباء السعودية، مارس 2020 (نقلًا عن SPF)', 'सऊदी ऊर्जा दक्षता केंद्र, सऊदी प्रेस एजेंसी द्वारा रिपोर्ट, मार्च 2020 (SPF द्वारा उद्धृत)', 'سعودی انرجی ایفیشنسی سینٹر، سعودی پریس ایجنسی کے ذریعے رپورٹ، مارچ 2020 (SPF کے حوالے سے)'), '']]) + cta();
  }

  /* ---------- Installation guides ---------- */
  function renderInstallation() {
    const guides = (D.installation || []).map(g =>
      '<details><summary>' + esc(P(g.title)) + '</summary><p>' + esc(P(g.body)) + '</p>' + (g.note ? '<p><strong>' + esc(T('Check:', 'تحقق:', 'जाँचें:', 'جانچیں:')) + '</strong> ' + esc(P(g.note)) + '</p>' : '') + '</details>').join('');
    return '<div class="portal-hero">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [T('Installation guides', 'أدلة التركيب', 'स्थापना गाइड', 'تنصیب گائیڈ')]]) +
      '<span class="xps-eyebrow">' + esc(T('Installation guides', 'أدلة التركيب', 'स्थापना गाइड', 'تنصیب گائیڈ')) + '</span>' +
      '<h1>' + esc(T('Installation and site handling', 'التركيب والتداول في الموقع', 'स्थापना और साइट संभाल', 'تنصیب اور سائٹ سنبھال')) + '</h1>' +
      '<p>' + esc(T('General guidance for the common STAYROMAX XPS applications. These steps do not replace the project specification, the approved shop drawings or the engineer’s instructions.', 'إرشادات عامة لتطبيقات ستايروماكس XPS الشائعة. لا تحل هذه الخطوات محل مواصفات المشروع أو المخططات المعتمدة أو تعليمات المهندس.', 'सामान्य STAYROMAX XPS अनुप्रयोगों के लिए सामान्य मार्गदर्शन। ये चरण परियोजना विनिर्देश, स्वीकृत शॉप ड्रॉइंग या इंजीनियर के निर्देशों का स्थान नहीं लेते।', 'عام STAYROMAX XPS استعمالات کے لیے عمومی رہنمائی۔ یہ مراحل منصوبہ تفصیلات، منظور شدہ شاپ ڈرائنگ یا انجینئر کی ہدایات کا متبادل نہیں۔')) + '</p></div>' +
      '<div class="portal-faq">' + guides + '</div>' +
      sources([[T('Official SPF roof insulation page', 'صفحة عزل الأسطح الرسمية لـ SPF', 'आधिकारिक SPF छत इन्सुलेशन पृष्ठ', 'سرکاری SPF چھت موصلیت صفحہ'), 'https://spf-xps.com/applications/roof-insulation.html'],
        [T('Official SPF block inserts page', 'صفحة حشوات البلوك الرسمية لـ SPF', 'आधिकारिक SPF ब्लॉक इन्सर्ट पृष्ठ', 'سرکاری SPF بلاک انسرٹ صفحہ'), 'https://spf-xps.com/applications/xps-block-inserts.html'],
        [T('Official SPF geofoam page', 'صفحة Geofoam الرسمية لـ SPF', 'आधिकारिक SPF geofoam पृष्ठ', 'سرکاری SPF geofoam صفحہ'), 'https://spf-xps.com/applications/geofoam.html'],
        [T('Safety data sheet (MSDS) PDF', 'ورقة بيانات السلامة (MSDS) PDF', 'सुरक्षा डेटा शीट (MSDS) PDF', 'حفاظتی ڈیٹا شیٹ (MSDS) PDF'), root + 'assets/docs/xps-msds.pdf']]) + cta();
  }

  /* ---------- Company news ---------- */
  function renderNews() {
    const cards = (D.news || []).map(n =>
      '<article class="xps-card"><div class="xps-badges"><span class="xps-badge">' + esc(P(n.tag)) + '</span><span class="xps-badge"><bdi dir="ltr">' + esc(n.date) + '</bdi></span></div>' +
      '<h3>' + esc(P(n.title)) + '</h3><p>' + esc(P(n.body)) + '</p></article>').join('');
    return '<div class="portal-hero">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [T('Company news', 'أخبار الشركة', 'कंपनी समाचार', 'کمپنی خبریں')]]) +
      '<span class="xps-eyebrow">' + esc(T('Company news', 'أخبار الشركة', 'कंपनी समाचार', 'کمپنی خبریں')) + '</span>' +
      '<h1>' + esc(T('News from the plant in Dammam', 'أخبار من المصنع في الدمام', 'दम्माम संयंत्र से समाचार', 'دمام کے پلانٹ سے خبریں')) + '</h1>' +
      '<p>' + esc(T('Documented milestones and updates published on the official SPF website. Company-stated figures are marked for confirmation before external use.', 'إنجازات وتحديثات موثقة منشورة على الموقع الرسمي لـ SPF. الأرقام المعلنة من الشركة مُشار إليها لتأكيدها قبل الاستخدام الخارجي.', 'आधिकारिक SPF वेबसाइट पर प्रकाशित प्रलेखित मील के पत्थर और अपडेट। कंपनी द्वारा बताए आँकड़े बाहरी उपयोग से पहले पुष्टि के लिए चिह्नित हैं।', 'سرکاری SPF ویب سائٹ پر شائع دستاویزی سنگ میل اور اپ ڈیٹس۔ کمپنی کے بیان کردہ اعداد و شمار بیرونی استعمال سے پہلے تصدیق کے لیے نشان زد ہیں۔')) + '</p></div>' +
      '<div class="xps-grid">' + cards + '</div>' +
      sources([[T('Official SPF about page', 'صفحة عن الشركة الرسمية لـ SPF', 'आधिकारिक SPF परिचय पृष्ठ', 'سرکاری SPF تعارف صفحہ'), 'https://spf-xps.com/about.html'],
        [T('Official SPF articles index', 'فهرس المقالات الرسمي لـ SPF', 'आधिकारिक SPF लेख सूची', 'سرکاری SPF مضامین فہرست'), 'https://spf-xps.com/articles/index.html'],
        [T('Official SPF quality and certificates page', 'صفحة الجودة والشهادات الرسمية لـ SPF', 'आधिकारिक SPF गुणवत्ता और प्रमाणपत्र पृष्ठ', 'سرکاری SPF کوالٹی اور سرٹیفکیٹ صفحہ'), 'https://spf-xps.com/quality.html']]) + cta();
  }

  /* ---------- Export and delivery ---------- */
  function renderExport() {
    const facts = [
      [T('Export network', 'شبكة التصدير', 'निर्यात नेटवर्क', 'برآمدی نیٹ ورک'), '105 ' + T('countries', 'دولة', 'देश', 'ممالک')],
      [T('GCC and Middle East', 'الخليج والشرق الأوسط', 'GCC और मध्य पूर्व', 'GCC اور مشرق وسطی'), T('Own trucks', 'شاحناتنا', 'अपने ट्रक', 'اپنے ٹرک')],
      [T('Annual capacity (SPF published)', 'الطاقة السنوية (منشور SPF)', 'वार्षिक क्षमता (SPF प्रकाशित)', 'سالانہ صلاحیت (SPF شائع کردہ)'), '60,000 t/' + T('year', 'سنة', 'वर्ष', 'سال')],
      [T('Loaded in', 'التحميل من', 'लोडिंग स्थान', 'لوڈنگ مقام'), 'Dammam'],
    ];
    const regions = [
      ['GCC', 6, T('Saudi Arabia, United Arab Emirates, Kuwait, Qatar, Bahrain, Oman', 'السعودية، الإمارات، الكويت، قطر، البحرين، عمان', 'सऊदी अरब, संयुक्त अरब अमीरात, कुवैत, कतर, बहरीन, ओमान', 'سعودی عرب، متحدہ عرب امارات، کویت، قطر، بحرین، عمان')],
      [T('Middle East', 'الشرق الأوسط', 'मध्य पूर्व', 'مشرق وسطی'), 6, T('Iraq, Jordan, Lebanon, Syria, Turkey, Cyprus', 'العراق، الأردن، لبنان، سوريا، تركيا، قبرص', 'इराक, जॉर्डन, लेबनान, सीरिया, तुर्की, साइप्रस', 'عراق، اردن، لبنان، شام، ترکی، قبرص')],
      [T('North Africa', 'شمال أفريقيا', 'उत्तर अफ़्रीका', 'شمالی افریقہ'), 7, T('Egypt, Libya, Tunisia, Algeria, Morocco, Mauritania, Sudan', 'مصر، ليبيا، تونس، الجزائر، المغرب، موريتانيا، السودان', 'मिस्र, लीबिया, ट्यूनीशिया, अल्जीरिया, मोरक्को, मॉरिटानिया, सूडान', 'مصر، لیبیا، تونس، الجزائر، مراکش، موریطانیہ، سوڈان')],
      [T('Sub-Saharan Africa', 'أفريقيا جنوب الصحراء', 'उप-सहारा अफ़्रीका', 'سب صحارا افریقہ'), 27, ''],
      [T('Europe', 'أوروبا', 'यूरोप', 'یورپ'), 26, ''],
      [T('Caucasus and Central Asia', 'القوقاز وآسيا الوسطى', 'काकेशस और मध्य एशिया', 'قفقاز اور وسطی ایشیا'), 10, ''],
      [T('South Asia', 'جنوب آسيا', 'दक्षिण एशिया', 'جنوبی ایشیا'), 7, 'India, Pakistan, Bangladesh, Sri Lanka, Nepal, Bhutan, Maldives'],
      [T('East and Southeast Asia', 'شرق وجنوب شرق آسيا', 'पूर्व और दक्षिण-पूर्व एशिया', 'مشرقی اور جنوب مشرقی ایشیا'), 14, ''],
      [T('North America', 'أمريكا الشمالية', 'उत्तरी अमेरिका', 'شمالی امریکہ'), 2, 'United States, Canada'],
    ];
    const steps = [
      [T('01 Send the list', '01 أرسل القائمة', '01 सूची भेजें', '01 فہرست بھیجیں'), T('Country, product, grade, thickness and quantity.', 'الدولة والمنتج والفئة والسماكة والكمية.', 'देश, उत्पाद, ग्रेड, मोटाई और मात्रा।', 'ملک، پروڈکٹ، گریڈ، موٹائی اور مقدار۔')],
      [T('02 Price and documents', '02 السعر والوثائق', '02 मूल्य और दस्तावेज़', '02 قیمت اور دستاویزات'), T('SPF replies with the price and the documents your consultant or customs authority needs.', 'يرد SPF بالسعر والوثائق التي يحتاجها استشاري المشروع أو الجمارك.', 'SPF मूल्य और आपके सलाहकार या सीमा शुल्क प्राधिकरण को आवश्यक दस्तावेज़ों के साथ उत्तर देता है।', 'SPF قیمت اور آپ کے کنسلٹنٹ یا کسٹمز اتھارٹی کو درکار دستاویزات کے ساتھ جواب دیتا ہے۔')],
      [T('03 Production and loading', '03 الإنتاج والتحميل', '03 उत्पादन और लोडिंग', '03 پیداوار اور لوڈنگ'), T('Boards are wrapped on pallets, labelled and loaded at the plant.', 'تُلف الألواح على منصات وتُوسم وتُحمّل في المصنع.', 'बोर्ड पैलेट पर लपेटे, लेबल किए और संयंत्र में लोड किए जाते हैं।', 'بورڈ پیلیٹوں پر لپٹے، لیبل کیے اور پلانٹ میں لوڈ کیے جاتے ہیں۔')],
      [T('04 Delivery', '04 التسليم', '04 डिलीवरी', '04 ترسیل'), T('On SPF trucks across the Middle East, and by container beyond it.', 'على شاحنات SPF في أنحاء الشرق الأوسط، وبالحاوية خارجه.', 'SPF ट्रकों से मध्य पूर्व भर में, और उससे आगे कंटेनर द्वारा।', 'SPF ٹرکوں سے مشرق وسطیٰ بھر میں، اور اس سے آگے کنٹینر کے ذریعے۔')],
    ];
    const distances = ['Bahrain 50 km', 'Qatar 190 km', 'Kuwait 390 km', 'United Arab Emirates 480 km', 'Oman 890 km', 'Iraq 940 km', 'Jordan 1,500 km', 'Syria 1,540 km', 'Lebanon 1,630 km', 'Turkey 2,190 km'];
    return '<div class="portal-hero">' + crumbs([[portalHref('knowledge'), T('Knowledge Centre', 'مركز المعرفة', 'ज्ञान केंद्र', 'علمی مرکز')], [T('Export and delivery', 'التصدير والتسليم', 'निर्यात और डिलीवरी', 'برآمد اور ترسیل')]]) +
      '<span class="xps-eyebrow">' + esc(T('Export and delivery', 'التصدير والتسليم', 'निर्यात और डिलीवरी', 'برآمد اور ترسیل')) + '</span>' +
      '<h1>' + esc(T('XPS insulation, to 105 countries', 'عزل XPS إلى 105 دول', 'XPS इन्सुलेशन, 105 देशों तक', 'XPS موصلیت، 105 ممالک تک')) + '</h1>' +
      '<p>' + esc(T('Boards and block inserts leave Dammam for the Kingdom, the GCC, the Middle East and a network of 105 countries. In the region they travel on SPF trucks; beyond the region they go by container. Contact SPF with the country, product, grade, thickness and quantity for an export price.', 'تغادر الألواح وحشوات البلوك الدمام إلى المملكة والخليج والشرق الأوسط وشبكة من 105 دول. وفي المنطقة تُنقل على شاحنات SPF، وخارجها بالحاوية. تواصل مع SPF مع الدولة والمنتج والفئة والسماكة والكمية للحصول على سعر التصدير.', 'बोर्ड और ब्लॉक इन्सर्ट दम्माम से साम्राज्य, GCC, मध्य पूर्व और 105 देशों के नेटवर्क के लिए रवाना होते हैं। क्षेत्र में वे SPF ट्रकों पर जाते हैं; क्षेत्र से बाहर कंटेनर से। निर्यात मूल्य के लिए देश, उत्पाद, ग्रेड, मोटाई और मात्रा के साथ SPF से संपर्क करें।', 'بورڈ اور بلاک انسرٹ دمام سے مملکت، GCC، مشرق وسطیٰ اور 105 ممالک کے نیٹ ورک کے لیے روانہ ہوتے ہیں۔ خطے میں وہ SPF ٹرکوں پر جاتے ہیں؛ خطے سے باہر کنٹینر سے۔ برآمدی قیمت کے لیے ملک، پروڈکٹ، گریڈ، موٹائی اور مقدار کے ساتھ SPF سے رابطہ کریں۔')) + '</p></div>' +
      '<dl class="portal-facts">' + facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' +
      '<section class="xps-section"><h2>' + esc(T('Export network by region', 'شبكة التصدير حسب المنطقة', 'क्षेत्र अनुसार निर्यात नेटवर्क', 'علاقہ وار برآمدی نیٹ ورک')) + '</h2>' +
      '<p class="xps-lead">' + esc(T('Region counts as published on the official SPF export page. The full network is 105 countries.', 'أعداد الدول حسب المنطقة كما نُشرت في صفحة التصدير الرسمية لـ SPF. إجمالي الشبكة 105 دول.', 'क्षेत्रवार देशों की संख्या आधिकारिक SPF निर्यात पृष्ठ पर प्रकाशित अनुसार। पूरा नेटवर्क 105 देश हैं।', 'علاقہ وار ممالک کی تعداد سرکاری SPF برآمد صفحے پر شائع کے مطابق۔ مکمل نیٹ ورک 105 ممالک ہے۔')) + '</p>' +
      '<div class="xps-table-wrap"><table class="xps-table"><thead><tr><th scope="col">' + esc(T('Region', 'المنطقة', 'क्षेत्र', 'علاقہ')) + '</th><th scope="col">' + esc(T('Countries', 'الدول', 'देश', 'ممالک')) + '</th><th scope="col">' + esc(T('Examples published by SPF', 'أمثلة منشورة من SPF', 'SPF द्वारा प्रकाशित उदाहरण', 'SPF کے شائع کردہ مثالیں')) + '</th></tr></thead><tbody>' +
      regions.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td><bdi dir="ltr">' + esc(String(r[1])) + '</bdi></td><td>' + esc(r[2]) + '</td></tr>').join('') + '</tbody></table></div></section>' +
      '<section class="xps-section"><h2>' + esc(T('From your list to your site', 'من قائمتك إلى موقعك', 'आपकी सूची से आपकी साइट तक', 'آپ کی فہرست سے آپ کی سائٹ تک')) + '</h2><ol class="xps-steps">' +
      steps.map(s => '<li><strong>' + esc(s[0]) + '</strong><span>' + esc(s[1]) + '</span></li>').join('') + '</ol>' +
      '<p class="xps-lead" style="margin-top:20px">' + esc(T('Indicative straight-line distances from Dammam to regional capitals published by SPF (not road distances): ', 'مسافات إرشادية بخط مستقيم من الدمام إلى العواصم الإقليمية نشرتها SPF (وليست مسافات الطرق): ', 'SPF द्वारा प्रकाशित दम्माम से क्षेत्रीय राजधानियों की अनुमानित सीधी दूरी (सड़क दूरी नहीं): ', 'SPF کے شائع کردہ دمام سے علاقائی دارالحکومتوں کے تخمینی سیدھے فاصلے (سڑک کے فاصلے نہیں): ')) +
      '<bdi dir="ltr">' + esc(distances.join(' · ')) + '</bdi></p>' +
      '<p class="xps-note">' + esc(T('Export markets, fleet size and capacity are company statements published on the official SPF website on 30 December 2026. SPF should confirm current capacity, fleet availability and destination coverage before a quotation is issued.', 'أسواق التصدير وحجم الأسطول والطاقة بيانات منشورة من الشركة على الموقع الرسمي لـ SPF بتاريخ 30 ديسمبر 2026. يجب أن يؤكد المصنع الطاقة الحالية وتوفر الأسطول والتغطية قبل إصدار عرض السعر.', 'निर्यात बाज़ार, बेड़े का आकार और क्षमता 30 दिसंबर 2026 को आधिकारिक SPF वेबसाइट पर प्रकाशित कंपनी के कथन हैं। कोटेशन जारी होने से पहले SPF को वर्तमान क्षमता, बेड़े की उपलब्धता और गंतव्य कवरेज की पुष्टि करनी चाहिए।', 'برآمدی منڈیاں، بیڑے کا حجم اور صلاحیت 30 دسمبر 2026 کو سرکاری SPF ویب سائٹ پر شائع کمپنی کے بیانات ہیں۔ قیمت جاری ہونے سے پہلے SPF کو موجودہ صلاحیت، بیڑے کی دستیابی اور منزل کی کوریج کی تصدیق کرنی چاہیے۔')) + '</p></section>' +
      sources([[T('Official SPF export page', 'صفحة التصدير الرسمية لـ SPF', 'आधिकारिक SPF निर्यात पृष्ठ', 'سرکاری SPF برآمد صفحہ'), 'https://spf-xps.com/export.html'],
        [T('Download centre for datasheets, MSDS and certificates', 'مركز التنزيلات لأوراق البيانات وMSDS والشهادات', 'डेटाशीट, MSDS और प्रमाणपत्रों के लिए डाउनलोड केंद्र', 'ڈیٹا شیٹ، MSDS اور سرٹیفکیٹ کے لیے ڈاؤن لوڈ مرکز'), resourcesHref()]]) + cta();
  }

  function render() {
    const page = document.body.dataset.portal || 'knowledge';
    const map = {
      knowledge: renderKnowledge,
      faq: renderFaq,
      articles: renderArticles,
      'energy-conservation': renderEnergy,
      'installation-guides': renderInstallation,
      news: renderNews,
      export: renderExport,
    };
    const main = document.getElementById('main');
    if (main) { main.innerHTML = '<div class="wrap">' + (map[page] || renderKnowledge)() + '</div>'; }
  }

  function mount() {
    const headerHost = document.getElementById('portal-header');
    const footerHost = document.getElementById('portal-footer');
    if (headerHost) { headerHost.innerHTML = header(); }
    if (footerHost) { footerHost.innerHTML = footer(); }
    render();
    const button = document.querySelector('[data-portal-menu]');
    const nav = document.getElementById('portal-nav');
    button?.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
