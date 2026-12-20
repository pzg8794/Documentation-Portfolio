'use strict';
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
