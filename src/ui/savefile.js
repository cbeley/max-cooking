// EXPORT SAVE and IMPORT SAVE in Settings (MAX-157): the last fallback for saves. The game keeps its save in the browser, with a second copy
// (src/core/save-copy.js); a file on disk survives anything the browser does, and carries progress to another computer or browser.
//   EXPORT SAVE  downloads max-cooking-save-YYYY-MM-DD.json
//   IMPORT SAVE  opens a file picker; the file is checked like any load (MAX.save.adopt). The old save is set aside first, then the game
//                reloads so every part of it reads the new one. Not offered from the pause menu: progress cannot change under a shift.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit;
  if (!K || !K.SCREENS.settings || typeof document === 'undefined') return;
  const { SCREENS, button, C } = K;
  const under = () => ui.back.includes('pause') || ui.screen === 'pause';
  const day = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  // What happened is said on the button itself for a moment (a toast down there would cover PROMO PAGE)
  const said = {}, say = (id, text) => { said[id] = { text, until: ui.t + 2.6 }; K.sfx(/!/.test(text) ? 'ui_ok' : 'ui_back'); };
  const label = (id, text) => (said[id] && ui.t < said[id].until ? said[id].text : text);
  function exportSave() {
    try {
      const blob = new Blob([JSON.stringify(MAX.save.data)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'max-cooking-save-' + day() + '.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('export', 'SAVED TO A FILE!');
    } catch (e) { say('export', 'BROWSER SAID NO'); }
  }
  let picker = null;
  function importSave() {
    if (!picker) {
      picker = document.createElement('input'); picker.type = 'file'; picker.accept = '.json,application/json'; picker.style.display = 'none'; document.body.appendChild(picker);
      picker.addEventListener('change', () => {
        const f = picker.files && picker.files[0]; picker.value = ''; if (!f) return;
        if (f.size > 2e6) { say('import', 'NOT A SAVE FILE'); return; }
        f.text().then((text) => {
          if (!MAX.save.adopt(text, true)) { say('import', 'NOT A SAVE FILE'); return; }
          say('import', 'LOADED! ONE MOMENT'); setTimeout(() => location.reload(), 900);
        }, () => say('import', 'COULD NOT READ IT'));
      });
    }
    picker.click(); // inside the click or key press, so the browser allows the picker
  }
  const base = SCREENS.settings;
  SCREENS.settings = (c) => {
    base(c);
    const y = SCREENS.chefs ? 714 : 694, h = SCREENS.chefs ? 48 : 60, off = under(); // the RESET PROGRESS row, either side of it
    button(c, 'export', label('export', 'EXPORT SAVE'), 487, y, 230, h, C.purple, { size: 22, disabled: off, fn: exportSave });
    button(c, 'import', label('import', 'IMPORT SAVE'), 1113, y, 230, h, C.purple, { size: 22, disabled: off, fn: importSave });
  };
  MAX.saveFile = { exportSave, importSave };
})();
