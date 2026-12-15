'use strict';
const $ = selector => document.querySelector(selector);
const print = $('#print');
print.hidden = false;
print.addEventListener('click', () => window.print());

const gallery = [...document.querySelectorAll('.card')];
const dialog = $('dialog');
let current;
function show(index) {
  current = (index + gallery.length) % gallery.length;
  const card = gallery[current];
  $('#viewer-image').src = card.querySelector('img').src;
  $('#viewer-image').alt = card.dataset.subtitle;
  $('#viewer-title').textContent = card.querySelector('b').textContent;
  $('#viewer-info').textContent = card.dataset.info;
  $('#viewer-link').href = card.href;
  if (!dialog.open) dialog.showModal();
}
if (typeof dialog.showModal === 'function') {
  gallery.forEach((card, i) => card.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i);
  }));
  $('#close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  $('#previous').addEventListener('click', () => show(current - 1));
  $('#next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
}

const search = $('#query');
const summary = $('#summary');
const sections = [...document.querySelectorAll('.results')];
const archive = $('#domestic-conferences');
let previousOpen;
const records = [...document.querySelectorAll('.record')].map(el => ({
  el, text: [el.closest('details')?.querySelector('summary').textContent ||
    el.closest('section').querySelector('h2').textContent,
    ...Array.from(el.querySelectorAll('b,time,h3,.tag,.accepted,.meta,.authors,.contribution,.period,a'), node => node.textContent),
    ...Array.from(el.querySelectorAll('a'), a => a.href)].join(' ').toLowerCase()
}));
function filter() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const {el,text} of records) {
    el.hidden = !words.every(word => text.includes(word));
    if (!el.hidden) count++;
  }
  sections.forEach(section => { section.hidden = !section.querySelector('li:not([hidden])'); });
  if (archive) {
    const matches = archive.querySelectorAll('li:not([hidden])').length;
    archive.hidden = !matches;
    archive.querySelector('summary span').textContent = '(' + matches + ')';
    if (words.length) {
      previousOpen ??= archive.open;
      archive.open = !!matches;
    } else if (previousOpen !== undefined) {
      archive.open = previousOpen;
      previousOpen = undefined;
    }
    $('#conferences .section-head').hidden = !$('#conferences > ol .record:not([hidden])');
  }
  summary.hidden = words.length === 0;
  summary.textContent = count ? count + (count === 1 ? ' matching entry' : ' matching entries') :
    'No matching research entries. Try an author, topic, year or DOI.';
  if (words.length) {
    const reset = document.createElement('button');
    reset.textContent = 'Clear search';
    reset.addEventListener('click', () => { clearSearch(); search.focus(); });
    summary.append(reset);
  }
}
function clearSearch() { search.value = ''; filter(); }
$('.search').hidden = false;
search.addEventListener('input', filter);
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', clearSearch));
function revealTarget() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;
  const filtered = !!search.value;
  if (filtered) clearSearch();
  const details = target.closest('details');
  if (details) details.open = true;
  if (details || filtered) target.scrollIntoView();
}
window.addEventListener('hashchange', revealTarget);
revealTarget();
