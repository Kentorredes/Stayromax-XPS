// Add product detail views to the existing Products shell and locale switcher.
(() => {
  "use strict";
  const family = document.body.dataset.family;
  const lang = () => window.document?.documentElement?.lang;
  const local = (en, ar, ur, hi) => ({ en, ar, ur, hi })[lang()];
  const path = (slug, locale = lang()) =>
    "/" +
    (locale === "en" || locale === "x-default" ? "" : locale + "-") +
    slug;
  const geo = () =>
    local(
      "XPS Geofoam",
      "جيوفوم اكس بي اس",
      "ایکس پی ایس جیوفوم",
      "एक्सपीएस जियोफोम",
    );
  const insert = () =>
    local(
      "XPS block inserts",
      "حشوات البلوك من اكس بي اس",
      "ایکس پی ایس بلاک انسرٹس",
      "एक्सपीएस ब्लॉक इंसर्ट",
    );
  const board = () =>
    local("Insulation boards", "ألواح العزل", "موصلیت کے بورڈ", "इन्सुलेशन बोर्ड");
  const review = () =>
    local(
      "Request a project review",
      "اطلب مراجعة المشروع",
      "منصوبے کا جائزہ طلب کریں",
      "परियोजना की समीक्षा का अनुरोध करें",
    );
  const fillTitle = () =>
    local(
      "Estimate fill volume",
      "تقدير حجم الردم",
      "بھرائی کا حجم معلوم کریں",
      "भराव की मात्रा निकालें",
    );
  const geoIntro = () =>
    local(
      "Plan lightweight fill for your project. Enter the dimensions of the space to estimate its volume.",
      "خطّط للردم خفيف الوزن في مشروعك. أدخل أبعاد الفراغ لتقدير حجمه.",
      "ہلکی بھرائی کی منصوبہ بندی کے لیے جگہ کی پیمائش درج کریں۔",
      "हल्के भराव की योजना के लिए जगह के माप दर्ज करें।",
    );
  const insertIntro = () =>
    local(
      "Explore a Type 13 insert in 3D and see what SPF needs to review the fit of your block cavity.",
      "استكشف حشوة النوع 13 ثلاثية الأبعاد وتعرّف على متطلبات مراجعة أبعاد التجويف.",
      "ٹائپ 13 انسرٹ کا سہ جہتی منظر اور بلاک کی جانچ کے تقاضے دیکھیں۔",
      "टाइप 13 इंसर्ट को 3D में देखें और जानें कि फिट की जाँच के लिए क्या चाहिए।",
    );
  const names = () => [
    local("Length", "الطول", "لمبائی", "लंबाई"),
    local("Width", "العرض", "چوڑائی", "चौड़ाई"),
    local("Depth", "العمق", "گہرائی", "गहराई"),
    local("Allowance", "الهدر", "اضافی مقدار", "अतिरिक्त मात्रा"),
  ];
  const standardBlock = window.spfProducts.geofoam.blockMm;
  const geoKey = "stayromax:geofoam-estimate";
  let fillValues = {};
  try {
    fillValues = JSON.parse(localStorage.getItem(geoKey)) || {};
  } catch { /* storage is optional */ }
  function saveFill() {
    try {
      localStorage.setItem(geoKey, JSON.stringify(fillValues));
    } catch { /* storage is optional */ }
  }
  const geoGrades = window.spfProducts.geofoam.grades;
  const gradeName = (g) =>
    g.proposed ? g.id + " (" + local("Proposed", "مقترح", "مجوزہ", "प्रस्तावित") + ")" : g.id;
  function fields(block) {
    return names()
      .slice(0, block ? 3 : 4)
      .map((label, i) => {
        const key = (block ? "unit" : "fill") + i;
        const unit = block ? "mm" : i === 3 ? "%" : "m";
        return (
          "<label>" +
          label +
          " <bdi>" +
          (i === 3 ? "" : ["L", "W", "D"][i] + " ") +
          "(" +
          unit +
          ')</bdi><input name="' +
          key +
          '" type="number" inputmode="decimal" min="' +
          (block ? 1 : i === 3 ? 0 : 0.001) +
          '" max="' +
          (block ? 100000 : i === 3 ? 100 : 10000) +
          '" step="' +
          (block ? 1 : i === 3 ? 0.01 : 0.001) +
          '" ' +
          (block ? "disabled" : "required") +
          ' value="' +
          (i === 3 ? "0" : "") +
          '"></label>'
        );
      })
      .join("");
  }
  function gradeTable() {
    const heads = [
      local("Grade", "الفئة", "گریڈ", "ग्रेड"),
      local("Density", "الكثافة", "کثافت", "घनत्व"),
      local("Compressive at 1% strain", "الانضغاط عند انفعال 1%", "1% دباؤ پر مزاحمت", "1% विकृति पर संपीड़न"),
      local("Flexural strength", "مقاومة الانحناء", "موڑنے کی مزاحمت", "बंकन सामर्थ्य"),
      local("Reference board", "اللوح المرجعي", "حوالہ بورڈ", "संदर्भ बोर्ड"),
      local("Status", "الحالة", "حالت", "स्थिति"),
    ];
    const row = (g) =>
      `<tr><th scope="row"><bdi dir="ltr">${g.id}</bdi></th><td><bdi dir="ltr">${g.density} kg/m³</bdi></td><td><bdi dir="ltr">${g.compressive} kPa</bdi></td><td><bdi dir="ltr">${g.flexural} kPa</bdi></td><td><bdi dir="ltr">${g.ref}</bdi></td><td>${
        g.proposed
          ? `<span class="status-badge proposed">${local("Proposed — not offered for order", "مقترح — غير متاح للطلب", "مجوزہ — آرڈر کے لیے دستیاب نہیں", "प्रस्तावित — ऑर्डर के लिए उपलब्ध नहीं")}</span>`
          : local("Confirm availability with SPF", "تأكد من التوفر مع المصنع", "دستیابی SPF سے تصدیق کریں", "उपलब्धता SPF से पुष्ट करें")
      }</td></tr>`;
    const standard = geoGrades.filter((g) => !g.proposed);
    const proposed = geoGrades.filter((g) => g.proposed);
    return `<div class="table-scroll" role="region" aria-label="${local("Geofoam grades", "فئات الجيوفوم", "جیوفوم گریڈ", "जियोफोम ग्रेड")}" tabindex="0"><table class="spec-table geo-table">
      <thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody id="geo-grade-body">${standard.map(row).join("")}</tbody></table></div>
      ${proposed.length ? `<template id="geo-proposed-row">${proposed.map(row).join("")}</template>` : ""}
      <p class="note">${local("Values as published in the official STAYROMAX Geofoam grade table. Compressive values are measured at 1% strain and are not an allowable long-term design load. ASTM test methods: D1622 (density), D1621 (compression), C203 (flexure). Confirm the approved datasheet and test reports before specification. Proposed grades are shown for information only and are not offered for order.", "القيم كما وردت في جدول فئات جيوفوم ستايروماكس الرسمي. تُقاس قيم الانضغاط عند انفعال 1% وليست حمل تصميم مسموحًا به على المدى الطويل. طرق الاختبار: D1622 للكثافة وD1621 للانضغاط وC203 للانحناء وفق ASTM. أكّد ورقة البيانات المعتمدة وتقارير الاختبار قبل الاعتماد. الفئات المقترحة معروضة للاطلاع فقط وغير متاحة للطلب.", "اقدار سرکاری STAYROMAX جیوفوم گریڈ ٹیبل کے مطابق ہیں۔ دباؤ کی قدریں 1% تبدیلی پر ناپی جاتی ہیں اور طویل مدتی قابل اجازت بوجھ نہیں۔ آزمائشی طریقے: ASTM D1622 (کثافت)، D1621 (دباؤ)، C203 (موڑنے کی مزاحمت)۔ وضاحت سے پہلے منظور شدہ ڈیٹا شیٹ اور ٹیسٹ رپورٹس کی تصدیق کریں۔ مجوزہ گریڈ صرف معلومات کے لیے ہیں، آرڈر کے لیے دستیاب نہیں۔", "मान सरकारी STAYROMAX जियोफोम ग्रेड तालिका के अनुसार हैं। संपीड़न मान 1% विकृति पर मापे जाते हैं और अनुमत दीर्घकालिक भार नहीं हैं। परीक्षण विधियाँ: ASTM D1622 (घनत्व), D1621 (संपीड़न), C203 (बंकन)। विनिर्देश से पहले स्वीकृत डेटाशीट और परीक्षण रिपोर्ट की पुष्टि करें। प्रस्तावित ग्रेड केवल जानकारी के लिए हैं, ऑर्डर के लिए उपलब्ध नहीं।")}</p>`;
  }
  function geoView(tools) {
    const dimensionLabel = local(
      "Block dimensions",
      "أبعاد القطعة",
      "بلاک کے ابعاد",
      "ब्लॉक के माप",
    );
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.measure = "";
    toggle.setAttribute("aria-pressed", "false");
    toggle.textContent = dimensionLabel;
    tools.prepend(toggle);
    const instructions = local(
      "Drag or use arrow keys to rotate. Home resets the view.",
      "اسحب أو استخدم الأسهم للتدوير. اضغط Home لإعادة العرض.",
      "گھمانے کے لیے کھینچیں یا تیر والے بٹن استعمال کریں۔ Home سے منظر بحال کریں۔",
      "घुमाने के लिए खींचें या तीर कुंजियाँ दबाएँ। Home से दृश्य रीसेट करें।",
    );
    const label = geo() + " · " + standardBlock.join(" × ") + " mm";
    return `<article class="fill-layout">
      <div class="range-preview">
      <xps-sample kind="geofoam">
        <div class="sample-fallback"><svg viewBox="0 0 420 210" role="img" aria-label="${label}">
          <path fill="#93bbcb" d="M27 78l299 53v53L27 131z"/><path fill="#77aabc" d="M326 131l67-43v53l-67 43z"/>
          <path fill="#c7e1e9" d="M27 78l67-43 299 53-67 43z"/>
        </svg></div>
        <canvas tabindex="0" hidden aria-label="${label} · ${instructions}"></canvas>
        <svg class="sample-guides" hidden aria-hidden="true" direction="ltr" data-unit="mm"></svg>
        ${tools.outerHTML}
      </xps-sample>
      </div><div class="range-copy"><h2>${geo()}</h2><p>${geoIntro()}</p>
      <form id="fill-form"><h3>${fillTitle()}</h3><div class="fill-fields">${fields(false)}</div>
      <div class="block-standard">${local("Standard block size", "مقاس القطعة القياسي", "بلاک کا معیاری سائز", "मानक ब्लॉक का आकार")} <strong><bdi dir="ltr">${standardBlock.join(" × ")} mm</bdi></strong></div>
      <label class="unit-toggle"><input type="checkbox" name="units"> ${local("Use a different confirmed size", "استخدم مقاسًا آخر مؤكّدًا", "دوسرا تصدیق شدہ سائز استعمال کریں", "अन्य पुष्ट आकार इस्तेमाल करें")}</label>
      <div class="fill-fields unit-fields" hidden>${fields(true)}</div>
      <label class="geo-grade-select">${local("Grade for review", "الفئة للمراجعة", "جائزے کے لیے گریڈ", "समीक्षा के लिए ग्रेड")}
        <select name="grade"><option value="">${local("To be advised", "حسب التوصية", "مشورے کے مطابق", "सलाह के अनुसार")}</option>${geoGrades.filter((g) => !g.proposed).map((g) => `<option value="${g.id}">${gradeName(g)}</option>`).join("")}</select>
        <small class="geo-grade-note">${local("Proposed grades are not offered for order. SPF confirms the grade for your project.", "الفئات المقترحة غير متاحة للطلب. يؤكد المصنع الفئة المناسبة لمشروعك.", "مجوزہ گریڈ آرڈر کے لیے دستیاب نہیں۔ SPF آپ کے منصوبے کے لیے گریڈ کی تصدیق کرتا ہے۔", "प्रस्तावित ग्रेड ऑर्डर के लिए उपलब्ध नहीं हैं। SPF आपकी परियोजना के लिए ग्रेड की पुष्टि करता है।")}</small>
      </label>
      <button class="btn btn-primary" type="submit">${local("Calculate", "احسب", "حساب کریں", "गणना करें")}</button>
      <output aria-live="polite" id="fill-result"></output>
      <p class="note">${local("Estimates depend on cutting and layout. Quantities and suitability require review.", "تتأثر التقديرات بالقص والتوزيع. تخضع الكمية والملاءمة للمراجعة.", "کٹائی اور ترتیب سے مقدار بدل سکتی ہے۔ موزونیت کی تصدیق ضروری ہے۔", "कटाई और बिछाने से मात्रा बदल सकती है। उपयुक्तता की समीक्षा ज़रूरी है।")}</p>
      <div class="geo-actions"><a class="btn btn-primary" id="fill-quote" href="${path("quote")}?product=geofoam">${local("Review in quote", "راجع في طلب السعر", "کوٹیشن میں جائزہ لیں", "कोटेशन में समीक्षा करें")}</a><button type="button" class="btn btn-light" id="fill-print">${local("Print estimate", "اطبع التقدير", "تخمینہ پرنٹ کریں", "अनुमान प्रिंट करें")}</button><a class="text-link" href="#geo-grades">${local("Grade table & test conditions", "جدول الفئات وظروف الاختبار", "گریڈ ٹیبل اور آزمائشی حالات", "ग्रेड तालिका और परीक्षण शर्तें")}</a></div>
      <p class="geo-estimate-print">${local("Printed estimate includes dimensions, block size, cutting allowance, rounded quantity and grade for review.", "يتضمن التقدير المطبوع الأبعاد ومقاس القطعة وهدر القص والعدد المقرّب والفئة للمراجعة.", "پرنٹ شدہ تخمینہ میں ابعاد، بلاک سائز، کٹائی کا اضافہ، گول تعداد اور جائزے کا گریڈ شامل ہے۔", "मुद्रित अनुमान में माप, ब्लॉक आकार, कटाई भत्ता, पूर्णांकित संख्या और समीक्षा ग्रेड शामिल हैं।")}</p>
      <details class="fill-review"><summary>${review()}</summary>
      <label>${local("Project details (optional)", "تفاصيل المشروع (اختياري)", "منصوبے کی تفصیل (اختیاری)", "परियोजना का विवरण (वैकल्पिक)")}<textarea maxlength="350" name="notes" rows="3"></textarea></label>
      <pre id="fill-preview" dir="auto"></pre>
      <p class="note">${local("Check the draft and send it in your chosen app. Nothing is sent automatically.", "راجع المسودة وأرسلها من التطبيق الذي تختاره. لا يُرسل شيء تلقائيًا.", "مسودہ چیک کر کے اپنی ایپ سے بھیجیں۔ کچھ خودکار نہیں بھیجا جاتا۔", "मसौदा जाँचें और अपने ऐप से भेजें। कुछ भी स्वतः नहीं भेजा जाता।")}</p>
      <div class="actions"><a class="text-link" id="fill-request" href="mailto:info@spf-xps.com?subject=XPS%20Geofoam">${window.xpsText("Email", "البريد الإلكتروني")} ↗</a>
      <a class="text-link" id="fill-chat" href="https://wa.me/966508886726" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div></details></form>
      <section class="geo-grade-panel" id="geo-grades" aria-labelledby="geo-grades-title"><h3 id="geo-grades-title">${local("Geofoam grades & test conditions", "فئات الجيوفوم وظروف الاختبار", "جیوفوم گریڈ اور آزمائشی حالات", "जियोफोम ग्रेड और परीक्षण शर्तें")}</h3>${gradeTable()}${geoGrades.some((g) => g.proposed) ? `<button type="button" class="text-link" data-reveal-proposed>${local("Show proposed grade status", "اعرض حالة الفئة المقترحة", "مجوزہ گریڈ کی حالت دکھائیں", "प्रस्तावित ग्रेड की स्थिति दिखाएँ")}</button>` : ""}</section>
      <p class="note">${local("Ask SPF to confirm grade availability. Have a project engineer review loads, water exposure and protection requirements. Construction assemblies are illustrative and subject to project-specific engineering review.", "تحقّق من الفئات المتاحة مع المصنع. يراجع مهندس المشروع الأحمال والتعرّض للمياه ومتطلبات الحماية. تركيبات البناء توضيحية وتخضع لمراجعة هندسية خاصة بالمشروع.", "گریڈ کی تصدیق کریں۔ بوجھ، پانی اور تحفظ کے لیے انجینئر سے رجوع کریں۔ تعمیراتی تفصیلات توضیحی ہیں اور منصوبے کے انجینئر کے جائزے سے مشروط ہیں۔", "ग्रेड की पुष्टि करें। भार, पानी और सुरक्षा की जाँच इंजीनियर से कराएँ। निर्माण संरचनाएँ उदाहरणात्मक हैं और परियोजना-विशिष्ट इंजीनियरिंग समीक्षा के अधीन हैं।")}</p></div></article>`;
  }
  function geoDraftSummary(form) {
    const values = new FormData(form);
    const dims = (prefix) => [0, 1, 2].map((i) => values.get(prefix + i));
    const unit = values.has("units") ? dims("unit") : standardBlock;
    const grade = geoGrades.find((g) => g.id === values.get("grade"));
    return [
      geo(),
      review(),
      form.dataset.summary,
      [local("Fill dimensions (m)", "أبعاد الردم (م)", "بھرائی کے ابعاد (میٹر)", "भराव माप (मीटर)"), dims("fill").join(" × ")].join(": "),
      [local("Block size (mm)", "مقاس القطعة (مم)", "بلاک سائز (ملی میٹر)", "ब्लॉक आकार (मिमी)"), unit.join(" × ")].join(": "),
      [local("Grade for review", "الفئة للمراجعة", "جائزے کے لیے گریڈ", "समीक्षा के लिए ग्रेड"), grade ? gradeName(grade) : local("To be advised", "حسب التوصية", "مشورے کے مطابق", "सलाह के अनुसार")].join(": "),
      form.elements.notes.value.trim(),
      local("Compressive values are at 1% strain and are not an allowable long-term design load. Confirm quantities, grade availability and suitability with SPF and the project engineer.", "تُقاس قيم الانضغاط عند انفعال 1% وليست حمل تصميم مسموحًا به على المدى الطويل. أكّد الكميات وتوفر الفئة والملاءمة مع المصنع ومهندس المشروع.", "دباؤ کی قدریں 1% تبدیلی پر ہیں اور طویل مدتی قابل اجازت بوجھ نہیں۔ مقدار، گریڈ کی دستیابی اور موزونیت SPF اور منصوبے کے انجینئر سے تصدیق کریں۔", "संपीड़न मान 1% विकृति पर हैं और अनुमत दीर्घकालिक भार नहीं हैं। मात्रा, ग्रेड की उपलब्धता और उपयुक्तता SPF तथा परियोजना इंजीनियर से पुष्ट करें।"),
    ]
      .filter(Boolean)
      .join("\n");
  }
  function prepareFill(form) {
    const summary = geoDraftSummary(form);
    form.querySelector("#fill-preview").textContent = summary;
    const text = encodeURIComponent(summary);
    form.querySelector("#fill-request").href =
      "mailto:info@spf-xps.com?subject=XPS%20Geofoam&body=" + text;
    form.querySelector("#fill-chat").href =
      "https://wa.me/966508886726?text=" + text;
    const values = new FormData(form);
    const query = new URLSearchParams({ product: "geofoam" });
    ["fill0", "fill1", "fill2", "fill3", "grade"].forEach((key) => {
      const val = values.get(key);
      if (val !== null && val !== "") query.set(key === "fill0" ? "length" : key === "fill1" ? "width" : key === "fill2" ? "depth" : key === "fill3" ? "allowance" : "grade", val);
    });
    const quote = form.querySelector("#fill-quote");
    if (quote) quote.href = path("quote") + "?" + query;
  }
  function estimate(form) {
    const values = new FormData(form);
    const dims = (prefix) => [0, 1, 2].map((i) => values.get(prefix + i));
    const unit = values.has("units") ? dims("unit") : standardBlock;
    const result = form.querySelector("output");
    try {
      const {
        volume,
        adjusted,
        count,
        unit: size,
      } = window.spfProducts.fillEstimate(
        ...dims("fill"),
        values.get("fill3"),
        unit,
      );
      const format = (n) =>
        n.toLocaleString("en-US", {
          useGrouping: false,
          maximumFractionDigits: 13,
        });
      const rows = [
        [
          local("Fill volume", "حجم الردم", "بھرائی کا حجم", "भराव आयतन"),
          format(volume) + " m³",
        ],
        [names()[3], values.get("fill3") + "%"],
        [
          local(
            "Including allowance",
            "مع الهدر",
            "اضافی مقدار سمیت",
            "अतिरिक्त सहित",
          ),
          format(adjusted) + " m³",
        ],
      ];
      rows.push(
        [
          local("Per block", "لكل قطعة", "فی بلاک", "प्रति ब्लॉक"),
          size.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 9,
            useGrouping: false,
          }) + " m³",
        ],
        [
          local(
            "Estimated blocks",
            "العدد التقديري",
            "تخمینی بلاک",
            "अनुमानित ब्लॉक",
          ),
          count,
        ],
      );
      result.replaceChildren();
      for (const [label, value] of rows) {
        const line = document.createElement("span"),
          number = document.createElement("bdi");
        line.textContent = label + " ";
        number.dir = "ltr";
        number.textContent = value;
        line.append(number);
        result.append(line);
      }
      form.dataset.summary = [
        dims("fill").join(" × ") + " m",
        unit.join(" × ") + " mm",
        ...rows.map((row) => row.join(" · ")),
      ]
        .filter(Boolean)
        .join("\n");
      prepareFill(form);
    } catch {
      result.textContent = local(
        "Check the measurements.",
        "راجع الأبعاد.",
        "پیمائش دیکھیں۔",
        "माप जाँचें।",
      );
    }
  }
  function metadata() {
    const title = (family === "geofoam" ? geo() : insert()) + " | STAYROMAX";
    const description = family === "geofoam" ? geoIntro() : insertIntro();
    const canonical = document.querySelector("link[rel=canonical]");
    const origin = new URL(canonical.href).origin;
    const url = origin + path(family);
    canonical.href = url;
    document.title = title;
    for (const link of document.querySelectorAll("link[hreflang]"))
      link.href = origin + path(family, link.hreflang);
    for (const key of ["title", "description", "url"]) {
      for (const meta of document.querySelectorAll(
        'meta[name="' +
          key +
          '"],meta[property="og:' +
          key +
          '"],meta[name="twitter:' +
          key +
          '"]',
      ))
        meta.content = { title, description, url }[key];
    }
    const script = document.querySelector('script[type="application/ld+json"]');
    const schema = JSON.parse(script.textContent);
    Object.assign(schema, { url, name: title, description });
    if (schema.breadcrumb?.itemListElement)
      Object.assign(schema.breadcrumb.itemListElement.at(-1), {
        item: url,
        name: title,
      });
    script.textContent = JSON.stringify(schema);
  }
  function familyNav(active) {
    return (
      '<nav class="family-links" aria-label="' +
      window.xpsText("Products", "المنتجات") +
      '">' +
      [
        [
          "products",
          local("Insulation board", "لوح العزل", "موصلی بورڈ", "इन्सुलेशन बोर्ड"),
        ],
        [
          "block-insert",
          local("Block insert", "حشوة البلوك", "بلاک انسرٹ", "ब्लॉक इंसर्ट"),
        ],
        ["geofoam", local("Geofoam", "جيوفوم", "جیوفوم", "जियोफोम")],
      ]
        .map(
          ([slug, label]) =>
            "<a " +
            (slug === active ? 'aria-current="page" ' : "") +
            'href="' +
            path(slug) +
            '">' +
            label +
            "</a>",
        )
        .join("") +
      "</nav>"
    );
  }
  function library() {
    const product = document.getElementById("resource-product");
    const search = document.getElementById("resource-search");
    const type = document.getElementById("resource-type");
    const list = document.getElementById("resource-list");
    const counter = document.getElementById("resource-count");
    const extra = [
      [
        local(
          "Safety data sheet",
          "صحيفة بيانات السلامة",
          "حفاظتی ڈیٹا شیٹ",
          "सुरक्षा डेटा शीट",
        ),
        "SDS MSDS",
      ],
      [
        local(
          "Installation guide",
          "دليل التركيب",
          "تنصیب کی رہنما کتاب",
          "स्थापना गाइड",
        ),
        "installation guide",
      ],
    ];
    const action = local(
      "Request by email",
      "اطلب عبر البريد",
      "ای میل پر درخواست کریں",
      "ईमेल से माँगें",
    );
    const detail = local(
      "Ask for the current revision in your preferred language.",
      "اطلب أحدث إصدار باللغة التي تفضّلها.",
      "اپنی زبان میں تازہ نسخہ طلب کریں۔",
      "अपनी भाषा में नवीनतम संस्करण माँगें।",
    );
    const update = () => {
      const scope =
        product.value === "all"
          ? board() + " / " + insert()
          : product.selectedOptions[0].textContent;
      const terms = search.value.toLowerCase().trim().split(/\s+/);
      list.querySelectorAll(".extra-resource").forEach((el) => el.remove());
      for (const [title, keywords] of extra) {
        if (type.value !== "all" && type.value !== type.options[2].value)
          continue;
        if (
          !terms.every((word) =>
            (scope + " " + title + " " + keywords + " XPS")
              .toLowerCase()
              .includes(word),
          )
        )
          continue;
        const href =
          "mailto:info@spf-xps.com?subject=" +
          encodeURIComponent(title + " · " + scope) +
          "&body=" +
          encodeURIComponent(detail);
        list.insertAdjacentHTML(
          "beforeend",
          '<article class="resource-card request-card extra-resource"><div><span class="resource-meta">' +
            scope +
            "</span><h3>" +
            title +
            "</h3><p>" +
            detail +
            '</p></div><div class="actions"><a class="text-link" href="' +
            href +
            '">' +
            action +
            " ↗</a></div></article>",
        );
      }
      const total =
        list.querySelectorAll("article").length +
        Number(!document.getElementById("company-profile").hidden);
      if (total) list.querySelector(".empty-state")?.remove();
      counter.textContent = window
        .xpsText("{n} of {total} results", "عدد النتائج {n} من {total}")
        .replace("{n}", total)
        .replace("{total}", 9);
    };
    new MutationObserver((changes) => {
      if (
        changes.some(
          (c) =>
            [...c.addedNodes, ...c.removedNodes].some(
              (n) =>
                n.nodeType === 1 && !n.matches(".extra-resource,.empty-state"),
            ) ||
            [...c.addedNodes].some((n) => n.classList?.contains("empty-state")),
        )
      )
        update();
    }).observe(list, { childList: true });
    update();
    list.insertAdjacentHTML(
      "afterend",
      '<div class="family-links"><a href="' +
        path("quality") +
        '#board-epds">' +
        board() +
        ' · EPD</a><a href="' +
        path("geofoam") +
        '">' +
        geo() +
        " · " +
        review() +
        "</a></div>",
    );
  }
  function render() {
    const route = document.body.dataset.route;
    const main = document.querySelector("main");
    if (route === "quote") {
      const form = document.getElementById("request-form");
      const quantity = form.elements.quantity;
      const placeholder = quantity.placeholder;
      const hint = () => {
        quantity.placeholder =
          form.elements.product.value === "block-insert"
            ? local(
                "Number of inserts",
                "عدد الحشوات",
                "انسرٹس کی تعداد",
                "इंसर्ट की संख्या",
              )
            : placeholder;
      };
      hint();
      form.elements.product.addEventListener("change", hint);
      form.addEventListener("reset", () => queueMicrotask(hint));
      form.addEventListener("submit", (e) => {
        if (form.dataset.opening) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (
          form.elements.product.value === "block-insert" &&
          quantity.value.trim()
        ) {
          const count = quantity.value
            .trim()
            .replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15));
          if (
            !/^[1-9]\d*$/.test(count) ||
            !Number.isSafeInteger(Number(count))
          ) {
            e.preventDefault();
            e.stopPropagation();
            quantity.setAttribute("aria-invalid", "true");
            document.getElementById("request-quantity-error").textContent =
              local(
                "Enter a positive whole number of inserts.",
                "أدخل عددًا صحيحًا موجبًا للحشوات.",
                "انسرٹس کی مثبت صحیح تعداد لکھیں۔",
                "इंसर्ट की धनात्मक पूर्ण संख्या दर्ज करें।",
              );
            quantity.focus();
            return;
          }
        }
        form.dataset.opening = "1";
        setTimeout(() => delete form.dataset.opening, 600);
      });
    }
    if (route === "resources") library();
    if (route === "projects") {
      const entries = [...main.querySelectorAll(".register-entry")];
      const title = (row) =>
        row.querySelector("summary strong").firstChild.textContent;
      for (const row of entries) {
        const same = entries.filter((other) => title(row) === title(other));
        if (same.length < 2) continue;
        const ref = local("Record", "سجل", "ریکارڈ", "रिकॉर्ड");
        row
          .querySelector("summary strong")
          .insertAdjacentHTML(
            "beforeend",
            '<small class="ref-order">' +
              ref +
              " <bdi>" +
              (same.indexOf(row) + 1) +
              " / " +
              same.length +
              "</bdi></small>",
          );
      }
    }
    if (route === "home") {
      // Reserve exactly the space used by scene-start before the module downloads.
      const bottom = main.querySelector(".hero-bottom");
      if (bottom && !bottom.parentElement.querySelector(".mobile-board-slot")) {
        bottom.insertAdjacentHTML(
          "beforebegin",
          '<div class="mobile-board-slot" aria-hidden="true"></div>',
        );
      }
      const factory = main.querySelector("#spf-factory .plant-links");
      const projects = main.querySelector(
        '#quality-documents a[href*="projects"]',
      );
      if (factory && projects) factory.append(projects.cloneNode(true));
      main
        .querySelector(".final-chapter .copy")
        ?.insertAdjacentHTML("beforeend", familyNav());
    }
    if (route !== "products") return;
    const wrap = main.querySelector(".route-page > .wrap");
    const heading = wrap.querySelector(".range-heading");
    const active =
      family ||
      (wrap.querySelector('xps-sample[kind="insert"]')
        ? "block-insert"
        : "products");
    if (
      active === "block-insert" &&
      !wrap.querySelector('xps-sample[kind="insert"]')
    ) {
      heading.querySelector('[data-sample="insert"]').click();
    }
    heading.querySelector(".range-switch").outerHTML = familyNav(active);
    if (!family) return;
    if (family === "geofoam") {
      const tools = wrap.querySelector(".sample-tools").cloneNode(true);
      const measure = tools.querySelector("[data-measure]");
      if (measure) measure.remove();
      const viewer = document.createElement("template");
      viewer.innerHTML = geoView(tools);
      while (heading.nextElementSibling) heading.nextElementSibling.remove();
      wrap.append(viewer.content);
      const form = document.getElementById("fill-form");
      const toggle = () => {
        const enabled = form.elements.units.checked;
        form.querySelector(".unit-fields").hidden = !enabled;
        for (const input of form.querySelectorAll(".unit-fields input")) {
          input.disabled = !enabled;
          input.required = enabled;
        }
      };
      for (const input of form.querySelectorAll("input")) {
        if (input.name === "units") input.checked = !!fillValues.units;
        else if (input.name in fillValues) input.value = fillValues[input.name];
      }
      toggle();
      form.elements.notes.value = fillValues.notes || "";
      prepareFill(form);
      form.oninput = (event) => {
        const input = event.target;
        fillValues[input.name] =
          input.type === "checkbox" ? input.checked : input.value;
        saveFill();
        if (input.name !== "notes" && input.name !== "grade") {
          toggle();
          form.querySelector("output").replaceChildren();
          delete form.dataset.summary;
        }
        prepareFill(form);
      };
      form.onchange = (event) => {
        const input = event.target;
        if (input.name === "grade" || input.name === "units") {
          fillValues[input.name] =
            input.type === "checkbox" ? input.checked : input.value;
          saveFill();
          prepareFill(form);
        }
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        estimate(form);
      };
      const print = document.getElementById("fill-print");
      if (print) {
        print.onclick = () => {
          const text = geoDraftSummary(form);
          const title = geo();
          const html =
            '<!doctype html><html lang="' +
            lang() +
            '" dir="' +
            (lang() === "ar" || lang() === "ur" ? "rtl" : "ltr") +
            '"><head><meta charset="utf-8"><title>' +
            title +
            '</title><style>body{font:15px/1.55 system-ui,sans-serif;color:#132a3a;margin:32px;max-width:820px}h1{color:#10336b;font-size:24px}pre{white-space:pre-wrap;font:inherit;border:1px solid #c9d7de;border-radius:8px;padding:16px;background:#f4f9fb}@media print{body{margin:12mm}}</style></head><body><h1>' +
            title +
            " — " +
            local("Fill estimate (draft for review)", "تقدير الردم (مسودة للمراجعة)", "بھرائی کا تخمینہ (جائزے کے لیے مسودہ)", "भराव अनुमान (समीक्षा हेतु मसौदा)") +
            "</h1><pre>" +
            text.replaceAll("<", "&lt;") +
            "</pre></body></html>";
          const win = window.open("", "_blank");
          if (win) {
            win.document.open();
            win.document.write(html);
            win.document.close();
            win.focus();
            setTimeout(() => {
              try {
                win.print();
              } catch {
                /* printing is browser controlled */
              }
            }, 150);
          }
        };
      }
      const reveal = wrap.querySelector("[data-reveal-proposed]");
      if (reveal) {
        reveal.onclick = () => {
          const tpl = wrap.querySelector("#geo-proposed-row");
          const body = wrap.querySelector("#geo-grade-body");
          if (tpl && body) body.append(tpl.content.cloneNode(true));
          reveal.remove();
        };
      }
    } else {
      main.querySelector("#product-grades-title").parentElement.remove();
    }
    metadata();
    const url = new URL(location.href);
    url.pathname = path(family);
    url.searchParams.delete("sample");
    if (location.protocol !== "file:")
      history.replaceState(history.state, "", url);
  }
  const arabicName = (text) => text.replaceAll("إكس بي إس", "اكس بي اس");
  function normalizeCopy(node) {
    if (lang() !== "ar") return;
    if (node.nodeType === 3) {
      if (
        !node.parentElement?.closest(
          'textarea,pre,script:not([type="application/ld+json"]),style,[contenteditable]',
        ) &&
        node.data.includes("إكس بي إس")
      )
        node.data = arabicName(node.data);
      return;
    }
    if (node.nodeType !== 1) return;
    for (const key of [
      "aria-label",
      "placeholder",
      "content",
      "title",
      "alt",
    ]) {
      const value = node.getAttribute(key);
      if (value?.includes("إكس بي إس"))
        node.setAttribute(key, arabicName(value));
    }
    for (const child of node.childNodes) normalizeCopy(child);
  }
  function updatePage() {
    render();
    const json = document.querySelector('script[type="application/ld+json"]');
    const schema = JSON.parse(json.textContent);
    const home = schema.publisher.url + (lang() === "en" ? "" : lang());
    if (document.body.dataset.route !== "home")
      schema.breadcrumb = {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: window.xpsText("Home", "الرئيسية"),
            item: home,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: document.querySelector("main h1").textContent.trim(),
            item: schema.url,
          },
        ],
      };
    if (family === "block-insert" && document.body.dataset.route === "products")
      schema.mainEntity = {
        "@type": "Product",
        name: insert(),
        image: schema.publisher.url + "assets/images/xps-block-insert.webp",
        manufacturer: { "@id": schema.publisher["@id"] },
      };
    json.textContent = JSON.stringify(schema);
    if (lang() === "ar") normalizeCopy(document.documentElement);
  }
  new MutationObserver((changes) => {
    if (lang() !== "ar") return;
    for (const change of changes)
      for (const node of change.addedNodes) normalizeCopy(node);
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("stayromax:route", updatePage);
  if (window.StayromaxApp) updatePage();
})();
