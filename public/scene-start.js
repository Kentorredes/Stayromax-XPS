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
import('./scene.js').catch(error=>{document.body.dataset.webgl='failed';const loader=document.getElementById('scene-loader');if(loader)loader.hidden=true;const message=document.getElementById('scene-message');if(message)message.textContent=document.documentElement.lang==='ar'?'تعذر عرض المشهد ثلاثي الأبعاد. ما زال بإمكانك استخدام محتوى الصفحة.':'3D view unavailable. You can still use the page content.';console.warn('STAYROMAX scene unavailable:',error.message);});
if(matchMedia('(pointer: fine) and (min-width: 851px) and (prefers-reduced-motion: no-preference)').matches){import('https://unpkg.com/lenis@1.3.23/dist/lenis.mjs').then(({default:Lenis})=>{window.stayromaxLenis=new Lenis({duration:1.15,smoothWheel:true,touchMultiplier:1.5});function smoothFrame(t){window.stayromaxLenis?.raf(t);requestAnimationFrame(smoothFrame)}requestAnimationFrame(smoothFrame);}).catch(()=>{});}
