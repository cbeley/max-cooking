// Two small links on the Settings screen (MAX-113): how the game was made, and the promo page. Each opens in a new tab, and only from a
// real click or key press. Nothing here is needed to play: offline, the tab just does not load, and the game carries on.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit;
  if (!K || !K.SCREENS.settings) return;
  const { SCREENS, button } = K;
  const TEAL = '#2fb5a6'; // the colour of the other way out of this screen, the Chef row
  const SITE = 'https://cbeley.github.io/max-cooking/';
  /** On the published site the pages sit beside the game; anywhere else (a downloaded file, the dev server) they are on the site. */
  const where = (page) => { try { if (/\.github\.io$/.test(location.hostname)) return new URL(page, location.href).href; } catch (e) { /* not a page */ } return SITE + page; };
  function visit(page) {
    try { window.open(where(page), '_blank', 'noopener'); } catch (e) { /* a browser that refuses: nothing happens, the game goes on */ }
    // no toast: the new tab is the answer, and a toast down here would cover PROMO PAGE
  }
  const base = SCREENS.settings;
  SCREENS.settings = (c) => {
    base(c);
    button(c, 'mkof', 'HOW WE MADE IT', 400, 822, 300, 64, TEAL, { size: 24, sub: 'web page, new tab', fn: () => visit('making-of/') });
    button(c, 'promo', 'PROMO PAGE', 1200, 822, 300, 64, TEAL, { size: 24, sub: 'web page, new tab', fn: () => visit('promo/') });
  };
  MAX.links = { where };
})();
