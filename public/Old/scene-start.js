function installMobileBoardSlots() {
  for (const chapter of document.querySelectorAll('.story-chapter:not(.solid-section)')) {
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

document.addEventListener('stayromax:scene-ready',()=>{window.StayromaxScene.setConfig(window.StayromaxApp.getConfig());});
import('./scene.js').catch(error=>{document.body.dataset.webgl='failed';document.getElementById('scene-message').textContent=document.documentElement.lang==='ar'?'تعذر عرض المشهد ثلاثي الأبعاد.':'3D product view unavailable.';console.warn('STAYROMAX 3D scene:',error.message);});
if(matchMedia('(pointer: fine) and (min-width: 851px) and (prefers-reduced-motion: no-preference)').matches){import('https://unpkg.com/lenis@1.3.23/dist/lenis.mjs').then(({default:Lenis})=>{window.stayromaxLenis=new Lenis({duration:1.15,smoothWheel:true,touchMultiplier:1.5});function smoothFrame(t){window.stayromaxLenis?.raf(t);requestAnimationFrame(smoothFrame)}requestAnimationFrame(smoothFrame);}).catch(()=>{});}
