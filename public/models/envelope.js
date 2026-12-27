// Illustrative proportions, ordered to match the application layer list.
const xps = ['#397fb4', 14];
const slab = ['#a7b1b6', 22];
export const assemblies = {
  roof: [['#ad987c', 13], ['#dce3de', 4], xps, ['#475865', 5], slab],
  wall: [['#b98768', 24], ['#d8e1e6', 14], xps, slab],
  floor: [['#cdb69f', 8], ['#a49c92', 14], xps, ['#475865', 5], slab],
  foundation: [['#bdb3a6', 10], xps, ['#475865', 6], slab],
  specialized: [['#dce3de', 6], ['#397fb4', 26], slab]
};

const styles = `
  .envelope-explanation:not([hidden]) { margin-block: 12px; }
  .envelope-view { margin-block: 0 16px; }
  .envelope-diagram { display: block; width: 100%; height: auto; max-height: 280px;
    background: #edf3f5; border: 1px solid var(--line); border-radius: 8px; }
  .envelope-viewport { position: relative; }
  .envelope-render { display: none; position: absolute; inset: 0;
    width: 100%; height: 100%; pointer-events: none;
    background: #edf3f5; border: 1px solid var(--line); border-radius: 8px; }
  body[data-webgl="ready"] .envelope-render[data-ready] { display: block; }
  body[data-webgl="ready"] .envelope-viewport:has(.envelope-render[data-ready]) .envelope-diagram { visibility: hidden; }
  .envelope-view button { margin-block-start: 8px; min-height: 44px; padding-inline: 12px; }
  .envelope-modes { display: flex; flex-wrap: wrap; gap: 6px; margin-block-start: 8px; }
  .envelope-modes button { border: 1px solid var(--line); border-radius: 5px; background: rgba(255,255,255,.65); font-size: 13px; }
  .envelope-modes button[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: #fff; }
  body:not([data-webgl="ready"]) .envelope-modes { display: none; }
  .assembly-list .envelope-layer-button { min-height: 44px; flex: 1; text-align: start; }
  .assembly-list .envelope-layer-button[aria-pressed="true"] { color: #005b82; font-weight: 700; }
  .assembly-list[data-envelope] li { padding-block: 0; }
  .assembly-list[data-envelope] li:has([aria-pressed="false"]) { background: transparent; color: inherit; }
  .envelope-layer { transition: transform 360ms ease, opacity 180ms ease; }
  .envelope-diagram .envelope-flat { display: none; }
  @media (max-width: 850px) {
    .envelope-diagram { max-height: 225px; }
    .envelope-diagram .envelope-volume { display: none; }
    .envelope-diagram .envelope-flat { display: inline; }
  }
  @media (prefers-reduced-motion: reduce) { .envelope-layer { transition: none; } }
  .envelope-view[data-paused] .envelope-layer { transition: none; }
`;

const svgNamespace = 'http://www.w3.org/2000/svg';
function svg(tag, attributes) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

// Project three visible faces from a cuboid into the fixed diagram viewport.
function layerVolume(color, thickness, wall, cavity) {
  const shape = svg('g', { class: 'envelope-layer' });
  const width = wall ? 132 : 156;
  const front = wall ? 42 : thickness;
  const depth = wall ? thickness : 42;
  const rise = depth * .48;
  const faces = [
    [`0,0 ${width},0 ${width + depth},${-rise} ${depth},${-rise}`, '#ffffff', .22],
    [`0,0 ${width},0 ${width},${front} 0,${front}`, '#ffffff', 0],
    [`${width},0 ${width + depth},${-rise} ${width + depth},${front - rise} ${width},${front}`, '#162c39', .23]
  ];
  for (const [points, shade, opacity] of faces) {
    shape.append(svg('polygon', { points, fill: cavity ? 'none' : color, stroke: cavity ? '#7c929d' : '#567182', 'stroke-width': .6 }));
    if (!cavity && opacity) shape.append(svg('polygon', { points, fill: shade, opacity }));
  }
  return shape;
}

