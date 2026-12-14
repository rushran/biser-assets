(function () {
  if (window.ovReviewsV5) return;
  window.ovReviewsV5 = true;
  const states = new WeakMap();
  function setup(box) {
    const track = box.querySelector('#ov-track');
    if (!track || box.closest('x-dc')) return;
    if (states.has(track)) return states.get(track);
    const cards = Array.from(track.querySelectorAll('figure'));
    const counter = box.querySelector('.ov-nav span');
    if (!counter || cards.length < 2) return;
    let active = 0, touch;
    function show(delta) {
      active = (active + delta + cards.length) % cards.length;
      cards.forEach((card, i) => {
        if (i === active) card.style.removeProperty('display');
        else card.style.setProperty('display','none','important');
      });
      counter.textContent = String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
      if (delta && cards[active].animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        cards[active].animate([{opacity:0.35,transform:'translateX('+delta*22+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:260,easing:'ease-out'});
    }
    states.set(track,show);
    track.style.cssText='display:block;overflow:hidden;height:auto;touch-action:pan-y pinch-zoom;scroll-snap-type:none';
    track.addEventListener('touchstart', e => { touch=e.touches.length===1?e.touches[0]:null; },{passive:true});
    track.addEventListener('touchcancel', () => {touch=null;});
    track.addEventListener('touchend', e => {
      if (!touch) return;
      const end=e.changedTouches[0], dx=end.clientX-touch.clientX, dy=end.clientY-touch.clientY;
      touch=null;
      if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.4) show(dx<0?1:-1);
    },{passive:true});
    show(0);
    return show;
  }
  document.addEventListener('click', e => {
    const b=e.target.closest('#reviews .ov-slider button');
    if (!b) return;
    const box=b.closest('.ov-slider'), show=setup(box);
    if (!show) return;
    if (b.closest('.ov-nav')) {
      e.preventDefault();
      show(b===box.querySelector('.ov-nav button')?-1:1);
    } else if (b.closest('figure')) {
      const open=box.toggleAttribute('data-expanded');
      b.setAttribute('aria-expanded',String(open));
      b.textContent=open?'Свернуть':'Читать полностью';
      if (!open && box.getBoundingClientRect().top<0) box.scrollIntoView({block:'start'});
    }
  },true);
  document.addEventListener('keydown', e => {
    const box=e.target.closest('#reviews .ov-slider');
    if (!box || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    setup(box)(e.key==='ArrowRight'?1:-1);
  },true);
  function init(){ document.querySelectorAll('#reviews .ov-slider').forEach(setup); }
  new MutationObserver(init).observe(document.documentElement,{childList:true,subtree:true});
  init();
})();
