'use strict';
const viewer = document.querySelector('#viewer');
const pan = viewer.querySelector('.pan');
const image = pan.querySelector('img');
const fit = viewer.querySelector('#fit');
const plus = viewer.querySelector('[data-step="1"]');
const minus = viewer.querySelector('[data-step="-1"]');
let width, fitWidth, maxWidth, drag;
function scale(to, reset=false) {
  const x = (pan.scrollLeft + pan.clientWidth / 2) / image.clientWidth;
  const y = (pan.scrollTop + pan.clientHeight / 2) / image.clientHeight;
  width = Math.max(fitWidth, Math.min(maxWidth, to));
  image.style.width = width + 'px';
  minus.disabled = width <= fitWidth;
  plus.disabled = width >= maxWidth;
  if (reset) pan.scrollTo(0,0);
  else pan.scrollTo(x * width - pan.clientWidth / 2, y * image.clientHeight - pan.clientHeight / 2);
}
function measure() {
  const ratio = image.naturalWidth / image.naturalHeight;
  fitWidth = Math.floor(Math.min(pan.clientWidth, pan.clientHeight * ratio));
  maxWidth = Math.max(3200, 3 * pan.clientWidth);
  scale(fitWidth,true);
}
document.querySelectorAll('.enlarge').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    const source = link.querySelector('img');
    viewer.querySelector('strong').textContent = image.alt = source.alt;
    viewer.querySelector('a').href = source.src;
    image.onload = measure;
    image.src = source.src;
    viewer.showModal();
    if (image.complete && image.naturalWidth) measure();
  });
});
plus.onclick = () => scale(width * 1.6);
minus.onclick = () => scale(width / 1.6);
fit.onclick = measure;
viewer.querySelector('#close').onclick = () => viewer.close();
window.addEventListener('resize', () => { if (viewer.open && image.naturalWidth) measure(); });
pan.onpointerdown = event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  pan.setPointerCapture(event.pointerId);
  drag = [event.clientX + pan.scrollLeft,event.clientY + pan.scrollTop];
};
pan.onpointermove = event => {
  if (drag) pan.scrollTo(drag[0]-event.clientX,drag[1]-event.clientY);
};
pan.onlostpointercapture = () => { drag = null; };
document.querySelector('.print').onclick = () => window.print();
let collapsed = [];
window.addEventListener('beforeprint', () => {
  collapsed = [...document.querySelectorAll('details:not([open])')];
  collapsed.forEach(d => d.open = true);
});
window.addEventListener('afterprint', () => collapsed.forEach(d => d.open = false));
const nav = [...document.querySelectorAll('.contents a')];
const marks = nav.map(a => document.querySelector(a.hash));
function track() {
  const current = marks.findLastIndex(section => section.getBoundingClientRect().top < innerHeight * .36);
  nav.forEach((a,i) => i === current ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll', track, {passive:true});
track();
