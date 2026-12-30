// Generate the Knowledge Centre page shells. Run with: npm run build:portal
const fs = require('node:fs');

const ORIGIN = 'https://stayromax-xps.pages.dev';
const LANGS = ['en', 'ar', 'hi', 'ur'];
const RTL = new Set(['ar', 'ur']);
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%2300a6d6' d='M4 7h24v18H4z'/%3E%3C/svg%3E";

const pages = {
  knowledge: {
    en: ['Knowledge Centre', 'XPS insulation guides, articles, FAQs, installation, energy and export information grounded in official SPF sources.'],
    ar: ['مركز المعرفة', 'أدلة ومقالات وأسئلة شائعة حول عزل XPS والتركيب والطاقة والتصدير من مصادر SPF الرسمية.'],
    hi: ['ज्ञान केंद्र', 'आधिकारिक SPF स्रोतों पर आधारित XPS इन्सुलेशन गाइड, लेख, सामान्य प्रश्न, स्थापना, ऊर्जा और निर्यात जानकारी।'],
    ur: ['علمی مرکز', 'سرکاری SPF ذرائع پر مبنی XPS موصلیت گائیڈز، مضامین، عام سوالات، تنصیب، توانائی اور برآمد معلومات۔'],
  },
  faq: {
    en: ['XPS insulation FAQs', 'Answers about XPS material, grades, sizes, ordering, delivery, documents and SPF Company Limited.'],
    ar: ['الأسئلة الشائعة حول عزل XPS', 'إجابات حول مادة XPS والفئات والمقاسات والطلب والتسليم والوثائق وSPF Company Limited.'],
    hi: ['XPS इन्सुलेशन सामान्य प्रश्न', 'XPS सामग्री, ग्रेड, आकार, ऑर्डर, डिलीवरी, दस्तावेज़ और SPF Company Limited के उत्तर।'],
    ur: ['XPS موصلیت عام سوالات', 'XPS مواد، گریڈ، سائز، آرڈر، ترسیل، دستاویزات اور SPF Company Limited کے جوابات۔'],
  },
  articles: {
    en: ['XPS technical articles and guides', 'Eleven source-grounded articles on XPS insulation, grades, thermal conductivity, compressive strength, roofs, villas, geofoam and datasheets.'],
    ar: ['مقالات وأدلة XPS الفنية', 'أحد عشر مقالًا موثقًا عن عزل XPS والفئات والتوصيل الحراري والانضغاط والأسطح والفلل وGeofoam وأوراق البيانات.'],
    hi: ['XPS तकनीकी लेख और गाइड', 'XPS इन्सुलेशन, ग्रेड, तापीय चालकता, संपीड़न शक्ति, छत, विला, geofoam और डेटाशीट पर ग्यारह स्रोत-आधारित लेख।'],
    ur: ['XPS تکنیکی مضامین اور گائیڈز', 'XPS موصلیت، گریڈ، حرارتی چالکتا، دباؤ طاقت، چھتوں، ولاز، geofoam اور ڈیٹا شیٹ پر گیارہ ماخذ پر مبنی مضامین۔'],
  },
  'energy-conservation': {
    en: ['Energy conservation and XPS insulation', 'Official Saudi insulation and electricity figures, how insulation saves energy and the thickness heat-flow table.'],
    ar: ['ترشيد الطاقة وعزل XPS', 'الأرقام السعودية الرسمية للعزل والكهرباء، وكيف يوفر العزل الطاقة وجدول السماكة وتدفق الحرارة.'],
    hi: ['ऊर्जा संरक्षण और XPS इन्सुलेशन', 'सऊदी इन्सुलेशन व बिजली के आधिकारिक आँकड़े, इन्सुलेशन ऊर्जा कैसे बचाता है और मोटाई ऊष्मा प्रवाह तालिका।'],
    ur: ['توانائی کا تحفظ اور XPS موصلیت', 'سعودی موصلیت و بجلی کے سرکاری اعداد و شمار، موصلیت توانائی کیسے بچاتی ہے اور موٹائی حرارت بہاؤ جدول۔'],
  },
  'installation-guides': {
    en: ['XPS installation guides', 'Practical installation and site handling guidance for roofs, walls, floors, block inserts, geofoam and storage.'],
    ar: ['أدلة تركيب XPS', 'إرشادات عملية للتركيب والتداول في الموقع للأسطح والجدران والأرضيات وحشوات البلوك وGeofoam والتخزين.'],
    hi: ['XPS स्थापना गाइड', 'छत, दीवार, फ़र्श, ब्लॉक इन्सर्ट, geofoam और भंडारण के लिए व्यावहारिक स्थापना और साइट संभाल मार्गदर्शन।'],
    ur: ['XPS تنصیب گائیڈ', 'چھتوں، دیواروں، فرشوں، بلاک انسرٹ، geofoam اور ذخیرے کے لیے عملی تنصیب اور سائٹ سنبھال رہنمائی۔'],
  },
  news: {
    en: ['STAYROMAX XPS company news', 'Documented SPF milestones: XPS plant opening in Dammam, production line, delivery and EPD declarations.'],
    ar: ['أخبار شركة ستايروماكس XPS', 'إنجازات SPF الموثقة: افتتاح مصنع XPS في الدمام وخط الإنتاج والتسليم وإقرارات EPD.'],
    hi: ['STAYROMAX XPS कंपनी समाचार', 'प्रलेखित SPF मील के पत्थर: दम्माम में XPS संयंत्र उद्घाटन, उत्पादन लाइन, डिलीवरी और EPD घोषणाएँ।'],
    ur: ['STAYROMAX XPS کمپنی خبریں', 'دستاویزی SPF سنگ میل: دمام میں XPS پلانٹ افتتاح، پیداواری لائن، ترسیل اور EPD اعلانات۔'],
  },
  export: {
    en: ['Export and delivery of XPS insulation', 'SPF XPS export network of 105 countries, GCC road delivery, order steps, export documents and distances from Dammam.'],
    ar: ['تصدير وتسليم عزل XPS', 'شبكة تصدير SPF XPS إلى 105 دول، والتسليم البري في الخليج، وخطوات الطلب، ووثائق التصدير، والمسافات من الدمام.'],
    hi: ['XPS इन्सुलेशन का निर्यात और डिलीवरी', 'SPF XPS का 105 देशों का निर्यात नेटवर्क, GCC सड़क डिलीवरी, ऑर्डर चरण, निर्यात दस्तावेज़ और दम्माम से दूरी।'],
    ur: ['XPS موصلیت کی برآمد اور ترسیل', 'SPF XPS کا 105 ممالک برآمدی نیٹ ورک، GCC سڑک ترسیل، آرڈر مراحل، برآمدی دستاویزات اور دمام سے فاصلے۔'],
  },
};

