const weekTabs = [...document.querySelectorAll('.week-tabs [role="tab"]')];
function selectWeek(selected, focus = false) {
  weekTabs.forEach(tab => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
  if (selected.id !== 'tab-week-1') {
    document.querySelectorAll('#week-1 audio').forEach(audio => audio.pause());
    if (typeof playing !== 'undefined') { playing = false; renderUI(); }
  } else {
    requestAnimationFrame(() => {
      if (typeof game !== 'undefined') game.scale.refresh();
    });
  }
  if (focus) selected.focus({ preventScroll: true });
}
weekTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectWeek(tab));
  tab.addEventListener('keydown', event => {
    let target;
    if (event.key === 'ArrowRight') target = (index + 1) % weekTabs.length;
    if (event.key === 'ArrowLeft') target = (index + weekTabs.length - 1) % weekTabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = weekTabs.length - 1;
    if (target === undefined) return;
    event.preventDefault();
    selectWeek(weekTabs[target], true);
  });
});

// The last tab in the document is the newest week.
if (weekTabs.length) selectWeek(weekTabs[weekTabs.length - 1], true);

document.querySelector('.work-route')?.addEventListener('click', event => {
  const link = event.target.closest('.work-route-card a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const destination = document.getElementById(link.hash.slice(1));
  const panel = destination?.closest('[role="tabpanel"]');
  const tab = weekTabs.find(item => item.getAttribute('aria-controls') === panel?.id);
  if (!tab) return;

  event.preventDefault();
  selectWeek(tab);
  requestAnimationFrame(() => {
    if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1;
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({ block: 'start' });
  });
});

const evidence = document.querySelector('.final-evidence');
if (evidence) {
  const photos = [...evidence.querySelectorAll('.evidence-slide')];
  const count = evidence.querySelector('.evidence-count');
  let currentPhoto = 0;

  evidence.querySelectorAll('[data-evidence-step]').forEach(button => {
    button.addEventListener('click', () => {
      photos[currentPhoto].hidden = true;
      currentPhoto = (currentPhoto + Number(button.dataset.evidenceStep) + photos.length) % photos.length;
      photos[currentPhoto].hidden = false;
      count.textContent = `${currentPhoto + 1} de ${photos.length}`;
    });
  });
}
