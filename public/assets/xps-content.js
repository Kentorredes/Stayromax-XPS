/* Technical content enhancement for owned pages: resources, quality, about, manufacturing, projects.
   Loaded after site.js. Re-applies after every site.js language render. */
(function () {
  'use strict';

  const LANGS = { en: 0, ar: 1, hi: 2, ur: 3 };
  let lang = document.documentElement.lang || 'en';
  if (!(lang in LANGS)) lang = 'en';
  let LI = LANGS[lang];

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const tr = (en, ar, hi, ur) => [en, ar, hi, ur][LI] || en;
  const loc = obj => (obj && (obj[lang] || obj.en)) || '';
  const pageHref = (slug, l) => {
    const code = l || lang;
    return code === 'en' ? slug + '.html' : code + '-' + slug + '.html';
  };
  const contactRequest = key => pageHref('contact') + '#/contact?document=' + key + '&lang=' + lang;

  /* ---------- Shared preview dialog ---------- */
  function ensureDialog() {
    let dialog = document.getElementById('xps-preview-dialog');
    if (dialog) { return dialog; }
    dialog = document.createElement('dialog');
    dialog.id = 'xps-preview-dialog';
    dialog.className = 'xps-dialog';
    dialog.setAttribute('data-lenis-prevent', '');
    dialog.innerHTML = '<div class="xps-dialog-head"><h2 id="xps-preview-title"></h2>' +
      '<button type="button" class="xps-dialog-close" data-xps-close-preview aria-label="' + esc(tr('Close preview', 'إغلاق المعاينة', 'पूर्वावलोकन बंद करें', 'پیش منظر بند کریں')) + '">×</button></div>' +
      '<div class="xps-dialog-body" id="xps-preview-body"></div>' +
      '<div class="xps-dialog-foot"><a class="xps-btn xps-btn--primary" id="xps-preview-download" href="#" download>' +
      esc(tr('Download file', 'تحميل الملف', 'फ़ाइल डाउनलोड करें', 'فائل ڈاؤن لوڈ کریں')) + '</a>' +
      '<a class="xps-btn" id="xps-preview-open" href="#" target="_blank" rel="noopener">' +
      esc(tr('Open in new tab', 'فتح في تبويب جديد', 'नए टैब में खोलें', 'نئے ٹیب میں کھولیں')) + '</a></div>';
    document.body.appendChild(dialog);
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-xps-close-preview]')) { dialog.close(); }
    });
    return dialog;
  }
  function openPreview(title, type, src, downloadName) {
    const dialog = ensureDialog();
    dialog.querySelector('#xps-preview-title').textContent = title;
    const body = dialog.querySelector('#xps-preview-body');
    body.innerHTML = '';
    const img = document.createElement('img');
    img.src = type === 'image' ? src : 'assets/docs/previews/' + src.split('/').pop().replace(/\.pdf$/i,'.jpg');
    img.alt = title;
    body.appendChild(img);
    const dl = dialog.querySelector('#xps-preview-download');
    dl.href = src;
    if (downloadName) { dl.setAttribute('download', downloadName); } else { dl.removeAttribute('download'); }
    dialog.querySelector('#xps-preview-open').href = src;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) { dialog.showModal(); }
    } else {
      dialog.setAttribute('open', '');
    }
  }
  function closePreview() {
    const dialog = document.getElementById('xps-preview-dialog');
    if (!dialog) { return; }
    if (typeof dialog.close === 'function') {
      if (dialog.open) { dialog.close(); }
    } else {
      dialog.removeAttribute('open');
    }
  }

  /* ---------- Shared document data ---------- */
  const requestRows = [
    ['tds', tr('XPS technical datasheet (restricted request)', 'ورقة البيانات الفنية لألواح XPS (طلب)', 'XPS तकनीकी डेटा शीट (अनुरोध)', 'XPS تکنیکی ڈیٹا شیٹ (درخواست)'),
      tr('Ask SPF for the approved datasheet for your grade, thickness and application, including the revision date.', 'اطلب من المصنع ورقة البيانات المعتمدة للفئة والسماكة والتطبيق المحدد مع تاريخ الإصدار.', 'अपनी ग्रेड, मोटाई और उपयोग के लिए स्वीकृत डेटा शीट और संस्करण तिथि SPF से माँगें।', 'اپنی گریڈ، موٹائی اور استعمال کے لیے منظور شدہ ڈیٹا شیٹ اور نظرثانی کی تاریخ SPF سے طلب کریں۔'),
      ['xps-board', 'block-insert'], 'requests'],
    ['reports', tr('XPS test reports', 'تقارير اختبار ألواح XPS', 'XPS परीक्षण रिपोर्ट', 'XPS ٹیسٹ رپورٹس'),
      tr('Sample identification, test methods, conditions and results for the selected grade.', 'تحديد العينة وطرق الاختبار وظروفه والنتائج للفئة المختارة.', 'चयनित ग्रेड के लिए नमूना पहचान, परीक्षण विधियाँ, शर्तें और परिणाम।', 'منتخب گریڈ کے لیے نمونے کی شناخت، ٹیسٹ طریقے، حالات اور نتائج۔'),
      ['xps-board', 'block-insert'], 'reports'],
    ['product', tr('Product approvals and project support', 'اعتمادات المنتج ودعم المشاريع', 'उत्पाद मंजूरी और परियोजना सहायता', 'پروڈکٹ منظوری اور منصوبہ معاونت'),
      tr('Confirm which approvals, certificates and documents cover your grade and use.', 'تحقق من الاعتمادات والشهادات والوثائق التي تشمل الفئة والاستخدام المحددين.', 'पुष्टि करें कि कौन-सी मंजूरियाँ और प्रमाणपत्र आपकी ग्रेड और उपयोग को कवर करते हैं।', 'تصدیق کریں کہ کون سی منظوریاں اور سرٹیفکیٹ آپ کی گریڈ اور استعمال کا احاطہ کرتے ہیں۔'),
      ['xps-board', 'block-insert', 'geofoam'], 'requests'],
    ['company', tr('SPF management system certificates', 'شهادات أنظمة إدارة المصنع', 'SPF प्रबंधन प्रणाली प्रमाणपत्र', 'SPF مینجمنٹ سسٹم سرٹیفکیٹ'),
      tr('Request current copies showing the certified sites, activities and validity dates.', 'اطلب النسخ الحالية التي توضح المواقع والأنشطة المشمولة وتواريخ الصلاحية.', 'प्रमाणित स्थल, गतिविधियाँ और वैधता तिथियाँ दिखाने वाली वर्तमान प्रतियाँ माँगें।', 'مصدقہ مقامات، سرگرمیاں اور مدتِ اعتبار دکھانے والی موجودہ نقول طلب کریں۔'),
      ['company'], 'requests'],
    ['lab', tr('Laboratory accreditation scope', 'نطاق اعتماد المختبر', 'प्रयोगशाला मान्यता दायरा', 'لیبارٹری منظوری کا دائرہ'),
      tr('Confirm the current scope for the specific test method you need.', 'تأكد من النطاق الحالي لطريقة الاختبار المطلوبة.', 'आवश्यक परीक्षण विधि के लिए वर्तमान दायरा पुष्टि करें।', 'مطلوبہ ٹیسٹ طریقے کے لیے موجودہ دائرہ تصدیق کریں۔'),
      ['company'], 'requests'],
    ['environment', tr('Environmental declarations', 'الإقرارات البيئية', 'पर्यावरणीय घोषणाएँ', 'ماحولیاتی اعلانات'),
      tr('Match the declaration to the product grade and the project requirements.', 'طابق الإقرار مع فئة المنتج ومتطلبات المشروع.', 'घोषणा को उत्पाद ग्रेड और परियोजना आवश्यकताओं से मिलाएँ।', 'اعلان کو پروڈکٹ گریڈ اور منصوبے کی ضروریات سے ملائیں۔'),
      ['xps-board', 'block-insert'], 'environment'],
  ];

  const documents = [
    {
      id: 'tds-boards',
      title: {
        en: 'XPS insulation boards — Technical data sheet',
        ar: 'ألواح عزل XPS — ورقة البيانات الفنية',
        hi: 'XPS इन्सुलेशन बोर्ड — तकनीकी डेटा शीट',
        ur: 'XPS موصلیت بورڈ — تکنیکی ڈیٹا شیٹ',
      },
      desc: {
        en: 'Types IV, VI, VII and V, densities, test methods, dimensions, thicknesses and roof/wall build-ups.',
        ar: 'الفئات IV وVI وVII وV والكثافات وطرق الاختبار والمقاسات والسماكات وتفاصيل الأسطح والجدران.',
        hi: 'टाइप IV, VI, VII और V, घनत्व, परीक्षण विधियाँ, माप, मोटाई और छत/दीवार परतें।',
        ur: 'اقسام IV، VI، VII اور V، کثافت، ٹیسٹ طریقے، پیمائش، موٹائی اور چھت/دیوار کی تہیں۔',
      },
      category: 'technical',
      products: ['xps-board'],
      file: 'assets/docs/xps-technical-data.pdf',
      size: '3.1 MB',
      pages: '4 pages',
      docLang: 'English',
      revision: tr('No revision date printed in the file', 'لا يظهر تاريخ إصدار في الملف', 'फ़ाइल में संस्करण तिथि नहीं छपी', 'فائل میں نظرثانی کی تاریخ درج نہیں'),
      source: 'spf-xps.com/docs/xps-technical-data.pdf',
      verified: 'official',
      note: tr('The published PDF mentions smooth, rough and grooved surfaces and shows a 20 mm cover thickness. STAYROMAX insulation boards are supplied smooth only; rough finish is exclusive to Type 13 block inserts. Confirm grade and thickness scope with SPF before specification.',
        'تذكر النسخة المنشورة أسطحًا ملساء وخشنة ومحززة وتعرض سماكة 20 مم على الغلاف. تُورَّد ألواح ستايروماكس XPS بسطح أملس فقط، والسطح الخشن مخصص لحشوات البلوك من النوع 13. أكّد نطاق الفئات والسماكات مع المصنع قبل الاعتماد.',
        'प्रकाशित PDF में चिकनी, खुरदरी और नालीदार सतहें तथा 20 मिमी कवर मोटाई दिखाई गई है। STAYROMAX बोर्ड केवल चिकनी सतह में मिलते हैं; खुरदरी सतह केवल टाइप 13 ब्लॉक इन्सर्ट के लिए है। निर्दिष्ट करने से पहले SPF से ग्रेड और मोटाई की पुष्टि करें।',
        'شائع شدہ PDF میں ہموار، کھردری اور نالی دار سطحیں اور 20 ملی میٹر کور موٹائی دکھائی گئی ہے۔ STAYROMAX بورڈ صرف ہموار سطح میں ملتے ہیں؛ کھردری سطح صرف ٹائپ 13 بلاک انسرٹ کے لیے ہے۔ تفصیل طے کرنے سے پہلے SPF سے گریڈ اور موٹائی کی تصدیق کریں۔'),
    },
    {
      id: 'tds-insert',
      title: {
        en: 'XPS block inserts (Type 13) — Technical data sheet',
        ar: 'حشوات بلوك XPS (النوع 13) — ورقة البيانات الفنية',
        hi: 'XPS ब्लॉक इन्सर्ट (टाइप 13) — तकनीकी डेटा शीट',
        ur: 'XPS بلاک انسرٹ (ٹائپ 13) — تکنیکی ڈیٹا شیٹ',
      },
      desc: {
        en: 'Densities, thermal conductivity, compressive resistance, water absorption, sizes and thicknesses for block inserts.',
        ar: 'الكثافات والتوصيل الحراري ومقاومة الانضغاط وامتصاص الماء والمقاسات والسماكات لحشوات البلوك.',
        hi: 'ब्लॉक इन्सर्ट के लिए घनत्व, तापीय चालकता, संपीड़न प्रतिरोध, जल अवशोषण, माप और मोटाई।',
        ur: 'بلاک انسرٹ کے لیے کثافت، حرارتی چالکتا، دباؤ مزاحمت، پانی جذب، پیمائش اور موٹائی۔',
      },
      category: 'technical',
      products: ['block-insert'],
      file: 'assets/docs/xps-block-insert-technical-data.pdf',
      size: '0.5 MB',
      pages: '1 page',
      docLang: 'English',
      revision: tr('No revision date printed in the file', 'لا يظهر تاريخ إصدار في الملف', 'फ़ाइल में संस्करण तिथि नहीं छपी', 'فائل میں نظرثانی کی تاریخ درج نہیں'),
      source: 'spf-xps.com/docs/xps-block-insert-technical-data.pdf',
      verified: 'official',
      note: tr('The rough surface is exclusive to Type 13 block inserts. The insert density bands differ from the board datasheet; confirm the applicable grade and thickness for your drawing.',
        'السطح الخشن مخصص لحشوات البلوك من النوع 13 فقط. تختلف نطاقات كثافة الحشوة عن ورقة بيانات الألواح؛ أكّد الفئة والسماكة المناسبتين لرسمك.',
        'खुरदरी सतह केवल टाइप 13 ब्लॉक इन्सर्ट के लिए है। इन्सर्ट का घनत्व बोर्ड डेटा शीट से अलग है; अपने चित्र के लिए ग्रेड और मोटाई की पुष्टि करें।',
        'کھردری سطح صرف ٹائپ 13 بلاک انسرٹ کے لیے ہے۔ انسرٹ کی کثافت بورڈ ڈیٹا شیٹ سے مختلف ہے؛ اپنی ڈرائنگ کے لیے گریڈ اور موٹائی کی تصدیق کریں۔'),
    },
    {
      id: 'msds',
      title: {
        en: 'Safety data sheet (MSDS) — XPS insulation',
        ar: 'ورقة بيانات السلامة (MSDS) — عزل XPS',
        hi: 'सुरक्षा डेटा शीट (MSDS) — XPS इन्सुलेशन',
        ur: 'حفاظتی ڈیٹا شیٹ (MSDS) — XPS موصلیت',
      },
      desc: {
        en: 'Handling, storage, fire safety, first aid, transport and regulatory information for XPS boards.',
        ar: 'التداول والتخزين والسلامة من الحريق والإسعافات الأولية والنقل والمعلومات التنظيمية لألواح XPS.',
        hi: 'XPS बोर्ड के लिए संभाल, भंडारण, अग्नि सुरक्षा, प्राथमिक चिकित्सा, परिवहन और नियामक जानकारी।',
        ur: 'XPS بورڈ کے لیے سنبھال، ذخیرہ، آگ سے حفاظت، ابتدائی طبی امداد، نقل و حمل اور ضابطہ جاتی معلومات۔',
      },
      category: 'safety',
      products: ['xps-board', 'block-insert'],
      file: 'assets/docs/xps-msds.pdf',
      size: '1.1 MB',
      pages: '8 pages',
      docLang: tr('English and Arabic', 'الإنجليزية والعربية', 'अंग्रेज़ी और अरबी', 'انگریزی اور عربی'),
      revision: tr('No revision date printed in the file', 'لا يظهر تاريخ إصدار في الملف', 'फ़ाइल में संस्करण तिथि नहीं छपी', 'فائل میں نظرثانی کی تاریخ درج نہیں'),
      source: 'spf-xps.com/docs/xps-msds.pdf',
      verified: 'official',
      note: tr('XPS is combustible. Keep away from ignition sources and follow the project fire requirements. The file carries the company’s registered name.',
        'مادة XPS قابلة للاحتراق. أبعدها عن مصادر الاشتعال واتبع متطلبات الحريق للمشروع. يحمل الملف الاسم المسجل للشركة.',
        'XPS ज्वलनशील है। आग के स्रोतों से दूर रखें और परियोजना की अग्नि आवश्यकताएँ पालन करें। फ़ाइल में कंपनी का पंजीकृत नाम है।',
        'XPS آتش گیر ہے۔ اشتعال کے ذرائع سے دور رکھیں اور منصوبے کی آگ سے متعلق ضروریات پر عمل کریں۔ فائل میں کمپنی کا رجسٹرڈ نام ہے۔'),
    },
    {
      id: 'profile-official',
      title: {
        en: 'SPF XPS Company Profile (official issue)',
        ar: 'الملف التعريفي لشركة SPF XPS (الإصدار الرسمي)',
        hi: 'SPF XPS कंपनी प्रोफ़ाइल (आधिकारिक संस्करण)',
        ur: 'SPF XPS کمپنی پروفائل (سرکاری ایڈیشن)',
      },
      desc: {
        en: 'Grades, test data, certificates, environmental documents and project references. English and Arabic, 22 pages.',
        ar: 'الفئات وبيانات الاختبار والشهادات والوثائق البيئية ومراجع المشاريع. بالعربية والإنجليزية، 22 صفحة.',
        hi: 'ग्रेड, परीक्षण डेटा, प्रमाणपत्र, पर्यावरणीय दस्तावेज़ और परियोजना संदर्भ। अंग्रेज़ी और अरबी, 22 पृष्ठ।',
        ur: 'گریڈ، ٹیسٹ ڈیٹا، سرٹیفکیٹ، ماحولیاتی دستاویزات اور منصوبہ حوالہ جات۔ انگریزی اور عربی، 22 صفحات۔',
      },
      category: 'corporate',
      products: ['company'],
      file: 'assets/docs/xps-company-profile.pdf',
      size: '14.2 MB',
      pages: '22 pages',
      docLang: tr('English and Arabic', 'الإنجليزية والعربية', 'अंग्रेज़ी और अरबी', 'انگریزی اور عربی'),
      revision: tr('No revision date stated on cover', 'لا يظهر تاريخ إصدار على الغلاف', 'कवर पर संस्करण तिथि नहीं', 'سرورق پر نظرثانی کی تاریخ درج نہیں'),
      source: 'spf-xps.com/docs/xps-company-profile.pdf',
      verified: 'official',
      note: tr('The official file is kept alongside the existing site copy. Both are 22-page English/Arabic profiles. Some documents use the registered company name Al-Sharq Polystyrene Factory Co. Ltd. and the earlier product name.',
        'يُحفظ الملف الرسمي إلى جانب نسخة الموقع الحالية. كلاهما ملف تعريفي من 22 صفحة بالإنجليزية والعربية. تستخدم بعض الوثائق الاسم المسجل Al-Sharq Polystyrene Factory Co. Ltd. واسم المنتج السابق.',
        'आधिकारिक फ़ाइल मौजूदा साइट प्रति के साथ रखी गई है। दोनों 22-पृष्ठ अंग्रेज़ी/अरबी प्रोफ़ाइल हैं। कुछ दस्तावेज़ पंजीकृत कंपनी नाम Al-Sharq Polystyrene Factory Co. Ltd. और पुराना उत्पाद नाम उपयोग करते हैं।',
        'سرکاری فائل موجودہ سائٹ کاپی کے ساتھ رکھی گئی ہے۔ دونوں 22 صفحات کی انگریزی/عربی پروفائل ہیں۔ کچھ دستاویزات رجسٹرڈ کمپنی نام Al-Sharq Polystyrene Factory Co. Ltd. اور پرانا پروڈکٹ نام استعمال کرتی ہیں۔'),
    },
    {
      id: 'profile-existing',
      title: {
        en: 'STAYROMAX XPS Company Profile (existing site copy — retained)',
        ar: 'الملف التعريفي STAYROMAX XPS (نسخة الموقع الحالية — محفوظة)',
        hi: 'STAYROMAX XPS कंपनी प्रोफ़ाइल (मौजूदा साइट प्रति — सुरक्षित)',
        ur: 'STAYROMAX XPS کمپنی پروفائل (موجودہ سائٹ کاپی — برقرار)',
      },
      desc: {
        en: 'The profile already linked across the development website. Retained after comparison with the official issue.',
        ar: 'الملف التعريفي المرتبط حاليًا في موقع التطوير. احتُفظ به بعد مقارنته بالإصدار الرسمي.',
        hi: 'विकास वेबसाइट पर पहले से लिंक प्रोफ़ाइल। आधिकारिक संस्करण से तुलना के बाद सुरक्षित रखी गई।',
        ur: 'ترقیاتی ویب سائٹ پر پہلے سے لنک پروفائل۔ سرکاری ایڈیشن سے موازنے کے بعد برقرار رکھی گئی۔',
      },
      category: 'corporate',
      products: ['company'],
      file: 'assets/stayromax-xps-profile.pdf',
      size: '13.3 MB',
      pages: '22 pages',
      docLang: tr('English and Arabic', 'الإنجليزية والعربية', 'अंग्रेज़ी और अरबी', 'انگریزی اور عربی'),
      revision: tr('No revision date stated on cover', 'لا يظهر تاريخ إصدار على الغلاف', 'कवर पर संस्करण तिथि नहीं', 'سرورق پر نظرثانی کی تاریخ درج نہیں'),
      source: 'Existing development website file',
      verified: 'reviewed',
      note: tr('Not overwritten. The text and 22-page structure match the official profile. Confirm which copy your submittal requires.',
        'لم يُستبدل. يتطابق النص وبنيته المكونة من 22 صفحة مع الملف الرسمي. أكّد النسخة المطلوبة لملف الاعتماد.',
        'अधिलेखित नहीं किया गया। पाठ और 22-पृष्ठ संरचना आधिकारिक प्रोफ़ाइल से मेल खाती है। अपने सबमिटल के लिए आवश्यक प्रति की पुष्टि करें।',
        'اوور رائٹ نہیں کیا گیا۔ متن اور 22 صفحات کا ڈھانچہ سرکاری پروفائل سے مطابقت رکھتا ہے۔ اپنی جمع کرائی میں مطلوبہ کاپی کی تصدیق کریں۔'),
    },
    {
      id: 'ul-cert',
      title: {
        en: 'UL 723 Certificate of compliance — XPS boards',
        ar: 'شهادة امتثال UL 723 — ألواح XPS',
        hi: 'UL 723 अनुपालन प्रमाणपत्र — XPS बोर्ड',
        ur: 'UL 723 تعمیل سرٹیفکیٹ — XPS بورڈ',
      },
      desc: {
        en: 'Certificate UL-US-26134661-0, issued 29 September 2026. Surface burning characteristics; report ZJ836-1.',
        ar: 'الشهادة UL-US-26134661-0 الصادرة في 29 سبتمبر 2026. خصائص الاحتراق السطحي؛ التقرير ZJ836-1.',
        hi: 'प्रमाणपत्र UL-US-26134661-0, जारी 29 सितंबर 2026। सतही ज्वलन विशेषताएँ; रिपोर्ट ZJ836-1।',
        ur: 'سرٹیفکیٹ UL-US-26134661-0، جاری 29 ستمبر 2026۔ سطحی جلنے کی خصوصیات؛ رپورٹ ZJ836-1۔',
      },
      category: 'certificates',
      products: ['xps-board'],
      image: 'assets/images/certs/ul.webp',
      size: '54 KB',
      docLang: 'English',
      revision: 'Issued 29 September 2026',
      source: 'spf-xps.com/quality.html',
      verified: 'official',
      note: tr('Results apply to the tested specimens and are not a fire-resistance rating for a complete building assembly. View the full certificate gallery on the Quality page.',
        'تنطبق النتائج على العينات المختبرة ولا تمثل تصنيف مقاومة حريق لنظام بناء كامل. اعرض معرض الشهادات الكامل في صفحة الجودة.',
        'परिणाम परीक्षित नमूनों पर लागू हैं और पूर्ण भवन संयोजन की अग्नि-प्रतिरोध रेटिंग नहीं हैं। पूरी प्रमाणपत्र गैलरी गुणवत्ता पृष्ठ पर देखें।',
        'نتائج ٹیسٹ شدہ نمونوں پر لاگو ہیں اور مکمل عمارت کے نظام کی آگ مزاحمتی درجہ بندی نہیں۔ مکمل سرٹیفکیٹ گیلری کوالٹی صفحے پر دیکھیں۔'),
    },
    {
      id: 'epd',
      title: {
        en: 'Environmental Product Declarations (EPD) — four board types',
        ar: 'إقرارات المنتج البيئية (EPD) — أربع فئات ألواح',
        hi: 'पर्यावरणीय उत्पाद घोषणाएँ (EPD) — चार बोर्ड प्रकार',
        ur: 'ماحولیاتی پروڈکٹ اعلانات (EPD) — چار بورڈ اقسام',
      },
      desc: {
        en: 'EPD-IES-0028907 (Type IV), 0028906 (Type VI), 0028908 (Type VII), 0028909 (Type V). Version 23 March 2026, valid until 22 March 2031.',
        ar: 'EPD-IES-0028907 (النوع IV) و0028906 (النوع VI) و0028908 (النوع VII) و0028909 (النوع V). الإصدار 23 مارس 2026، صالح حتى 22 مارس 2031.',
        hi: 'EPD-IES-0028907 (टाइप IV), 0028906 (टाइप VI), 0028908 (टाइप VII), 0028909 (टाइप V)। संस्करण 23 मार्च 2026, 22 मार्च 2031 तक वैध।',
        ur: 'EPD-IES-0028907 (ٹائپ IV)، 0028906 (ٹائپ VI)، 0028908 (ٹائپ VII)، 0028909 (ٹائپ V)۔ ورژن 23 مارچ 2026، 22 مارچ 2031 تک معتبر۔',
      },
      category: 'environmental',
      products: ['xps-board'],
      image: 'assets/images/certs/epd.webp',
      size: '43 KB',
      docLang: 'English',
      revision: 'Version 23 March 2026 · valid to 22 March 2031',
      source: 'spf-xps.com/quality.html',
      verified: 'official',
      note: tr('Published summary image. Full declarations are registered with The International EPD System to ISO 14025 and EN 15804+A2. Request full copies from SPF for a submittal.',
        'صورة ملخصة منشورة. الإقرارات الكاملة مسجلة لدى The International EPD System وفق ISO 14025 وEN 15804+A2. اطلب النسخ الكاملة من المصنع لملف الاعتماد.',
        'प्रकाशित सारांश छवि। पूर्ण घोषणाएँ The International EPD System में ISO 14025 और EN 15804+A2 के अनुसार पंजीकृत हैं। सबमिटल के लिए SPF से पूर्ण प्रतियाँ माँगें।',
        'شائع خلاصہ تصویر۔ مکمل اعلانات The International EPD System میں ISO 14025 اور EN 15804+A2 کے مطابق رجسٹرڈ ہیں۔ جمع کرائی کے لیے SPF سے مکمل نقول طلب کریں۔'),
    },
    {
      id: 'hpd',
      title: {
        en: 'Health Product Declaration (HPD)',
        ar: 'إقرار المنتج الصحي (HPD)',
        hi: 'स्वास्थ्य उत्पाद घोषणा (HPD)',
        ur: 'صحت پروڈکٹ اعلان (HPD)',
      },
      desc: {
        en: 'HPD 20990485 · Page 1 of 11. Prepared by ToxServices LLC for XPS insulation boards.',
        ar: 'إقرار HPD رقم 20990485 لألواح العزل XPS. الصفحة 1 من 11، إعداد ToxServices LLC.',
        hi: 'HPD 20990485 · XPS बोर्ड के लिए ToxServices LLC द्वारा तैयार। पृष्ठ 1 / 11।',
        ur: 'HPD 20990485 · XPS بورڈ کے لیے ToxServices LLC کی تیار کردہ دستاویز۔ صفحہ 1 از 11۔',
      },
      category: 'environmental',
      products: ['xps-board'],
      image: 'assets/images/certs/hpd.webp',
      size: '102 KB',
      docLang: 'English',
      revision: '2026-07-14 – 2029-07-08',
      source: 'spf-xps.com/quality.html',
      verified: 'official',
      note: tr('Verify the current HPD reference and expiry directly with SPF before relying on it in a submittal.',
        'تحقق من مرجع HPD الحالي وتاريخ انتهائه مباشرة مع المصنع قبل الاعتماد عليه في ملف الاعتماد.',
        'सबमिटल में उपयोग से पहले SPF से वर्तमान HPD संदर्भ और समाप्ति की सीधे पुष्टि करें।',
        'جمع کرائی میں استعمال سے پہلے SPF سے موجودہ HPD حوالہ اور میعاد کی براہِ راست تصدیق کریں۔'),
    },
    {
      id: 'geofoam',
      title: {
        en: 'XPS Geofoam — product data and technical request',
        ar: 'XPS Geofoam — بيانات المنتج والطلب الفني',
        hi: 'XPS Geofoam — उत्पाद डेटा और तकनीकी अनुरोध',
        ur: 'XPS Geofoam — پروڈکٹ ڈیٹا اور تکنیکی درخواست',
      },
      desc: {
        en: 'Lightweight XPS fill blocks. Standard block 2500 × 700 × 400 mm; standard volume 0.70 m³. No public geofoam PDF is published on the official downloads page; request current grade data.',
        ar: 'بلوكات حشو XPS خفيفة الوزن. المقاس القياسي 2500 × 700 × 400 مم والحجم القياسي 0.70 م³. لا توجد نسخة PDF عامة لحشوات Geofoam على صفحة التنزيلات الرسمية؛ اطلب بيانات الفئة الحالية.',
        hi: 'हल्के XPS फिल ब्लॉक। मानक ब्लॉक 2500 × 700 × 400 मिमी; मानक आयतन 0.70 m³। आधिकारिक डाउनलोड पृष्ठ पर सार्वजनिक geofoam PDF नहीं है; वर्तमान ग्रेड डेटा माँगें।',
        ur: 'ہلکے XPS فل بلاکس۔ معیاری بلاک 2500 × 700 × 400 ملی میٹر؛ معیاری حجم 0.70 m³۔ سرکاری ڈاؤن لوڈ صفحے پر عوامی geofoam PDF نہیں؛ موجودہ گریڈ ڈیٹا طلب کریں۔',
      },
      category: 'geofoam',
      products: ['geofoam'],
      file: null,
      requestKey: 'product',
      size: tr('Data on request', 'البيانات عند الطلب', 'डेटा अनुरोध पर', 'ڈیٹا درخواست پر'),
      docLang: tr('English', 'الإنجليزية', 'अंग्रेज़ी', 'انگریزی'),
      revision: tr('No public revision stated', 'لا يوجد إصدار عام مذكور', 'कोई सार्वजनिक संस्करण नहीं', 'کوئی عوامی نظرثانی درج نہیں'),
      source: 'spf-xps.com/applications/geofoam.html',
      verified: 'review',
      note: tr('Geofoam grade selection is by the design engineer from loads and 1% strain data. Do not compare geofoam resistance with 10% deformation board values.',
        'يختار مهندس التصميم فئة Geofoam حسب الأحمال وبيانات الانفعال عند 1%. لا تقارن مقاومة Geofoam بقيم الألواح عند تشوه 10%.',
        'Geofoam ग्रेड का चयन डिज़ाइन इंजीनियर भार और 1% विकृति डेटा से करता है। Geofoam प्रतिरोध की तुलना 10% विरूपण बोर्ड मानों से न करें।',
        'Geofoam گریڈ کا انتخاب ڈیزائن انجینئر بوجھ اور 1% مسخ ڈیٹا سے کرتا ہے۔ Geofoam مزاحمت کا موازنہ 10% مسخ بورڈ اقدار سے نہ کریں۔'),
    },
  ];

  /* ---------- Resources / Technical Download Centre ---------- */
  let resState = { query: '', category: 'all', product: 'all' };

  const categories = [
    ['all', tr('All document types', 'كل أنواع الوثائق', 'सभी दस्तावेज़ प्रकार', 'تمام دستاویز اقسام')],
    ['technical', tr('Technical datasheets', 'أوراق البيانات الفنية', 'तकनीकी डेटा शीट', 'تکنیکی ڈیٹا شیٹ')],
    ['safety', tr('Safety documentation', 'وثائق السلامة', 'सुरक्षा दस्तावेज़', 'حفاظتی دستاویزات')],
    ['environmental', tr('Environmental declarations', 'الإقرارات البيئية', 'पर्यावरणीय घोषणाएँ', 'ماحولیاتی اعلانات')],
    ['certificates', tr('Certificates', 'الشهادات', 'प्रमाणपत्र', 'سرٹیفکیٹ')],
    ['reports', tr('Laboratory reports', 'تقارير المختبر', 'प्रयोगशाला रिपोर्ट', 'لیبارٹری رپورٹس')],
    ['geofoam', tr('Geofoam', 'Geofoam', 'Geofoam', 'Geofoam')],
    ['corporate', tr('Company documents', 'وثائق الشركة', 'कंपनी दस्तावेज़', 'کمپنی دستاویزات')],
    ['requests', tr('Restricted requests', 'الطلبات المقيدة', 'प्रतिबंधित अनुरोध', 'محدود درخواستیں')],
  ];
  const products = [
    ['all', tr('All products', 'كل المنتجات', 'सभी उत्पाद', 'تمام پروڈکٹس')],
    ['xps-board', tr('XPS insulation board', 'لوح عزل XPS', 'XPS इन्सुलेशन बोर्ड', 'XPS موصلیت بورڈ')],
    ['block-insert', tr('XPS block insert (Type 13)', 'حشوة بلوك XPS (النوع 13)', 'XPS ब्लॉक इन्सर्ट (टाइप 13)', 'XPS بلاک انسرٹ (ٹائپ 13)')],
    ['geofoam', 'Geofoam', 'Geofoam', 'Geofoam', 'Geofoam'],
    ['company', tr('Company / management systems', 'الشركة / أنظمة الإدارة', 'कंपनी / प्रबंधन प्रणालियाँ', 'کمپنی / مینجمنٹ سسٹم')],
  ];
  const labelFor = (list, id) => (list.find(row => row[0] === id) || list[0])[1];
  const productNames = (ids, separator) => ids.map(id => labelFor(products, id)).join(separator);

  function resourcesMarkup() {
    const title = tr('Technical Download Centre', 'مركز التنزيلات الفني', 'तकनीकी डाउनलोड केंद्र', 'تکنیکی ڈاؤن لوڈ مرکز');
    const intro = tr('Direct downloads for SPF documents published on the official website, plus a request route for restricted tests, approvals and project documents. Every file shows its scope, language, size and revision status.',
      'تنزيلات مباشرة لوثائق SPF المنشورة على الموقع الرسمي، مع مسار طلب للاختبارات والاعتمادات والوثائق المقيدة. يعرض كل ملف نطاقه ولغته وحجمه وحالة إصداره.',
      'आधिकारिक वेबसाइट पर प्रकाशित SPF दस्तावेज़ों के लिए सीधे डाउनलोड, और प्रतिबंधित परीक्षण, मंजूरी व परियोजना दस्तावेज़ों के लिए अनुरोध मार्ग। हर फ़ाइल का दायरा, भाषा, आकार और संस्करण स्थिति दिखाई जाती है।',
      'سرکاری ویب سائٹ پر شائع SPF دستاویزات کے لیے براہِ راست ڈاؤن لوڈ، اور محدود ٹیسٹ، منظوریاں اور منصوبہ دستاویزات کے لیے درخواست کا راستہ۔ ہر فائل کا دائرہ، زبان، سائز اور نظرثانی کی حیثیت دکھائی جاتی ہے۔');
    return '<div class="xps-resources">' +
      '<h2>' + esc(title) + '</h2><p class="route-intro">' + esc(intro) + '</p>' +
      '<div class="xps-tools">' +
      '<label><span class="field-label" for="xps-resource-search">' + esc(tr('Search documents', 'ابحث في الوثائق', 'दस्तावेज़ खोजें', 'دستاویزات تلاش کریں')) + '</span>' +
      '<input id="xps-resource-search" type="search" autocomplete="off" placeholder="' + esc(tr('e.g. datasheet, MSDS, ISO 9001, geofoam', 'مثال: ورقة بيانات، MSDS، ISO 9001، geofoam', 'जैसे डेटाशीट, MSDS, ISO 9001, geofoam', 'مثلاً ڈیٹا شیٹ، MSDS، ISO 9001، geofoam')) + '"></label>' +
      '<label><span class="field-label" for="xps-resource-category">' + esc(tr('Document category', 'فئة الوثيقة', 'दस्तावेज़ श्रेणी', 'دستاویز کی قسم')) + '</span><select id="xps-resource-category">' +
      categories.map(row => '<option value="' + row[0] + '"' + (resState.category === row[0] ? ' selected' : '') + '>' + esc(row[1]) + '</option>').join('') + '</select></label>' +
      '<label><span class="field-label" for="xps-resource-product">' + esc(tr('Product', 'المنتج', 'उत्पाद', 'پروڈکٹ')) + '</span><select id="xps-resource-product">' +
      products.map(row => '<option value="' + row[0] + '"' + (resState.product === row[0] ? ' selected' : '') + '>' + esc(row[1]) + '</option>').join('') + '</select></label>' +
      '</div>' +
      '<div class="xps-info-bar"><span role="status" id="xps-resource-count"></span>' +
      '<button type="button" data-xps-reset>' + esc(tr('Clear filters', 'مسح عوامل التصفية', 'फ़िल्टर हटाएँ', 'فلٹر صاف کریں')) + '</button></div>' +
      '<div id="xps-resource-list" class="xps-grid"></div>' +
      '<p class="xps-note"><strong>' + esc(tr('Accuracy note:', 'ملاحظة الدقة:', 'सटीकता नोट:', 'درستگی نوٹ:')) + '</strong> ' +
      esc(tr('Documents are checked against the official SPF website on 30 December 2026. Published files do not carry revision dates on their covers. Confirm the current issue and scope with SPF before specification or submittal.',
        'تم التحقق من الوثائق مقابل الموقع الرسمي لـ SPF في 30 ديسمبر 2026. لا تحمل الملفات المنشورة تواريخ إصدار على أغلفتها. أكّد الإصدار الحالي والنطاق مع المصنع قبل الاعتماد أو التقديم.',
        'दस्तावेज़ 30 दिसंबर 2026 को आधिकारिक SPF वेबसाइट से जाँचे गए। प्रकाशित फ़ाइलों के कवर पर संस्करण तिथि नहीं है। निर्दिष्ट करने या जमा करने से पहले SPF से वर्तमान संस्करण और दायरा पुष्टि करें।',
        'دستاویزات 30 دسمبر 2026 کو سرکاری SPF ویب سائٹ سے جانچی گئیں۔ شائع فائلوں کے سرورق پر نظرثانی کی تاریخ درج نہیں۔ تفصیل یا جمع کرائی سے پہلے SPF سے موجودہ ایڈیشن اور دائرہ تصدیق کریں۔')) + '</p></div>';
  }

  function matchesTerms(text, terms) {
    const hay = text.toLowerCase();
    return terms.every(term => hay.includes(term));
  }

  function updateResources() {
    const list = document.getElementById('xps-resource-list');
    if (!list) { return; }
    const search = document.getElementById('xps-resource-search');
    const cat = document.getElementById('xps-resource-category');
    const prod = document.getElementById('xps-resource-product');
    resState.query = search ? search.value.trim() : '';
    resState.category = cat ? cat.value : 'all';
    resState.product = prod ? prod.value : 'all';
    const terms = resState.query.toLowerCase().split(/\s+/).filter(Boolean);
    const cards = [];

    for (const d of documents) {
      const title = loc(d.title);
      const desc = loc(d.desc);
      const note = loc(d.note);
      const catLabel = labelFor(categories, d.category);
      const productLabels = productNames(d.products, ' ');
      const haystack = [title, desc, note, d.docLang, d.revision, d.source, d.id, catLabel, productLabels, d.category, d.products.join(' ')].join(' ');
      const catOk = resState.category === 'all' || resState.category === d.category;
      const prodOk = resState.product === 'all' || d.products.includes(resState.product) || d.products.includes('all');
      if (!catOk || !prodOk || !matchesTerms(haystack, terms)) { continue; }
      const isImage = Boolean(d.image);
      const src = d.file || d.image;
      const verifiedLabel = d.verified === 'official'
        ? tr('Verified official file', 'ملف رسمي تم التحقق منه', 'सत्यापित आधिकारिक फ़ाइल', 'تصدیق شدہ سرکاری فائل')
        : tr('Reviewed — kept as is', 'تمت المراجعة — محفوظ كما هو', 'समीक्षित — यथावत रखा', 'جائزہ شدہ — برقرار');
      const actions = [];
      if (src) {
        actions.push('<button type="button" class="xps-btn" data-xps-preview data-title="' + esc(title) + '" data-type="' + (isImage ? 'image' : 'pdf') + '" data-src="' + esc(src) + '" data-file="' + esc(d.file || '') + '">' + esc(tr('Preview', 'معاينة', 'पूर्वावलोकन', 'پیش منظر')) + '</button>');
        actions.push('<a class="xps-btn xps-btn--primary" href="' + esc(src) + '" download>' + esc(tr('Download', 'تحميل', 'डाउनलोड', 'ڈاؤن لوڈ')) + '</a>');
      }
      if (d.requestKey) {
        actions.push('<a class="xps-btn xps-btn--primary" href="' + esc(contactRequest(d.requestKey)) + '">' + esc(tr('Prepare request', 'جهّز الطلب', 'अनुरोध तैयार करें', 'درخواست تیار کریں')) + '</a>');
      }
      cards.push('<article class="xps-card">' +
        '<div class="xps-badges"><span class="xps-badge">' + esc(catLabel) + '</span><span class="xps-badge ' + (d.verified === 'official' ? 'xps-badge--ok' : 'xps-badge--warn') + '">' + esc(verifiedLabel) + '</span></div>' +
        '<h3>' + esc(title) + '</h3><p>' + esc(desc) + '</p>' +
        '<dl class="xps-meta"><dt>' + esc(tr('Product', 'المنتج', 'उत्पाद', 'پروڈکٹ')) + '</dt><dd>' + esc(productNames(d.products, ' · ')) + '</dd>' +
        '<dt>' + esc(tr('File', 'الملف', 'फ़ाइल', 'فائل')) + '</dt><dd><bdi dir="ltr">' + esc((isImage ? 'WebP' : 'PDF') + ' · ' + d.size + (d.pages ? ' · ' + d.pages : '')) + '</bdi></dd>' +
        '<dt>' + esc(tr('Language', 'اللغة', 'भाषा', 'زبان')) + '</dt><dd>' + esc(d.docLang) + '</dd>' +
        '<dt>' + esc(tr('Revision', 'الإصدار', 'संस्करण', 'نظرثانی')) + '</dt><dd>' + esc(d.revision) + '</dd>' +
        '<dt>' + esc(tr('Source', 'المصدر', 'स्रोत', 'ماخذ')) + '</dt><dd><bdi dir="ltr">' + esc(d.source) + '</bdi></dd></dl>' +
        '<p>' + esc(note) + '</p><div class="xps-actions">' + actions.join('') + '</div></article>');
    }

    for (const row of requestRows) {
      const [key, title, desc, prodIds, catKey] = row;
      const catOk = resState.category === 'all' || resState.category === catKey;
      const prodOk = resState.product === 'all' || prodIds.includes(resState.product);
      const productLabels = productNames(prodIds, ' ');
      const haystack = [title, desc, key, 'request', productLabels, catKey, 'ISO 9001', 'TDS', 'XPS'].join(' ');
      if (!catOk || !prodOk || !matchesTerms(haystack, terms)) { continue; }
      cards.push('<article class="xps-card">' +
        '<div class="xps-badges"><span class="xps-badge">' + esc(tr('Restricted request', 'طلب مقيد', 'प्रतिबंधित अनुरोध', 'محدود درخواست')) + '</span></div>' +
        '<h3>' + esc(title) + '</h3><p>' + esc(desc) + '</p>' +
        '<dl class="xps-meta"><dt>' + esc(tr('Product', 'المنتج', 'उत्पाद', 'پروڈکٹ')) + '</dt><dd>' + esc(productNames(prodIds, ' · ')) + '</dd>' +
        '<dt>' + esc(tr('Availability', 'التوفر', 'उपलब्धता', 'دستیابی')) + '</dt><dd>' + esc(tr('Prepared as a contact draft; not a public download', 'يُجهّز كمسودة تواصل؛ ليس تنزيلًا عامًا', 'संपर्क मसौदे के रूप में तैयार; सार्वजनिक डाउनलोड नहीं', 'رابطہ مسودے کے طور پر تیار؛ عوامی ڈاؤن لوڈ نہیں')) + '</dd></dl>' +
        '<div class="xps-actions"><a class="xps-btn xps-btn--primary" href="' + esc(contactRequest(key)) + '">' + esc(tr('Prepare request', 'جهّز الطلب', 'अनुरोध तैयार करें', 'درخواست تیار کریں')) + '</a></div></article>');
    }

    const total = documents.length + requestRows.length;
    const count = document.getElementById('xps-resource-count');
    if (count) {
      count.textContent = tr(cards.length + ' of ' + total + ' documents shown', 'عرض ' + cards.length + ' من ' + total + ' وثيقة', total + ' में से ' + cards.length + ' दस्तावेज़ दिखाए गए', 'کل ' + total + ' میں سے ' + cards.length + ' دستاویزات دکھائی گئیں');
    }
    list.innerHTML = cards.length ? cards.join('') : '<p class="xps-empty">' + esc(tr('No documents match these filters. Try another term or clear the filters.', 'لا توجد وثائق مطابقة. جرّب عبارة أخرى أو امسح عوامل التصفية.', 'इन फ़िल्टरों से कोई दस्तावेज़ मेल नहीं खाता। दूसरा शब्द आज़माएँ या फ़िल्टर हटाएँ।', 'ان فلٹرز سے کوئی دستاویز مماثل نہیں۔ دوسرا لفظ آزمائیں یا فلٹر صاف کریں۔')) + '</p>';
  }

  function mountPackage() {
    if (!window.spfProducts) return;
    const {board,geofoam} = window.spfProducts;
    const title = tr('Build a technical submittal','إعداد ملف فني','तकनीकी फ़ाइल बनाएँ','تکنیکی فائل تیار کریں');
    const families = [tr('Insulation board','لوح عزل','इन्सुलेशन बोर्ड','موصلیت بورڈ'),tr('Block insert','حشوة بلوك','ब्लॉक इन्सर्ट','بلاک انسرٹ'),'XPS Geofoam'];
    const areas = [tr('Roof','سطح','छत','چھت'),tr('Wall','جدار','दीवार','دیوار'),tr('Floor','أرضية','फ़र्श','فرش'),tr('Foundation','أساسات','नींव','بنیاد'),tr('Cold room','غرفة تبريد','कोल्ड रूम','کولڈ روم'),tr('Panel','لوح مركب','पैनल','پینل')];
    const labels = [tr('Product','المنتج','उत्पाद','مصنوعات'),tr('Application','التطبيق','उपयोग','استعمال'),tr('Grade','الفئة','ग्रेड','گریڈ'),tr('Thickness (mm)','السماكة (مم)','मोटाई (मिमी)','موٹائی (ملی میٹر)')];
    const warning = tr('For review only. Confirm grade, availability and revisions with SPF. Older documents may show former contacts and finishes. Boards are smooth only. Rough finish is limited to Type 13 inserts.','للمراجعة فقط. تأكد من الفئة والتوفر والإصدار مع المصنع. قد ترد بيانات اتصال وتشطيبات سابقة في المرفقات. الألواح ملساء فقط والخشونة لحشوات النوع 13 حصراً.','केवल समीक्षा के लिए। ग्रेड, उपलब्धता और संस्करण SPF से जाँचें। पुराने दस्तावेज़ों में पुराने संपर्क और फ़िनिश हो सकते हैं। बोर्ड केवल चिकने हैं। खुरदरी सतह केवल टाइप 13 इन्सर्ट पर है।','صرف جائزے کے لیے۔ گریڈ، دستیابی اور نسخے کی SPF سے تصدیق کریں۔ پرانی دستاویزات میں سابقہ رابطے اور سطحیں ہو سکتی ہیں۔ بورڈ صرف ہموار ہیں۔ کھردری سطح صرف ٹائپ 13 انسرٹ کے لیے ہے۔');
    const form = document.createElement('form');
    form.id = 'submittal';
    form.className = 'document-register';
    form.innerHTML = '<h2>'+title+'</h2><div class="xps-tools">'+labels.map(label=>'<label>'+label+'<select></select></label>').join('')+'</div><div class="package-options"></div><p class="note">'+warning+'</p><div><button class="xps-btn xps-btn--primary" type="submit">'+tr('Download combined PDF','تحميل ملف PDF المجمع','संयुक्त PDF डाउनलोड करें','مشترکہ PDF ڈاؤن لوڈ کریں')+'</button> <span role="status"></span></div>';
    document.getElementById('document-library').before(form);
    const fields = [...form.querySelectorAll('select')];
    const [family,area,grade,size] = fields;
    const options = (field,items) => {
      field.parentElement.hidden = !items.length;
      field.replaceChildren(...items.map(item=>new Option(item,item)));
    };
    options(family,families);
    const status = form.querySelector('[role=status]');
    const optionsBox = form.querySelector('.package-options');
    function refresh() {
      const index = family.selectedIndex;
      options(area,index===0 ? areas : []);
      options(grade,index===0 ? board.grades.map(g=>'Type '+g.id) : index===1 ? ['Type 13'] : geofoam.grades.filter(g=>!g.proposed).map(g=>g.id));
      options(size,index===0 ? board.thicknesses : []);
      if (!index) size.value='100';
      const files = ['xps-msds','xps-company-profile'];
      if(index!==2) files.unshift(index===0?'xps-technical-data':'xps-block-insert-technical-data');
      optionsBox.replaceChildren();
      if(index===2) {
        const note=document.createElement('p');
        note.textContent=tr('Request a current Geofoam datasheet from SPF separately.','اطلب ورقة بيانات الجيوفوم الحالية من المصنع بشكل منفصل.','Geofoam की वर्तमान डेटा शीट SPF से अलग से माँगें।','Geofoam کی موجودہ ڈیٹا شیٹ SPF سے الگ طلب کریں۔');
        optionsBox.append(note);
      }
      for (const file of files) {
        const label=document.createElement('label');
        const box=document.createElement('input');
        box.type='checkbox'; box.value=file; box.checked=file!=='xps-company-profile';
        const entry=documents.find(doc=>doc.file==='assets/docs/'+file+'.pdf');
        label.append(box,' '+entry.title[lang]);
        optionsBox.append(label);
      }
      status.textContent='';
    }
    refresh();
    family.onchange=refresh;
    form.onsubmit=async event=>{
      event.preventDefault();
      const files=[...optionsBox.querySelectorAll('input:checked')].map(box=>box.value);
      if(!files.length) { status.textContent=tr('Select a document.','اختر وثيقة.','दस्तावेज़ चुनें।','دستاویز منتخب کریں۔'); return; }
      const rows=fields.map((field,i)=>[labels[i],field.value]).filter(row=>row[1]);
      if(family.selectedIndex===2) rows.push(['L × W × H',geofoam.blockMm.join(' × ')+' mm']);
      const button=form.querySelector('button');
      button.disabled=true;
      status.textContent='PDF …';
      try {
        const {buildPackage}=await import('./submittal.js');
        await buildPackage({lang,rows,warning,files});
        status.textContent='';
      } catch (error) {
        console.error(error);
        status.textContent=tr('Could not prepare the PDF. Retry or download each file below.','تعذر إعداد الملف. أعد المحاولة أو حمّل الوثائق أدناه.','PDF नहीं बन सकी। नीचे से अलग फ़ाइलें डाउनलोड करें।','PDF نہیں بن سکی۔ نیچے الگ فائلیں ڈاؤن لوڈ کریں۔');
      } finally { button.disabled=false; }
    };
  }

  function mountResources() {
    const library = document.getElementById('document-library');
    if (!library) { return; }
    document.getElementById('submittal')?.remove();
    mountPackage();
    library.innerHTML = resourcesMarkup();
    updateResources();
  }

  /* ---------- Quality certificates gallery ---------- */
  const certs = [
    { id: 'ul', img: 'ul.webp', name: tr('UL 723 Certificate of compliance — XPS boards', 'شهادة امتثال UL 723 — ألواح XPS', 'UL 723 अनुपालन प्रमाणपत्र — XPS बोर्ड', 'UL 723 تعمیل سرٹیفکیٹ — XPS بورڈ'),
      issuer: 'UL', ref: 'UL-US-26134661-0', product: tr('XPS boards (tested specimens)', 'ألواح XPS (العينات المختبرة)', 'XPS बोर्ड (परीक्षित नमूने)', 'XPS بورڈ (ٹیسٹ شدہ نمونے)'),
      valid: tr('Issued 29 September 2026 · expiry not stated', 'صدرت في 29 سبتمبر 2026 · تاريخ الانتهاء غير مذكور', 'जारी 29 सितंबर 2026 · समाप्ति नहीं दी गई', 'جاری 29 ستمبر 2026 · میعاد درج نہیں'),
      scope: tr('Surface burning characteristics. Test report ZJ836-1, Thomas Bell-Wright Saudi Arabia Ltd., tested 2 February 2026. Not a fire-resistance rating for a building assembly.', 'خصائص الاحتراق السطحي. تقرير الاختبار ZJ836-1، Thomas Bell-Wright Saudi Arabia Ltd.، تاريخ الاختبار 2 فبراير 2026. ليس تصنيف مقاومة حريق لنظام بناء.', 'सतही ज्वलन विशेषताएँ। परीक्षण रिपोर्ट ZJ836-1, Thomas Bell-Wright Saudi Arabia Ltd., परीक्षण 2 फरवरी 2026। भवन संयोजन की अग्नि-प्रतिरोध रेटिंग नहीं।', 'سطحی جلنے کی خصوصیات۔ ٹیسٹ رپورٹ ZJ836-1، Thomas Bell-Wright Saudi Arabia Ltd.، ٹیسٹ 2 فروری 2026۔ عمارت کے نظام کی آگ مزاحمتی درجہ بندی نہیں۔') },
    { id: 'epd', img: 'epd.webp', name: tr('Environmental Product Declaration (EPD) — XPS boards', 'إقرار المنتج البيئي (EPD) — ألواح XPS', 'पर्यावरणीय उत्पाद घोषणा (EPD) — XPS बोर्ड', 'ماحولیاتی پروڈکٹ اعلان (EPD) — XPS بورڈ'),
      issuer: 'The International EPD System', ref: 'EPD-IES-0028906 / 0028907 / 0028908 / 0028909', product: tr('XPS boards, Types VI, IV, VII and V', 'ألواح XPS، الأنواع VI وIV وVII وV', 'XPS बोर्ड, टाइप VI, IV, VII और V', 'XPS بورڈ، اقسام VI، IV، VII اور V'),
      valid: tr('Version 23 March 2026 · valid until 22 March 2031', 'الإصدار 23 مارس 2026 · صالح حتى 22 مارس 2031', 'संस्करण 23 मार्च 2026 · 22 मार्च 2031 तक वैध', 'ورژن 23 مارچ 2026 · 22 مارچ 2031 تک معتبر'),
      scope: tr('Declared to ISO 14025 and EN 15804+A2. One declaration per board type.', 'مُعلن وفق ISO 14025 وEN 15804+A2. إقرار لكل فئة من الألواح.', 'ISO 14025 और EN 15804+A2 के अनुसार घोषित। प्रत्येक बोर्ड प्रकार के लिए एक घोषणा।', 'ISO 14025 اور EN 15804+A2 کے مطابق اعلان۔ ہر بورڈ قسم کے لیے ایک اعلان۔') },
    { id: 'hpd', img: 'hpd.webp', name: tr('Health Product Declaration (HPD)', 'إقرار المنتج الصحي (HPD)', 'स्वास्थ्य उत्पाद घोषणा (HPD)', 'صحت پروڈکٹ اعلان (HPD)'),
      issuer: tr('Not stated on official quality page', 'غير مذكورة في صفحة الجودة الرسمية', 'आधिकारिक गुणवत्ता पृष्ठ पर नहीं', 'سرکاری کوالٹی صفحے پر درج نہیں'), ref: 'HPD 20990485', product: tr('XPS insulation', 'عزل XPS', 'XPS इन्सुलेशन', 'XPS موصلیت'),
      valid: '2026-07-14 – 2029-07-08',
      scope: tr('Page 1 of 11. Request the full declaration from SPF.', 'الصفحة 1 من 11. اطلب الإقرار الكامل من المصنع.', 'पृष्ठ 1 / 11। पूर्ण घोषणा SPF से माँगें।', 'صفحہ 1 از 11۔ مکمل دستاویز SPF سے طلب کریں۔') },
    { id: 'iso-9001', img: 'iso-9001.webp', name: 'ISO 9001:2015 — ' + tr('Quality management', 'إدارة الجودة', 'गुणवत्ता प्रबंधन', 'کوالٹی مینجمنٹ'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-Q-900429', product: tr('SPF — manufacture and supply of XPS products', 'SPF — تصنيع وتوريد منتجات XPS', 'SPF — XPS उत्पादों का निर्माण और आपूर्ति', 'SPF — XPS مصنوعات کی تیاری اور فراہمی'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Quality management system certificate.', 'شهادة نظام إدارة الجودة.', 'गुणवत्ता प्रबंधन प्रणाली प्रमाणपत्र।', 'کوالٹی مینجمنٹ سسٹم سرٹیفکیٹ۔') },
    { id: 'iso-14001', img: 'iso-14001.webp', name: 'ISO 14001:2015 — ' + tr('Environmental management', 'الإدارة البيئية', 'पर्यावरण प्रबंधन', 'ماحولیاتی مینجمنٹ'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-E-140429', product: tr('SPF — manufacture and supply of XPS products', 'SPF — تصنيع وتوريد منتجات XPS', 'SPF — XPS उत्पादों का निर्माण और आपूर्ति', 'SPF — XPS مصنوعات کی تیاری اور فراہمی'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Environmental management system certificate.', 'شهادة نظام الإدارة البيئية.', 'पर्यावरण प्रबंधन प्रणाली प्रमाणपत्र।', 'ماحولیاتی مینجمنٹ سسٹم سرٹیفکیٹ۔') },
    { id: 'iso-45001', img: 'iso-45001.webp', name: 'ISO 45001:2018 — ' + tr('Occupational health and safety', 'الصحة والسلامة المهنية', 'व्यावसायिक स्वास्थ्य और सुरक्षा', 'پیشہ ورانہ صحت و حفاظت'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-H-450429', product: tr('SPF — manufacture and supply of XPS products', 'SPF — تصنيع وتوريد منتجات XPS', 'SPF — XPS उत्पादों का निर्माण और आपूर्ति', 'SPF — XPS مصنوعات کی تیاری اور فراہمی'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Occupational health and safety management system certificate.', 'شهادة نظام إدارة الصحة والسلامة المهنية.', 'व्यावसायिक स्वास्थ्य और सुरक्षा प्रबंधन प्रणाली प्रमाणपत्र।', 'پیشہ ورانہ صحت و حفاظت مینجمنٹ سسٹم سرٹیفکیٹ۔') },
    { id: 'iso-50001', img: 'iso-50001.webp', name: 'ISO 50001:2018 — ' + tr('Energy management', 'إدارة الطاقة', 'ऊर्जा प्रबंधन', 'توانائی مینجمنٹ'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-N-500429', product: tr('SPF — manufacture and supply of XPS products', 'SPF — تصنيع وتوريد منتجات XPS', 'SPF — XPS उत्पादों का निर्माण और आपूर्ति', 'SPF — XPS مصنوعات کی تیاری اور فراہمی'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Energy management system certificate.', 'شهادة نظام إدارة الطاقة.', 'ऊर्जा प्रबंधन प्रणाली प्रमाणपत्र।', 'توانائی مینجمنٹ سسٹم سرٹیفکیٹ۔') },
    { id: 'iso-17025', img: 'iso-17025.webp', name: 'ISO/IEC 17025:2017 — ' + tr('Testing laboratory competence', 'كفاءة المختبرات', 'परीक्षण प्रयोगशाला क्षमता', 'ٹیسٹنگ لیبارٹری قابلیت'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-TL-17025-429', product: tr('SPF testing laboratory', 'مختبر اختبارات SPF', 'SPF परीक्षण प्रयोगशाला', 'SPF ٹیسٹنگ لیبارٹری'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Testing laboratory competence. Request the current scope for the specific test method.', 'كفاءة مختبر الاختبارات. اطلب النطاق الحالي لطريقة الاختبار المحددة.', 'परीक्षण प्रयोगशाला क्षमता। विशिष्ट परीक्षण विधि के लिए वर्तमान दायरा माँगें।', 'ٹیسٹنگ لیبارٹری قابلیت۔ مخصوص ٹیسٹ طریقے کے لیے موجودہ دائرہ طلب کریں۔') },
    { id: 'iso-14021', img: 'iso-14021.webp', name: 'EN/ISO 14021:2021 — ' + tr('Environmental labelling', 'وضع العلامات البيئية', 'पर्यावरणीय लेबलिंग', 'ماحولیاتی لیبلنگ'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-EN-EL-429', product: tr('SPF XPS products', 'منتجات SPF XPS', 'SPF XPS उत्पाद', 'SPF XPS مصنوعات'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Environmental labelling certificate.', 'شهادة وضع العلامات البيئية.', 'पर्यावरणीय लेबलिंग प्रमाणपत्र।', 'ماحولیاتی لیبلنگ سرٹیفکیٹ۔') },
    { id: 'grs', img: 'grs.webp', name: 'GRS 4.0 — ' + tr('Global Recycled Standard', 'المعيار العالمي لإعادة التدوير', 'वैश्विक पुनर्चक्रित मानक', 'عالمی ری سائیکلڈ اسٹینڈرڈ'),
      issuer: 'Certification Assurance International (CAI)', ref: 'KSA-GRS-429', product: tr('SPF XPS products', 'منتجات SPF XPS', 'SPF XPS उत्पाद', 'SPF XPS مصنوعات'),
      valid: tr('Issued 11 July 2026 · valid until 10 July 2029', 'صادرة في 11 يوليو 2026 · صالحة حتى 10 يوليو 2029', 'जारी 11 जुलाई 2026 · 10 जुलाई 2029 तक वैध', 'جاری 11 جولائی 2026 · 10 جولائی 2029 تک معتبر'),
      scope: tr('Global Recycled Standard 4.0 certificate.', 'شهادة المعيار العالمي لإعادة التدوير 4.0.', 'ग्लोबल रीसाइकल्ड स्टैंडर्ड 4.0 प्रमाणपत्र।', 'عالمی ری سائیکلڈ اسٹینڈرڈ 4.0 سرٹیفکیٹ۔') },
    { id: 'saudi-made', img: 'saudi-made.webp', name: tr('Saudi Made — Programme member', 'السعودية تصنع — عضو في البرنامج', 'सऊदी मेड — कार्यक्रम सदस्य', 'سعودی میک — پروگرام ممبر'),
      issuer: tr('Saudi Made programme', 'برنامج السعودية تصنع', 'सऊदी मेड कार्यक्रम', 'سعودی میک پروگرام'), ref: tr('Not stated on official page', 'غير مذكور في الصفحة الرسمية', 'आधिकारिक पृष्ठ पर नहीं', 'سرکاری صفحے پر درج نہیں'), product: tr('SPF / STAYROMAX XPS', 'SPF / ستايروماكس XPS', 'SPF / STAYROMAX XPS', 'SPF / STAYROMAX XPS'),
      valid: tr('Programme membership · expiry not stated', 'عضوية البرنامج · تاريخ الانتهاء غير مذكور', 'कार्यक्रम सदस्यता · समाप्ति नहीं दी गई', 'پروگرام رکنیت · میعاد درج نہیں'),
      scope: tr('Published as a programme membership mark.', 'منشور كعلامة عضوية في البرنامج.', 'कार्यक्रम सदस्यता चिह्न के रूप में प्रकाशित।', 'پروگرام رکنیت نشان کے طور پر شائع۔') },
  ];

  function qualityGalleryMarkup() {
    const statusNote = tr('Certificate images are published on the official SPF quality page and were checked on 30 December 2026. Dates and numbers are copied from that page. Request the issued certificate from SPF and confirm scope, validity and current status before relying on it in a submittal.',
      'صور الشهادات منشورة على صفحة الجودة الرسمية لـ SPF وتم التحقق منها في 30 ديسمبر 2026. التواريخ والأرقام منقولة من الصفحة. اطلب الشهادة الصادرة من المصنع وأكّد النطاق والصلاحية والحالة الحالية قبل استخدامها في ملف الاعتماد.',
      'प्रमाणपत्र चित्र आधिकारिक SPF गुणवत्ता पृष्ठ पर प्रकाशित हैं और 30 दिसंबर 2026 को जाँचे गए। तिथियाँ और संख्याएँ उस पृष्ठ से ली गई हैं। सबमिटल में उपयोग से पहले SPF से जारी प्रमाणपत्र माँगें और दायरा, वैधता व वर्तमान स्थिति पुष्टि करें।',
      'سرٹیفکیٹ تصاویر سرکاری SPF کوالٹی صفحے پر شائع ہیں اور 30 دسمبر 2026 کو جانچی گئیں۔ تاریخیں اور نمبریں اسی صفحے سے لی گئی ہیں۔ جمع کرائی میں استعمال سے پہلے SPF سے جاری سرٹیفکیٹ طلب کریں اور دائرہ، مدت اور موجودہ حیثیت کی تصدیق کریں۔');
    const cards = certs.map(c =>
      '<article class="xps-cert-card">' +
      '<button type="button" class="xps-cert-thumb" data-xps-preview data-title="' + esc(c.name) + '" data-type="image" data-src="assets/images/certs/' + esc(c.img) + '" data-file="assets/images/certs/' + esc(c.img) + '" aria-label="' + esc(tr('Preview certificate', 'معاينة الشهادة', 'प्रमाणपत्र देखें', 'سرٹیفکیٹ دیکھیں') + ': ' + c.name) + '">' +
      '<img src="assets/images/certs/' + esc(c.img) + '" loading="lazy" alt="' + esc(c.name) + '"></button>' +
      '<h3>' + esc(c.name) + '</h3>' +
      '<dl class="xps-meta"><dt>' + esc(tr('Issuer', 'الجهة المصدرة', 'जारीकर्ता', 'جاری کنندہ')) + '</dt><dd>' + esc(c.issuer) + '</dd>' +
      '<dt>' + esc(tr('Product', 'المنتج', 'उत्पाद', 'پروڈکٹ')) + '</dt><dd>' + esc(c.product) + '</dd>' +
      '<dt>' + esc(tr('Reference', 'المرجع', 'संदर्भ', 'حوالہ')) + '</dt><dd><bdi dir="ltr">' + esc(c.ref) + '</bdi></dd>' +
      '<dt>' + esc(tr('Validity', 'الصلاحية', 'वैधता', 'مدت')) + '</dt><dd>' + esc(c.valid) + '</dd></dl>' +
      '<p>' + esc(c.scope) + '</p>' +
      '<div class="xps-actions"><button type="button" class="xps-btn" data-xps-preview data-title="' + esc(c.name) + '" data-type="image" data-src="assets/images/certs/' + esc(c.img) + '" data-file="assets/images/certs/' + esc(c.img) + '">' + esc(tr('Preview', 'معاينة', 'पूर्वावलोकन', 'پیش منظر')) + '</button>' +
      '<a class="xps-btn xps-btn--primary" href="assets/images/certs/' + esc(c.img) + '" download>' + esc(tr('Download image', 'تحميل الصورة', 'छवि डाउनलोड करें', 'تصویر ڈاؤن لوڈ کریں')) + '</a></div></article>').join('');
    return '<section class="xps-section" id="xps-cert-gallery" aria-labelledby="xps-cert-title">' +
      '<span class="xps-eyebrow">' + esc(tr('Certification gallery', 'معرض الشهادات', 'प्रमाणपत्र गैलरी', 'سرٹیفکیٹ گیلری')) + '</span>' +
      '<h2 id="xps-cert-title">' + esc(tr('Certificates, declarations and approvals', 'الشهادات والإقرارات والاعتمادات', 'प्रमाणपत्र, घोषणाएँ और मंजूरियाँ', 'سرٹیفکیٹ، اعلانات اور منظوریاں')) + '</h2>' +
      '<p class="xps-lead">' + esc(statusNote) + '</p>' +
      '<div class="xps-cert-gallery">' + cards + '</div>' +
      '<div class="xps-table-wrap"><table class="xps-table"><caption class="sr-only">' + esc(tr('Certificate register', 'سجل الشهادات', 'प्रमाणपत्र रजिस्टर', 'سرٹیفکیٹ رجسٹر')) + '</caption>' +
      '<thead><tr><th scope="col">' + esc(tr('Standard', 'المعيار', 'मानक', 'معیار')) + '</th><th scope="col">' + esc(tr('Scope', 'النطاق', 'दायरा', 'دائرہ')) + '</th><th scope="col">' + esc(tr('Certificate number', 'رقم الشهادة', 'प्रमाणपत्र संख्या', 'سرٹیفکیٹ نمبر')) + '</th><th scope="col">' + esc(tr('Valid until', 'صالحة حتى', 'वैधता', 'تا تاریخ معتبر')) + '</th></tr></thead>' +
      '<tbody><tr><th scope="row">EN 13164:2012+A1:2015</th><td>' + esc(tr('XPS products for buildings', 'منتجات XPS للمباني', 'भवनों के लिए XPS उत्पाद', 'عمارات کے لیے XPS مصنوعات')) + '</td><td><bdi dir="ltr">KSA-PD-EN-429</bdi></td><td><bdi dir="ltr">10 July 2029</bdi></td></tr></tbody></table></div>' +
      '<p class="xps-note">' + esc(tr('Management system certificates apply to the activities and sites listed in each certificate. A test report describes the samples tested. Neither establishes product approval for a specific project. The EN 13164 entry is listed in the official certificate register; no separate gallery image is published on the official page.',
        'تخص شهادات أنظمة الإدارة الأنشطة والمواقع المذكورة في كل شهادة. يصف تقرير الاختبار العينات المفحوصة. ولا تثبت أي منهما اعتماد المنتج لمشروع محدد. وردت EN 13164 في سجل الشهادات الرسمي دون صورة منفصلة على الصفحة الرسمية.',
        'प्रबंधन प्रणाली प्रमाणपत्र प्रत्येक प्रमाणपत्र में सूचीबद्ध गतिविधियों और स्थलों पर लागू होते हैं। परीक्षण रिपोर्ट परीक्षित नमूनों का वर्णन करती है। कोई भी विशिष्ट परियोजना के लिए उत्पाद मंजूरी सिद्ध नहीं करता। EN 13164 आधिकारिक प्रमाणपत्र रजिस्टर में सूचीबद्ध है; आधिकारिक पृष्ठ पर अलग गैलरी छवि नहीं है।',
        'مینجمنٹ سسٹم سرٹیفکیٹ ہر سرٹیفکیٹ میں درج سرگرمیوں اور مقامات پر لاگو ہوتے ہیں۔ ٹیسٹ رپورٹ ٹیسٹ شدہ نمونوں کا بیان کرتی ہے۔ کوئی بھی کسی مخصوص منصوبے کے لیے پروڈکٹ منظوری ثابت نہیں کرتا۔ EN 13164 سرکاری سرٹیفکیٹ رجسٹر میں درج ہے؛ سرکاری صفحے پر الگ گیلری تصویر نہیں۔')) + '</p></section>';
  }

  function mountQuality() {
    if (document.getElementById('xps-cert-gallery')) { return; }
    const wrap = document.querySelector('#main .route-page .wrap');
    if (!wrap) { return; }
    const anchor = wrap.querySelector('.quality-page');
    const holder = document.createElement('div');
    holder.innerHTML = qualityGalleryMarkup();
    const section = holder.firstElementChild;
    if (anchor) { wrap.insertBefore(section, anchor); } else { wrap.appendChild(section); }
  }

  /* ---------- About additions ---------- */
  function aboutMarkup() {
    const milestones = [
      [tr('1995', '1995', '1995', '1995'), tr('Group begins insulation manufacturing in Dammam with expanded polystyrene (EPS) under the Stayromax EPS name.',
        'تبدأ المجموعة تصنيع العزل في الدمام بالبوليسترين الممدد (EPS) تحت علامة ستايروماكس EPS.',
        'समूह Stayromax EPS नाम से विस्तारित पॉलीस्टाइरीन (EPS) के साथ दम्माम में इन्सुलेशन निर्माण शुरू करता है।',
        'گروپ Stayromax EPS نام سے ایکسپینڈڈ پولیسٹیرین (EPS) کے ساتھ دمام میں موصلیت کی تیاری شروع کرتا ہے۔')],
      [tr('2 February 2026', '2 فبراير 2026', '2 फ़रवरी 2026', '2 فروری 2026'), tr('New XPS plant opened in Dammam. H.E. Eng. Khalil bin Ibrahim bin Salamah, Deputy Minister of Industry and Mineral Resources for Industrial Affairs, opened the plant.',
        'افتتاح مصنع XPS الجديد في الدمام. افتتح المصنع معالي المهندس خليل بن إبراهيم بن سلامة، نائب وزير الصناعة والثروة المعدنية للشؤون الصناعية.',
        'दम्माम में नया XPS संयंत्र खुला। उद्योग एवं खनिज संसाधन उप मंत्री (औद्योगिक मामले) माननीय इंजी. खलील बिन इब्राहिम बिन सलामा ने संयंत्र का उद्घाटन किया।',
        'دمام میں نیا XPS پلانٹ کھلا۔ صنعت و معدنیات کے نائب وزیر (صنعتی امور) معالی انجینئر خلیل بن ابراہیم بن سلامہ نے پلانٹ کا افتتاح کیا۔')],
      [tr('Today', 'اليوم', 'आज', 'آج'), tr('XPS boards and block inserts are made under the STAYROMAX XPS brand. Sales and logistics offices are listed for Dammam, Riyadh and Jeddah.',
        'تُنتج ألواح XPS وحشوات البلوك تحت علامة ستايروماكس XPS. وتضم مكاتب المبيعات والخدمات اللوجستية الدمام والرياض وجدة.',
        'XPS बोर्ड और ब्लॉक इन्सर्ट STAYROMAX XPS ब्रांड के तहत बनाए जाते हैं। बिक्री और लॉजिस्टिक्स कार्यालय दम्माम, रियाद और जेद्दा में सूचीबद्ध हैं।',
        'XPS بورڈ اور بلاک انسرٹ STAYROMAX XPS برانڈ کے تحت بنائے جاتے ہیں۔ فروخت اور لاجسٹکس دفاتر دمام، ریاض اور جدہ میں درج ہیں۔')],
    ];
    const offices = [
      ['SPF Factory', 'مصنع SPF', 'SPF कारखाना', 'SPF فیکٹری', tr('2nd Industrial City, Dammam 34332, Saudi Arabia', 'المدينة الصناعية الثانية، الدمام 34332، السعودية', 'दूसरा औद्योगिक शहर, दम्माम 34332, सऊदी अरब', 'دوسرا صنعتی شہر، دمام 34332، سعودی عرب'), 'https://maps.app.goo.gl/SKQKjicrBZUmBg4CA'],
      ['Sales and logistics office — Dammam', 'مكتب المبيعات والخدمات اللوجستية — الدمام', 'बिक्री और लॉजिस्टिक्स कार्यालय — दम्माम', 'فروخت و لاجسٹکس دفتر — دمام', 'Al Faiha, Eastern Province', 'الفيحاء، المنطقة الشرقية', 'अल फ़ैहा, पूर्वी प्रांत', 'الفیحاء، مشرقی صوبہ', 'https://maps.app.goo.gl/bWLmmaWEEfvcoikU9'],
      ['Sales and logistics office — Riyadh', 'مكتب المبيعات والخدمات اللوجستية — الرياض', 'बिक्री और लॉजिस्टिक्स कार्यालय — रियाद', 'فروخت و لاجسٹکس دفتر — ریاض', 'As Sulay, Riyadh Province', 'السلي، منطقة الرياض', 'अस सुलय, रियाद प्रांत', 'السلی، ریاض علاقہ', 'https://maps.app.goo.gl/aWhYDquopv4z8gY5A'],
      ['Sales and logistics office — Jeddah', 'مكتب المبيعات والخدمات اللوجستية — جدة', 'बिक्री और लॉजिस्टिक्स कार्यालय — जेद्दा', 'فروخت و لاجسٹکس دفتر — جدہ', 'Makkah Province', 'منطقة مكة المكرمة', 'मक्का प्रांत', 'مکہ علاقہ', 'https://maps.app.goo.gl/JXffvfozo2HtCGDx8'],
    ];
    return '<section class="xps-section" id="verified-company-info" aria-labelledby="xps-about-info-title">' +
      '<span class="xps-eyebrow">' + esc(tr('Verified company record', 'سجل الشركة الموثق', 'सत्यापित कंपनी रिकॉर्ड', 'تصدیق شدہ کمپنی ریکارڈ')) + '</span>' +
      '<h2 id="xps-about-info-title">' + esc(tr('Company history, scope and offices', 'تاريخ الشركة ونطاقها ومكاتبها', 'कंपनी इतिहास, दायरा और कार्यालय', 'کمپنی کی تاریخ، دائرہ اور دفاتر')) + '</h2>' +
      '<p class="xps-lead">' + esc(tr('SPF Company Limited is a member of Yousef M. Al-Dossary & Sons Holding Group Co. STAYROMAX XPS is its extruded polystyrene insulation brand. The facts below come from the official SPF website and company profile, checked on 30 December 2026.',
        'SPF Company Limited إحدى شركات مجموعة يوسف محمد الدوسري وأولاده القابضة. وستايروماكس XPS علامتها التجارية لألواح العزل بالبوليسترين المبثوق. المعلومات أدناه من الموقع الرسمي والملف التعريفي للمصنع، تم التحقق منها في 30 ديسمبر 2026.',
        'SPF Company Limited, Yousef M. Al-Dossary & Sons Holding Group Co. की सदस्य है। STAYROMAX XPS इसका एक्सट्रूडेड पॉलीस्टाइरीन इन्सुलेशन ब्रांड है। नीचे दिए तथ्य आधिकारिक SPF वेबसाइट और कंपनी प्रोफ़ाइल से हैं, 30 दिसंबर 2026 को जाँचे गए।',
        'SPF Company Limited گروپ یوسف محمد الدوسری اینڈ سنز ہولڈنگ کمپنی کا رکن ہے۔ STAYROMAX XPS اس کا ایکسٹروڈڈ پولیسٹیرین موصلیت برانڈ ہے۔ نیچے دیے حقائق سرکاری SPF ویب سائٹ اور کمپنی پروفائل سے ہیں، 30 دسمبر 2026 کو جانچے گئے۔')) + '</p>' +
      '<ul class="xps-steps">' + milestones.map(row => '<li><strong>' + esc(row[0]) + '</strong><span>' + esc(row[1]) + '</span></li>').join('') + '</ul>' +
      '<div class="xps-table-wrap"><table class="xps-table"><thead><tr><th scope="col">' + esc(tr('Location', 'الموقع', 'स्थान', 'مقام')) + '</th><th scope="col">' + esc(tr('Address', 'العنوان', 'पता', 'پتہ')) + '</th><th scope="col">' + esc(tr('Map', 'الخريطة', 'नक्शा', 'نقشہ')) + '</th></tr></thead><tbody>' +
      offices.map(o => '<tr><th scope="row">' + esc(o[LI]) + '</th><td>' + esc(o[4 + LI]) + '</td><td><a class="text-link" href="' + esc(o[8]) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('Open map', 'افتح الخريطة', 'नक्शा खोलें', 'نقشہ کھولیں')) + ' ↗</a></td></tr>').join('') +
      '</tbody></table></div>' +
      '<p class="xps-note">' + esc(tr('The development website also states that the group began in 1995. Any claim of 1981 requires confirmation from SPF before publication. Production capacity and line rankings are reported as published by SPF; supporting evidence should be confirmed before external use.',
        'يشير موقع التطوير أيضًا إلى أن المجموعة بدأت عام 1995. أي ادعاء بعام 1981 يحتاج إلى تأكيد من المصنع قبل النشر. تُعرض الطاقة الإنتاجية وترتيب خطوط الإنتاج كما نشرها المصنع؛ ويجب تأكيد الأدلة الداعمة قبل الاستخدام الخارجي.',
        'विकास वेबसाइट समूह की शुरुआत 1995 बताती है। 1981 का कोई भी दावा प्रकाशन से पहले SPF से पुष्टि माँगता है। उत्पादन क्षमता और लाइन रैंकिंग SPF द्वारा प्रकाशित अनुसार दी गई हैं; बाहरी उपयोग से पहले सहायक प्रमाण पुष्टि करें।',
        'ترقیاتی ویب سائٹ گروپ کا آغاز 1995 بتاتی ہے۔ 1981 کا کوئی بھی دعویٰ اشاعت سے پہلے SPF سے تصدیق مانگتا ہے۔ پیداواری صلاحیت اور لائن درجہ بندی SPF کے شائع کردہ مطابق ہے؛ بیرونی استعمال سے پہلے معاون ثبوت کی تصدیق کریں۔')) + '</p></section>';
  }

  function mountAbout() {
    if (document.getElementById('verified-company-info')) { return; }
    const story = document.querySelector('#main .company-story');
    if (!story) { return; }
    const holder = document.createElement('div');
    holder.innerHTML = aboutMarkup();
    const section = holder.firstElementChild;
    const opening = story.querySelector('.company-opening');
    if (opening && opening.nextSibling) { story.insertBefore(section, opening.nextSibling); } else { story.appendChild(section); }
  }

  /* ---------- Manufacturing additions ---------- */
  function manufacturingMarkup() {
    const process = [
      [tr('01 Material preparation', '01 تحضير المواد', '01 सामग्री तैयारी', '01 مواد کی تیاری'), tr('Polystyrene resin (GPPS) is blended with formulation additives. Blowing agents enter through dedicated injection lines.', 'يُخلط راتنج البوليسترين (GPPS) مع إضافات التركيبة. وتدخل عوامل النفخ عبر خطوط حقن مخصصة.', 'पॉलीस्टाइरीन रेज़िन (GPPS) को फ़ॉर्मूलेशन योजकों के साथ मिलाया जाता है। ब्लोइंग एजेंट समर्पित इंजेक्शन लाइनों से प्रवेश करते हैं।', 'پولیسٹیرین رال (GPPS) کو فارمولیشن ایڈیٹوز کے ساتھ ملایا جاتا ہے۔ بلوئنگ ایجنٹ مخصوص انجیکشن لائنوں سے داخل ہوتے ہیں۔')],
      [tr('02 Extrusion and shaping', '02 البثق والتشكيل', '02 एक्सट्रूज़न और आकार', '02 ایکسٹروژن اور شکل'), tr('Controlled heat and pressure prepare the melt. Expansion at the die forms the closed-cell board.', 'تحضّر الحرارة والضغط المتحكمان المصهور. ويشكّل التمدد عند القالب اللوح ذا الخلايا المغلقة.', 'नियंत्रित ताप और दाब मेल्ट तैयार करते हैं। डाई पर फैलाव बंद-कोशिका बोर्ड बनाता है।', 'کنٹرول شدہ حرارت اور دباؤ پگھلے مادے کو تیار کرتے ہیں۔ ڈائی پر پھیلاؤ بند خلیوں والا بورڈ بناتا ہے۔')],
      [tr('03 Cooling and profiling', '03 التبريد والتشكيل الجانبي', '03 ठंडक और प्रोफ़ाइलिंग', '03 ٹھنڈک اور پروفائلنگ'), tr('Boards are calibrated, cooled, trimmed and given their shiplap edge profile.', 'تُعاير الألواح وتُبرّد وتُقص وتُمنح حافة متراكبة.', 'बोर्ड कैलिब्रेट, ठंडे, ट्रिम किए जाते हैं और उन्हें शिपलैप किनारा मिलता है।', 'بورڈ کیلیبریٹ، ٹھنڈے، تراشے جاتے ہیں اور انہیں شپ لیپ کنارہ دیا جاتا ہے۔')],
      [tr('04 Packaging and traceability', '04 التعبئة والتتبع', '04 पैकेजिंग और ट्रेसबिलिटी', '04 پیکنگ اور ٹریس ایبلٹی'), tr('Finished boards are stacked, wrapped and labelled before dry storage and dispatch.', 'تُكدّس الألواح النهائية وتُلف وتُوسم قبل التخزين الجاف والإرسال.', 'तैयार बोर्ड सूखे भंडारण और प्रेषण से पहले ढेर, लपेटे और लेबल किए जाते हैं।', 'تیار بورڈ خشک ذخیرہ اور روانگی سے پہلے ڈھیر، لپٹے اور لیبل کیے جاتے ہیں۔')],
    ];
    const checks = [
      [tr('Raw materials', 'المواد الخام', 'कच्चे माल', 'خام مال'), tr('Every raw material is sampled and checked before use.', 'تُؤخذ عينة من كل مادة خام وتُفحص قبل الاستخدام.', 'उपयोग से पहले हर कच्चे माल का नमूना जाँचा जाता है।', 'استعمال سے پہلے ہر خام مال کا نمونہ جانچا جاتا ہے۔')],
      [tr('During production', 'أثناء الإنتاج', 'उत्पादन के दौरान', 'پیداوار کے دوران'), tr('Physical and chemical analysis continues on the line to keep specifications stable.', 'يستمر التحليل الفيزيائي والكيميائي على الخط للحفاظ على ثبات المواصفات.', 'विनिर्देश स्थिर रखने के लिए लाइन पर भौतिक और रासायनिक विश्लेषण जारी रहता है।', 'تفصیلات مستحکم رکھنے کے لیے لائن پر طبعی و کیمیائی تجزیہ جاری رہتا ہے۔')],
      [tr('Finished boards', 'الألواح النهائية', 'तैयार बोर्ड', 'تیار بورڈ'), tr('Boards are sampled and tested in the laboratory against the specified standards.', 'تُؤخذ عينات من الألواح وتُختبر في المختبر وفق المعايير المحددة.', 'बोर्ड के नमूने लेकर प्रयोगशाला में निर्दिष्ट मानकों के अनुसार परीक्षण किया जाता है।', 'بورڈ کے نمونے لے کر لیبارٹری میں مقررہ معیارات کے مطابق ٹیسٹ کیے جاتے ہیں۔')],
      [tr('Identification and dispatch', 'التعريف والإرسال', 'पहचान और प्रेषण', 'شناخت اور روانگی'), tr('Boards are stacked, wrapped and labelled before storage and dispatch.', 'تُكدّس الألواح وتُلف وتُوسم قبل التخزين والإرسال.', 'भंडारण और प्रेषण से पहले बोर्ड ढेर, लपेटे और लेबल किए जाते हैं।', 'ذخیرہ اور روانگی سے پہلے بورڈ ڈھیر، لپٹے اور لیبل کیے جاتے ہیں۔')],
    ];
    const methods = ['ASTM C518', 'ASTM D1621', 'ASTM C203', 'ASTM C272', 'ASTM E96', 'ASTM D2126', 'ASTM E84', 'ASTM D2863'];
    return '<section class="xps-section" id="xps-manufacturing-detail" aria-labelledby="xps-mfg-title">' +
      '<span class="xps-eyebrow">' + esc(tr('Production and quality', 'الإنتاج والجودة', 'उत्पादन और गुणवत्ता', 'پیداوار اور کوالٹی')) + '</span>' +
      '<h2 id="xps-mfg-title">' + esc(tr('From resin to wrapped board', 'من الراتنج إلى لوح مغلف', 'रेज़िन से लपेटे बोर्ड तक', 'رال سے لپٹے بورڈ تک')) + '</h2>' +
      '<p class="xps-lead">' + esc(tr('The plant in Dammam’s Second Industrial City is dedicated to extruded polystyrene. The official company profile describes a 50,000 m² factory using European extrusion technology with integrated recovery of in-house scrap.',
        'مصنع المدينة الصناعية الثانية في الدمام مخصص للبوليسترين المبثوق. يصف الملف التعريفي الرسمي مصنعًا بمساحة 50,000 م² يستخدم تقنية بثق أوروبية مع استعادة متكاملة لبقايا الإنتاج الداخلية.',
        'दम्माम के दूसरे औद्योगिक शहर का संयंत्र एक्सट्रूडेड पॉलीस्टाइरीन के लिए समर्पित है। आधिकारिक कंपनी प्रोफ़ाइल 50,000 m² कारखाने का वर्णन करती है जो यूरोपीय एक्सट्रूज़न तकनीक और आंतरिक स्क्रैप की एकीकृत रिकवरी का उपयोग करता है।',
        'دمام کے دوسرے صنعتی شہر کا پلانٹ ایکسٹروڈڈ پولیسٹیرین کے لیے مخصوص ہے۔ سرکاری کمپنی پروفائل 50,000 m² فیکٹری بیان کرتی ہے جو یورپی ایکسٹروژن ٹیکنالوجی اور اندرونی اسکریپ کی مربوط بحالی استعمال کرتی ہے۔')) + '</p>' +
      '<ol class="xps-steps">' + process.map(row => '<li><strong>' + esc(row[0]) + '</strong><span>' + esc(row[1]) + '</span></li>').join('') + '</ol>' +
      '<h3 style="margin-top:30px;color:#16306b">' + esc(tr('Quality control checks', 'فحوصات مراقبة الجودة', 'गुणवत्ता नियंत्रण जाँच', 'کوالٹی کنٹرول جانچ')) + '</h3>' +
      '<ul class="xps-steps">' + checks.map(row => '<li><strong>' + esc(row[0]) + '</strong><span>' + esc(row[1]) + '</span></li>').join('') + '</ul>' +
      '<h3 style="margin-top:30px;color:#16306b">' + esc(tr('Laboratory test methods listed in the certificate register', 'طرق الاختبار المخبرية المذكورة في سجل الشهادات', 'प्रमाणपत्र रजिस्टर में सूचीबद्ध प्रयोगशाला परीक्षण विधियाँ', 'سرٹیفکیٹ رجسٹر میں درج لیبارٹری ٹیسٹ طریقے')) + '</h3>' +
      '<div class="xps-badges" style="margin-top:12px">' + methods.map(m => '<span class="xps-badge"><bdi dir="ltr">' + esc(m) + '</bdi></span>').join('') + '</div>' +
      '<h3 style="margin-top:30px;color:#16306b">' + esc(tr('Packaging and storage', 'التعبئة والتخزين', 'पैकेजिंग और भंडारण', 'پیکنگ اور ذخیرہ')) + '</h3>' +
      '<p class="xps-lead">' + esc(tr('Boards are wrapped on pallets, labelled and kept dry in the warehouse before loading. On site, protect boards from direct sun, flames and ignition sources, solvents and wind. Store flat on a clean, level base. Follow the safety data sheet.',
        'تُلف الألواح على منصات وتُوسم وتُحفظ جافة في المستودع قبل التحميل. في الموقع، احمِ الألواح من الشمس المباشرة واللهب ومصادر الاشتعال والمذيبات والرياح. خزّنها مسطحة على قاعدة نظيفة ومستوية واتبع ورقة بيانات السلامة.',
        'बोर्ड पैलेट पर लपेटे, लेबल किए और लोडिंग से पहले गोदाम में सूखे रखे जाते हैं। साइट पर बोर्ड को सीधी धूप, लौ और प्रज्वलन स्रोत, विलायक और हवा से बचाएँ। साफ़ समतल आधार पर सपाट रखें। सुरक्षा डेटा शीट का पालन करें।',
        'بورڈ پیلیٹوں پر لپٹے، لیبل کیے اور لوڈنگ سے پہلے گودام میں خشک رکھے جاتے ہیں۔ سائٹ پر بورڈ کو براہِ راست دھوپ، شعلے اور اشتعال کے ذرائع، سالوینٹس اور ہوا سے بچائیں۔ صاف ہموار بنیاد پر سیدھا رکھیں۔ حفاظتی ڈیٹا شیٹ پر عمل کریں۔')) + '</p>' +
      '<p class="xps-note">' + esc(tr('Annual capacity of 60,000 tonnes, the GCC line ranking and the world ranking are published on the official SPF website. They are company statements; confirm the supporting evidence before using them in external material.',
        'تُنشر الطاقة السنوية 60,000 طن وترتيب الخط في الخليج والعالم على الموقع الرسمي لـ SPF. وهي بيانات صادرة عن الشركة؛ أكّد الأدلة الداعمة قبل استخدامها في المواد الخارجية.',
        '60,000 टन वार्षिक क्षमता, GCC लाइन रैंकिंग और विश्व रैंकिंग आधिकारिक SPF वेबसाइट पर प्रकाशित हैं। ये कंपनी के कथन हैं; बाहरी सामग्री में उपयोग से पहले सहायक प्रमाण पुष्टि करें।',
        '60,000 ٹن سالانہ صلاحیت، GCC لائن درجہ بندی اور عالمی درجہ بندی سرکاری SPF ویب سائٹ پر شائع ہیں۔ یہ کمپنی کے بیانات ہیں؛ بیرونی مواد میں استعمال سے پہلے معاون ثبوت کی تصدیق کریں۔')) + '</p></section>';
  }

  function mountManufacturing() {
    if (document.getElementById('xps-manufacturing-detail')) { return; }
    const story = document.querySelector('#main .plant-story');
    if (!story) { return; }
    const holder = document.createElement('div');
    holder.innerHTML = manufacturingMarkup();
    story.appendChild(holder.firstElementChild);
  }

  /* ---------- Projects additions ---------- */
  function projectsMarkup() {
    const rows = [
      ['Royal Diriyah Opera House', 'دار الأوبرا الملكية بالدرعية', 'रॉयल दिरिया ओपेरा हाउस', 'رائل دیرویہ اوپیرا ہاؤس', 'DG2 – Boulevard Southwest. Type VII boards as void formers in inaccessible lift pits.', 'DG2 – البوليفارد الجنوبي الغربي. ألواح النوع VII كعناصر فراغ في حفر المصاعد التي لا يمكن الوصول إليها.', 'DG2 – बुलेवार्ड साउथवेस्ट। टाइप VII बोर्ड अगम्य लिफ्ट गड्ढों में वॉइड फ़ॉर्मर के रूप में।', 'DG2 – بلیوارڈ ساؤتھ ویسٹ۔ ٹائپ VII بورڈ ناقابل رسائی لفٹ گڑھوں میں وائیڈ فارمر کے طور پر۔', 'BV-BSW-105-0000-ECM-MAT-CE-000053', '25 December 2025', 'Minimum density specified 40 kg/m³; code B approved with comments.'],
      ['Qiddiya Resort Core — District Cooling Plant, Package 05', 'منتجع القدية — محطة التبريد المركزي، الحزمة 05', 'किद्दिया रिसॉर्ट कोर — डिस्ट्रिक्ट कूलिंग प्लांट, पैकेज 05', 'قدیہ ریزورٹ کور — ڈسٹرکٹ کولنگ پلانٹ، پیکج 05', 'Material submittal reference.', 'مرجع تقديم المواد.', 'सामग्री सबमिटल संदर्भ।', 'مواد جمع کرائی حوالہ۔', 'QC00912024-TDC-TEC-MTS-CIV-5A-A01-00016', '11 September 2025', ''],
      ['King Salman Park — CP-6.00 Landscape Works', 'حديقة الملك سلمان — أعمال تنسيق الموقع CP-6.00', 'किंग सलमान पार्क — CP-6.00 लैंडस्केप कार्य', 'کنگ سلمان پارک — CP-6.00 لینڈ اسکیپ کام', 'Landscape works package reference.', 'مرجع حزمة أعمال تنسيق الموقع.', 'लैंडस्केप कार्य पैकेज संदर्भ।', 'لینڈ اسکیپ کام پیکج حوالہ۔', 'KSP-NJV-LSN-COM-ARC-PQD-0364', '2 April 2024', ''],
      ['NEOM — Sindalah Island, Stage 4A Landscape Works', 'نيوم — جزيرة سندالة، المرحلة 4A أعمال تنسيق الموقع', 'NEOM — सिंदाला द्वीप, स्टेज 4A लैंडस्केप कार्य', 'NEOM — سندالہ جزیرہ، اسٹیج 4A لینڈ اسکیپ کام', 'Landscape works package reference.', 'مرجع حزمة أعمال تنسيق الموقع.', 'लैंडस्केप कार्य पैकेज संदर्भ।', 'لینڈ اسکیپ کام پیکج حوالہ۔', '13-211002-4800000206-NAP-LAN-MAT-000033', '3 February 2024', ''],
      ['ROSHN Sedra — Phase 2 / Gulf Green Co.', 'روشن سدرة — المرحلة الثانية / Gulf Green Co.', 'ROSHN सेद्रा — फेज़ 2 / Gulf Green Co.', 'ROSHN سدرا — فیز 2 / Gulf Green Co.', 'Housing package reference.', 'مرجع حزمة الإسكان.', 'आवास पैकेज संदर्भ।', 'ہاؤسنگ پیکج حوالہ۔', '00102-SPJ-001505-MAT-ARC-000227', '16 May 2026', ''],
      ['National Housing Company — Al Mashriqiya Project', 'الشركة الوطنية للإسكان — مشروع المشرقية', 'नेशनल हाउसिंग कंपनी — अल मशरीकिया परियोजना', 'نیشنل ہاؤسنگ کمپنی — المشریقیہ منصوبہ', 'Housing project reference.', 'مرجع مشروع إسكاني.', 'आवास परियोजना संदर्भ।', 'ہاؤسنگ منصوبہ حوالہ۔', 'TRM No. RH2102', '17 May 2022', ''],
    ];
    return '<section class="xps-section" id="documented-projects" aria-labelledby="xps-proj-title">' +
      '<span class="xps-eyebrow">' + esc(tr('Documented project references', 'مراجع المشاريع الموثقة', 'प्रलेखित परियोजना संदर्भ', 'دستاویزی منصوبہ حوالہ جات')) + '</span>' +
      '<h2 id="xps-proj-title">' + esc(tr('Six projects with a document number', 'ستة مشاريع بأرقام وثائق', 'दस्तावेज़ संख्या वाली छह परियोजनाएँ', 'دستاویز نمبر والے چھ منصوبے')) + '</h2>' +
      '<p class="xps-lead">' + esc(tr('The official SPF website publishes these six project references with the document number behind each one. They are material submittal and review records. A reference does not by itself confirm supply, delivery or approval of every product on the project. Confirm permissions and status with SPF before using a reference in a bid.',
        'ينشر الموقع الرسمي لـ SPF هذه المراجع الستة مع رقم الوثيقة لكل منها. وهي سجلات تقديم ومراجعة مواد. لا يؤكد المرجع بذاته توريد أو تسليم أو اعتماد كل منتج في المشروع. أكّد الأذونات والحالة مع المصنع قبل استخدام المرجع في منافسة.',
        'आधिकारिक SPF वेबसाइट ये छह परियोजना संदर्भ प्रत्येक के पीछे दस्तावेज़ संख्या के साथ प्रकाशित करती है। ये सामग्री सबमिटल और समीक्षा रिकॉर्ड हैं। संदर्भ स्वयं परियोजना के हर उत्पाद की आपूर्ति, डिलीवरी या मंजूरी की पुष्टि नहीं करता। बोली में संदर्भ उपयोग से पहले SPF से अनुमति और स्थिति पुष्टि करें।',
        'سرکاری SPF ویب سائٹ یہ چھ منصوبہ حوالہ جات ہر ایک کے پیچھے دستاویز نمبر کے ساتھ شائع کرتی ہے۔ یہ مواد جمع کرائی اور جائزے کے ریکارڈ ہیں۔ حوالہ بذات خود منصوبے کی ہر مصنوعات کی فراہمی، ترسیل یا منظوری کی تصدیق نہیں کرتا۔ بولی میں حوالہ استعمال سے پہلے SPF سے اجازت اور حیثیت کی تصدیق کریں۔')) + '</p>' +
      '<div class="xps-table-wrap"><table class="xps-table"><thead><tr><th scope="col">' + esc(tr('Project', 'المشروع', 'परियोजना', 'منصوبہ')) + '</th><th scope="col">' + esc(tr('Document reference', 'مرجع الوثيقة', 'दस्तावेज़ संदर्भ', 'دستاویز حوالہ')) + '</th><th scope="col">' + esc(tr('Date', 'التاريخ', 'तिथि', 'تاریخ')) + '</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '<br><small>' + esc(r[1]) + ' · ' + esc(r[2]) + ' · ' + esc(r[3]) + '</small><br><small>' + esc(r[4]) + ' · ' + esc(r[5]) + ' · ' + esc(r[6]) + '</small>' + (r[10] ? '<br><small>' + esc(r[10]) + '</small>' : '') + '</th><td><bdi dir="ltr">' + esc(r[7]) + '</bdi></td><td><bdi dir="ltr">' + esc(r[8]) + '</bdi></td></tr>').join('') +
      '</tbody></table></div>' +
      '<p class="xps-note">' + esc(tr('Case study highlight — Royal Diriyah Opera House: Type VII boards specified as void formers in inaccessible lift pits; minimum density 40 kg/m³; material review code B (approved with comments), 25 December 2025. The full project register below is preserved.',
        'دراسة حالة — دار الأوبرا الملكية بالدرعية: ألواح النوع VII كعناصر فراغ في حفر مصاعد لا يمكن الوصول إليها؛ أقل كثافة 40 كجم/م³؛ مراجعة المواد بالرمز B (معتمد مع ملاحظات) بتاريخ 25 ديسمبر 2025. سجل المشاريع الكامل أدناه محفوظ.',
        'केस स्टडी — रॉयल दिरिया ओपेरा हाउस: अगम्य लिफ्ट गड्ढों में वॉइड फ़ॉर्मर के रूप में टाइप VII बोर्ड; न्यूनतम घनत्व 40 kg/m³; सामग्री समीक्षा कोड B (टिप्पणियों के साथ मंजूर), 25 दिसंबर 2025। नीचे पूरा परियोजना रजिस्टर सुरक्षित है।',
        'کیس اسٹڈی — رائل دیرویہ اوپیرا ہاؤس: ناقابل رسائی لفٹ گڑھوں میں وائیڈ فارمر کے طور پر ٹائپ VII بورڈ؛ کم از کم کثافت 40 kg/m³؛ مواد جائزہ کوڈ B (تبصروں کے ساتھ منظور)، 25 دسمبر 2025۔ نیچے مکمل منصوبہ رجسٹر برقرار ہے۔')) + '</p></section>';
  }

  function mountProjects() {
    if (document.getElementById('documented-projects')) { return; }
    const register = document.getElementById('project-register');
    if (!register || !register.parentNode) { return; }
    const holder = document.createElement('div');
    holder.innerHTML = projectsMarkup();
    register.parentNode.insertBefore(holder.firstElementChild, register);
  }

  /* ---------- Apply and events ---------- */
  function apply() {
    lang = document.documentElement.lang || 'en';
    if (!(lang in LANGS)) { lang = 'en'; }
    LI = LANGS[lang];
    const page = document.body.dataset.page;
    if (page === 'resources') { mountResources(); }
    else if (page === 'quality') { mountQuality(); }
    else if (page === 'about') { mountAbout(); }
    else if (page === 'manufacturing') { mountManufacturing(); }
    else if (page === 'projects') { mountProjects(); }
  }

  document.addEventListener('click', event => {
    const preview = event.target.closest('[data-xps-preview]');
    if (preview) {
      event.preventDefault();
      openPreview(preview.dataset.title || '', preview.dataset.type || 'pdf', preview.dataset.src || '', preview.dataset.file || '');
      const dialog = document.getElementById('xps-preview-dialog');
      dialog?.querySelector('[data-xps-close-preview]')?.focus();
      return;
    }
    if (event.target.closest('[data-xps-close-preview]')) { closePreview(); return; }
    if (event.target.closest('[data-xps-reset]')) {
      resState = { query: '', category: 'all', product: 'all' };
      const search = document.getElementById('xps-resource-search');
      const cat = document.getElementById('xps-resource-category');
      const prod = document.getElementById('xps-resource-product');
      if (search) { search.value = ''; }
      if (cat) { cat.value = 'all'; }
      if (prod) { prod.value = 'all'; }
      updateResources();
      search?.focus();
    }
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'xps-resource-search') { updateResources(); }
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'xps-resource-category' || event.target.id === 'xps-resource-product') { updateResources(); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closePreview(); }
  });

  document.addEventListener('stayromax:route', () => { apply(); });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();