const attr = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pageUrl = (section, lang) => ORIGIN + '/' + section + '/' + (lang === 'en' ? '' : lang);
const file = (lang) => (lang === 'en' ? 'index.html' : lang + '.html');

function shell(section, lang) {
  const [name, description] = pages[section][lang];
  const title = name + ' — STAYROMAX XPS';
  const alternates = LANGS.concat('x-default').map(code => {
    const href = pageUrl(section, code === 'x-default' ? 'en' : code);
    return '<link rel="alternate" hreflang="' + code + '" href="' + href + '">';
  }).join('');
  return '<!doctype html>\n' +
    '<html lang="' + lang + '" dir="' + (RTL.has(lang) ? 'rtl' : 'ltr') + '">\n' +
    '<head>\n' +
    '<!-- Generated by scripts/build-portal-pages.js. Do not edit by hand. -->\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<meta name="theme-color" content="#f4f7f8">\n' +
    '<meta name="description" content="' + attr(description) + '">\n' +
    '<title>' + attr(title) + '</title>\n' +
    '<link rel="icon" href="' + ICON + '">\n' +
    '<link rel="canonical" href="' + pageUrl(section, lang) + '">\n' +
    alternates + '\n' +
    '<meta property="og:title" content="' + attr(title) + '">\n' +
    '<meta property="og:description" content="' + attr(description) + '">\n' +
    '<meta property="og:type" content="website">\n' +
    '<link rel="stylesheet" href="../site.css">\n' +
    '<link rel="stylesheet" href="../assets/fonts/fonts.css">\n' +
    '<link rel="stylesheet" href="../assets/xps-content.css">\n' +
    '</head>\n' +
    '<body data-portal="' + section + '">\n' +
    '<div id="portal-header"></div>\n' +
    '<main class="portal-main" id="main" tabindex="-1"></main>\n' +
    '<div id="portal-footer"></div>\n' +
    '<script src="../assets/xps-portal-data.js"></script>\n' +
    '<script src="../assets/xps-portal.js"></script>\n' +
    '</body>\n' +
    '</html>\n';
}

let count = 0;
for (const section of Object.keys(pages)) {
  fs.mkdirSync('public/' + section, { recursive: true });
  for (const lang of LANGS) {
    fs.writeFileSync('public/' + section + '/' + file(lang), shell(section, lang));
    count++;
  }
}
console.log(count + ' portal pages generated');
