function installMobileBoardSlots() {
  for (const chapter of document.querySelectorAll('.story-chapter:not(.solid-section)')) {
    if (document.body.dataset.page === 'home' || chapter.querySelector('.mobile-board-slot')) continue;
    const slot = document.createElement('div');
    slot.className = 'mobile-board-slot';
    slot.setAttribute('aria-hidden', 'true');
    const specs = chapter.querySelector('.hero-bottom');
    chapter.insertBefore(slot, specs || null);
  }
}
document.addEventListener('stayromax:route', installMobileBoardSlots);
installMobileBoardSlots();

document.addEventListener('stayromax:scene-ready',()=>{window.StayromaxScene.setConfig(window.StayromaxApp.getConfig());});
const sceneModule=document.body.dataset.page==='home'?'./home-story-scene.js':'./scene.js';
import(sceneModule).catch(error=>{document.body.dataset.webgl='failed';const fallback=document.querySelector('.fallback-product');if(fallback)fallback.hidden=false;const loader=document.getElementById('scene-loader');if(loader)loader.hidden=true;const message=document.getElementById('scene-message');if(message)message.textContent=document.documentElement.lang==='ar'?'عرض صورة المنتج — العرض ثلاثي الأبعاد غير متاح.':'Product image view — 3D unavailable.';console.warn('STAYROMAX scene fallback:',error.message);});
if(matchMedia('(pointer: fine) and (min-width: 851px) and (prefers-reduced-motion: no-preference)').matches){import('https://unpkg.com/lenis@1.3.23/dist/lenis.mjs').then(({default:Lenis})=>{window.stayromaxLenis=new Lenis({duration:1.15,smoothWheel:true,touchMultiplier:1.5});function smoothFrame(t){window.stayromaxLenis?.raf(t);requestAnimationFrame(smoothFrame)}requestAnimationFrame(smoothFrame);}).catch(()=>{});}
