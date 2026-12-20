'use strict';

// The examples are read-only. The initial state and all chapter links also work without JS.
for (const example of document.querySelectorAll('fieldset.example')) {
  const options = example.querySelectorAll('input[type=radio]');
  const cases = example.querySelectorAll('.readout > div');
  function update() {
    cases.forEach((item, index) => { item.hidden = !options[index].checked; });
  }
  example.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
  example.classList.add('interactive');
}

const directory = document.querySelector('#samples');
const filters = directory.querySelector('.sample-filters');
const buttons = [...filters.querySelectorAll('button')];
const samples = directory.querySelectorAll('[data-kind]');
function filterSamples(key) {
  if (!buttons.some(button => button.dataset.filter === key)) key = 'featured';
  let count = 0;
  for (const row of samples) {
    const match = key === 'all' || row.dataset.kind === key ||
      (key === 'featured' && row.hasAttribute('data-featured'));
    row.hidden = !match;
    if (match) count++;
  }
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === key)));
  filters.querySelector('[role=status]').textContent = count + ' of ' + samples.length + ' samples';
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    const key = button.dataset.filter;
    filterSamples(key);
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    if (key === 'featured') url.searchParams.delete('type');
    else url.searchParams.set('type', key);
    url.hash = 'samples';
    history.replaceState(null, '', url);
  });
}
filterSamples(new URL(location.href).searchParams.get('type'));
filters.hidden = false;