export function installEnvelopeExplorer() {
  const style = document.createElement('style');
  style.textContent = styles;
  document.head.append(style);
  let view, list, explodeButton, groups, layerButtons, modeButtons = [];
  let application, selected = -1, exploded = true, paused = false, mode = 'layers';

  function update() {
    if (view.closest('#assemblies,.explorer-body')) {
      explodeButton.textContent = mode === 'building'
        ? (exploded ? (window.xpsText('Lower roof','أعد السقف')) : (window.xpsText('Lift roof','ارفع السقف')))
        : exploded
        ? (window.xpsText('Assemble layers','اجمع الطبقات'))
        : (window.xpsText('Separate layers','افصل الطبقات'));
    }
    const tools=view.querySelector('.building-tools');
    if(tools){
      const surface=view.querySelector('.envelope-render');
      const building=mode==='building';
      tools.hidden=!building;
      surface.dataset.view=mode;
      surface.tabIndex=building?0:-1;
      if(building)surface.removeAttribute('aria-hidden');
      else surface.setAttribute('aria-hidden','true');
      const tag=view.querySelector('.layer-tag');
      tag.hidden=selected<0 || mode!=='layers';
      tag.textContent=tag.hidden?'':(selected+1)+' · '+layerButtons[selected].textContent;
    }
    const explanation = view.querySelector('.envelope-explanation');
    let caption = '';
    if (mode === 'heat') {
      caption = window.xpsText('The curved arrows illustrate how XPS slows heat transfer through the assembly.','توضّح الأسهم المنحنية كيف تحدّ ألواح العزل من انتقال الحرارة عبر الطبقات.');
    } else if (mode === 'water' && application === 'foundation') {
      caption = window.xpsText('Water drains along the outer layer. The membrane waterproofs the foundation wall.','تُصرّف المياه على طول الطبقة الخارجية، ويوفّر الغشاء العزل المائي لجدار الأساس.');
    }
    explanation.textContent = caption;
    explanation.hidden = !caption;
    view.toggleAttribute('data-paused', paused);
    
    for (const [index, { volume, strip, x, y, flatY, lift, flatLift }] of groups.entries()) {
      const opacity = selected < 0 || selected === index ? 1 : .27;
      volume.style.transform = `translate(${x}px, ${y - (exploded ? lift : 0)}px)`;
      strip.style.transform = `translate(0px, ${flatY - (exploded ? flatLift : 0)}px)`;
      volume.style.opacity = strip.style.opacity = opacity;
      layerButtons[index].setAttribute('aria-pressed', String(selected === index));
    }
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.envelopeMode === mode)));
    document.dispatchEvent(new CustomEvent('stayromax:envelope-view', {
      detail: { surface: view.querySelector('.envelope-render'), application, exploded, selected, mode }
    }));
  }

  const initialMode = new URLSearchParams(location.search).get('view');
  if(document.body.dataset.route==='applications' && ['layers','building','heat','water','load'].includes(initialMode)) mode=initialMode;
  function mount(next) {
    const target = document.querySelector('#application-copy .assembly-list');
    if (target === list || (next && next !== target?.dataset.assembly)) return;
    view?.remove();
    view = null;
    list = target;
    const key = list?.dataset.assembly;
    if (!Object.hasOwn(assemblies, key)) {
      document.dispatchEvent(new CustomEvent('stayromax:envelope-view', { detail: null }));
      return;
    }
    if (application !== key) selected = -1;
    application = key;
    const vertical = key === 'wall' || key === 'foundation';
    const layers = assemblies[key];
    view = document.createElement('div');
    view.className = 'envelope-view';
    const diagram = svg('svg', { class: 'envelope-diagram', viewBox: '0 0 320 220', 'aria-hidden': 'true' });
    const diagramVolume = svg('g', { class: 'envelope-volume' });
    const diagramFlat = svg('g', { class: 'envelope-flat' });
    diagram.append(diagramVolume, diagramFlat);
    explodeButton = document.createElement('button');
    explodeButton.type = 'button';
    explodeButton.className = 'btn btn-light';
    explodeButton.textContent = window.xpsText('Exploded view','عرض الطبقات مفككة');
    explodeButton.addEventListener('click', () => {
      exploded = !exploded;
      update();
    });
    const viewport = document.createElement('div');
    viewport.className = 'envelope-viewport';
    const surface = document.createElement('canvas');
    surface.className = 'envelope-render';
    surface.setAttribute('aria-hidden', 'true');
    viewport.append(diagram, surface);
    view.append(viewport, explodeButton);
    const modes = document.createElement('div');
    modes.className = 'envelope-modes';
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', window.xpsText('Performance view','عرض الأداء'));
    modeButtons = [['layers', 'Layers', 'الطبقات'], ['building', 'Building', 'المبنى'], ['heat', 'Heat', 'الحرارة'], ['water', 'Water', 'الماء'], ['load', 'Load', 'الأحمال']].map(([value, en, arabic]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.envelopeMode = value;
      button.textContent = window.xpsText(en,arabic);
      button.setAttribute('aria-pressed', String(mode === value));
      button.addEventListener('click', () => {
        selected = -1;
        mode = value;
        if(document.body.dataset.route==='applications'){
          const url=new URL(location.href);
          url.searchParams.set('view',mode);
          history.replaceState(null,'',url);
        }
        update();
      });
      return button;
    });
    modes.append(...modeButtons);
    const explanation = document.createElement('p');
    explanation.className = 'note envelope-explanation';
    explanation.setAttribute('role', 'status');
    view.append(modes, explanation);
    if(list.closest('.explorer-body')){
      const tools=document.createElement('div');
      tools.className='building-tools';
      const hint=window.xpsText('Drag to rotate','اسحب للتدوير');
      const reset=document.createElement('button');
      reset.type='button';
      reset.dataset.homeAngle='';
      reset.textContent=window.xpsText('Reset view','إعادة العرض');
      const hintLabel=document.createElement('span');
      hintLabel.textContent=hint+' · '+window.xpsText('Select a building element','اختر جزءًا من المبنى');
      tools.append(hintLabel,reset);
      view.append(tools);
      const tag=document.createElement('span');
      tag.className='layer-tag';
      tag.hidden=true;
      tag.setAttribute('role','status');
      viewport.append(tag);
      surface.setAttribute('aria-label',window.xpsText('Drag or use arrow keys to rotate. Home resets the view.','اسحب أو استخدم الأسهم للتدوير. اضغط Home لإعادة العرض.'));
    }

    const total = layers.reduce((sum, [, thickness]) => sum + thickness, 0);
    let offset = 0;
    groups = layers.map(([color, thickness], index) => {
      const cavity = key === 'wall' && index === 1;
      const volume = layerVolume(color, thickness, vertical, cavity);
      const strip = svg('rect', {
        class: 'envelope-layer', x: 57, width: 206, height: thickness,
        fill: cavity ? 'none' : color, stroke: cavity ? '#7c929d' : '#567182',
        'stroke-dasharray': cavity ? '4 3' : 'none'
      });
      // Draw the back of the stack first, so the nearer faces cover its edges.
      diagramVolume.prepend(volume);
      diagramFlat.append(strip);
      const x = vertical ? 160 - (132 + total) / 2 + offset : 61;
      const y = vertical ? 98 - offset * .48 : 119 - total / 2 + offset;
      const flatY = 110 - total / 2 + offset;
      const rank = (layers.length - 1) / 2 - index;
      const lift = rank * (vertical ? 54 : 17);
      const flatLift = rank * 17;
      offset += thickness;
      return { volume, strip, x, y, flatY, lift, flatLift };
    });
    list.dataset.envelope = '';
    layerButtons = Array.from(list.children, (item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      const color = layers[index][0];
      item.style.setProperty('--sample', color);
      item.style.setProperty('--number', ['#397fb4', '#475865'].includes(color) ? '#fff' : '#132632');
      button.className = 'envelope-layer-button';
      button.textContent = item.textContent;
      button.addEventListener('click', () => {
        selected = selected === index ? -1 : index;
        mode = 'layers';
        if(view.closest('.explorer-body')){
          const url=new URL(location.href);
          url.searchParams.set('view',mode);
          history.replaceState(null,'',url);
        }
        if (selected >= 0) exploded = true;
        update();
      });
      item.replaceChildren(button);
      return button;
    });
    const explorer = list.closest('.explorer-body');
    if (explorer) explorer.prepend(view);
    else list.before(view);
    update();
  }

  document.addEventListener('stayromax:application', event => mount(event.detail));
  document.addEventListener('stayromax:route', () => mount());
  document.addEventListener('stayromax:scene-ready', () => { if (view) update(); });
  document.addEventListener('stayromax:pause', event => {
    paused = Boolean(event.detail);
    if (view) update();
  });
  document.addEventListener('click', event => {
    const fromApplication = event.composedPath().some(node => node.id === 'application-copy');
    if (!fromApplication || !event.target.closest('[data-application]')) return;
    // The shared handler replaces the tab buttons, including the active one.
    mount();
    document.querySelector('#application-copy [data-application][aria-pressed="true"]')?.focus({ preventScroll: true });
  });
  mount();
}
