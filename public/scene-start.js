import { installEnvelopeExplorer } from './models/envelope.js';

function installMobileBoardSlots() {
  for (const chapter of document.querySelectorAll('.story-chapter:not(.solid-section), .story-chapter[data-scene="manufacturing"]')) {
    if (chapter.querySelector('.mobile-board-slot')) continue;
    const slot = document.createElement('div');
    slot.className = 'mobile-board-slot';
    slot.setAttribute('aria-hidden', 'true');
    const specs = chapter.querySelector('.hero-bottom');
    chapter.insertBefore(slot, specs || null);
  }
}
document.addEventListener('stayromax:route', installMobileBoardSlots);
installMobileBoardSlots();
installEnvelopeExplorer();

document.addEventListener('stayromax:scene-ready',()=>{window.StayromaxScene.setConfig(window.StayromaxApp.getConfig());});
let started = false;
function startScene() {
  if (document.querySelector('xps-sample')) import('./models/sample.js');
  if (started) return;
  if (!['home', 'product', 'applications'].includes(document.body.dataset.route)) {
    document.body.dataset.webgl = 'idle';
    return;
  }
  started = true;
  import('./scene.js').catch(error=>{document.body.dataset.webgl='failed';const loader=document.getElementById('scene-loader');if(loader)loader.hidden=true;const message=document.getElementById('scene-message');if(message)message.textContent=window.xpsText('3D view unavailable. You can still use the page content.','تعذر عرض المشهد ثلاثي الأبعاد. ما زال بإمكانك استخدام محتوى الصفحة.');console.warn('STAYROMAX scene unavailable:',error.message);});
}
document.addEventListener('stayromax:route', startScene);
startScene();
if (document.body.dataset.route === 'home' &&
    matchMedia('(pointer: fine) and (min-width: 851px) and (prefers-reduced-motion: no-preference)').matches) {
  import('https://unpkg.com/lenis@1.3.23/dist/lenis.mjs').then(({default:Lenis}) => {
    const lenis = new Lenis({
      duration: .88, smoothWheel: true, touchMultiplier: 1.5,
      // Let native wheel events through while the animation loop is stopped.
      virtualScroll: () => !lenis.isStopped
    });
    window.stayromaxLenis = lenis;
    let frame = 0;
    function smoothFrame(t) {
      lenis.raf(t);
      frame = requestAnimationFrame(smoothFrame);
    }
    function syncLoop(paused) {
      cancelAnimationFrame(frame);
      if (!paused) frame = requestAnimationFrame(smoothFrame);
    }
    const paused = document.getElementById('motion-control')?.getAttribute('aria-pressed') === 'true';
    if (paused) lenis.stop();
    syncLoop(paused);
    document.addEventListener('stayromax:pause', event => syncLoop(event.detail));
  }).catch(() => { /* Native scrolling remains available offline. */ });
}

// Keep chapter targets tied to the actual scene sections in every locale.
const chapterLabels = {
  en: ['Jump to section','Overview','Performance','Inside the board','Shiplap edges','Applications','Choose your board','Dammam factory','Documents','Get a quote'],
  ar: ['انتقل إلى قسم','نظرة عامة','الأداء','داخل اللوح','الحواف المتراكبة','التطبيقات','اختر اللوح','مصنع الدمام','المستندات','طلب عرض سعر'],
  ur: ['حصہ منتخب کریں','جائزہ','کارکردگی','بورڈ کے اندر','اوورلیپ والے کنارے','استعمال','بورڈ منتخب کریں','دمام فیکٹری','دستاویزات','قیمت کی درخواست'],
  hi: ['अनुभाग चुनें','परिचय','प्रदर्शन','बोर्ड के अंदर','शिपलैप किनारे','उपयोग','बोर्ड चुनें','दम्माम कारखाना','दस्तावेज़','कोटेशन माँगें']
};
let chapterEvents;
function installChapters() {
  chapterEvents?.abort();
  document.querySelectorAll('.chapter-rail,.chapter-picker').forEach(node => node.remove());
  if (document.body.dataset.route !== 'home') return;
  const sections = [...document.querySelectorAll('main .story-chapter[data-scene]')];
  const [title,...labels] = chapterLabels[document.documentElement.lang] || chapterLabels.en;
  if (sections.length !== labels.length) return;
  chapterEvents = new AbortController();
  const {signal} = chapterEvents;
  const rail = document.createElement('nav');
  rail.className = 'chapter-rail';
  rail.setAttribute('aria-label',title);
  const picker = document.createElement('select');
  picker.className = 'chapter-picker';
  picker.setAttribute('aria-label',title);
  picker.add(new Option(title,''));
  function go(i) {
    const section = sections[i];
    const menu = document.querySelector('.mobile-panel.open');
    if (menu) document.querySelector('[data-menu]').click();
    const heading = section.querySelector('h1,h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.querySelector('#motion-control')?.getAttribute('aria-pressed') === 'true';
    const start = section.querySelector('.spf-signature') || heading;
    const gap = document.querySelector('#site-header .header-inner').getBoundingClientRect().bottom + 24;
    const y = i ? Math.max(0,scrollY + section.getBoundingClientRect().top +
      Math.min(0,start.getBoundingClientRect().top - section.getBoundingClientRect().top - gap)) : 0;
    if (window.stayromaxLenis) window.stayromaxLenis.scrollTo(y,{immediate:still,force:true,duration:.75});
    else window.scrollTo({top:y,behavior:still?'instant':'smooth'});
  }
  const buttons = sections.map((section,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const label = document.createElement('span');
    label.textContent = labels[i];
    button.append(label);
    button.addEventListener('click',()=>go(i));
    picker.add(new Option(labels[i],String(i)));
    rail.append(button);
    return button;
  });
  picker.addEventListener('change',()=>{
    if (picker.value !== '') go(Number(picker.value));
    picker.value = '';
  });
  document.querySelector('.mobile-panel')?.prepend(picker);
  document.querySelector('main').before(rail);
  let current = -1;
  function track() {
    if (innerWidth <= 850) return;
    const line = innerHeight * .4;
    let i = 0;
    while (i+1 < sections.length && sections[i+1].getBoundingClientRect().top <= line) i++;
    rail.hidden = sections.at(-1).getBoundingClientRect().bottom < line;
    if (current === i) return;
    buttons[current]?.removeAttribute('aria-current');
    buttons[i].setAttribute('aria-current','location');
    current = i;
  }
  window.addEventListener('scroll',track,{passive:true,signal});
  window.addEventListener('resize',track,{signal});
  track();
}
document.addEventListener('stayromax:route',installChapters);
installChapters();
