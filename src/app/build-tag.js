// Says which build this is, in a corner of the title and settings screens, so nobody plays an old copy without noticing.
// It is an element above the canvas, not part of the picture. The build writes "time id" into <html data-build>.
const [time, id] = (document.documentElement.dataset?.build || '').split(' ');
if (time) {
  const tag = document.createElement('div');
  tag.id = 'build';
  tag.textContent = id
    ? `built ${new Date(time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })} · ${id}`
    : 'development version';
  tag.style.cssText =
    'position:fixed;right:8px;bottom:5px;font:11px/1.2 sans-serif;color:#fff;opacity:.85;pointer-events:none;text-shadow:0 1px 2px #000';
  tag.hidden = true;
  document.body.appendChild(tag);
  setInterval(() => {
    tag.hidden = !['title', 'settings'].includes(window.MAX?.ui?.screen);
  }, 250);
}
