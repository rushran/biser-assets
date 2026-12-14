(function () {
  if (window.ovReviewsInstalled) return;
  window.ovReviewsInstalled = true;
  const attached = new WeakSet();
  function install() {
    document.querySelectorAll('#reviews .ov-slider').forEach(box => {
      if (box.closest('x-dc') || attached.has(box)) return;
      const track = box.querySelector('#ov-track');
      const cards = Array.from(box.querySelectorAll('figure'));
      const counter = box.querySelector('.ov-nav span');
      const more = box.querySelector('figure button');
      if (!track || !counter || !more || cards.length < 2) return;
      attached.add(box);
      const pad = n => String(n).padStart(2,'0');
      function step() { return cards[1].offsetLeft - cards[0].offsetLeft; }
      function index() {
        return Math.max(0, Math.min(cards.length-1, Math.round(track.scrollLeft / (step() || 1))));
      }
      function sync() {
        if (!track.clientWidth) return;
        const i = index();
        const value = pad(i+1) + ' / ' + pad(cards.length);
        if (counter.textContent !== value) counter.textContent = value;
        cards.forEach((card,j) => {card.inert = i !== j;});
        track.style.height = Math.ceil(cards[i].getBoundingClientRect().height) + 'px';
      }
      function move(delta) {
        const i = index(), j = (i + delta + cards.length) % cards.length;
        const smooth = Math.abs(i-j) === 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollTo({left:cards[j].offsetLeft-cards[0].offsetLeft,behavior:smooth?'smooth':'auto'});
        sync();
      }
      box.addEventListener('click', e => {
        const button = e.target.closest('button');
        if (!button) return;
        if (button === more) {
          const open = box.toggleAttribute('data-expanded');
          more.setAttribute('aria-expanded',String(open));
          more.textContent = open ? 'Свернуть' : 'Читать полностью';
          sync();
          if (!open && box.getBoundingClientRect().top < 0) box.scrollIntoView({block:'start'});
        } else if (button.closest('.ov-nav')) move(button.previousElementSibling.tagName === 'SPAN' ? -1 : 1);
      });
      box.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      });
      track.addEventListener('scroll',sync,{passive:true});
      if (window.ResizeObserver) {
        const observer = new ResizeObserver(sync);
        cards.forEach(card => observer.observe(card));
      } else window.addEventListener('resize',sync);
      sync();
    });
  }
  new MutationObserver(install).observe(document.documentElement,{subtree:true,childList:true});
  install();
})();
