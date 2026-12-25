// A second copy of the save in IndexedDB (MAX-107). Chromium sometimes forgets localStorage of a page opened from a file (double-click play):
// in this container, closing and reopening the browser lost the last write 6 times in 20 from file://, never over http, and IndexedDB lost
// nothing in the same runs. So every save write is copied here too, and at start the copy wins when it is newer than what localStorage
// still has (both carry the time of the write, so the copy is only newer when localStorage lost a write). Then the page reloads once, so every part of the game reads the rescued save, and the title says so.
(function () {
  'use strict';
  const MAX = window.MAX = window.MAX || {}, S = MAX.save;
  const DB = 'max-cooking', STORE = 'save', ID = 'copy', FLAG = 'max-cooking-rescued';
  if (!S || typeof indexedDB === 'undefined' || MAX.headless) return;
  let db = null;
  const open = () => new Promise((ok) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null);
    } catch (e) { ok(null); }
  });
  const read = () => new Promise((ok) => { try { const q = db.transaction(STORE).objectStore(STORE).get(ID); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } });
  let pending = null, busy = false;
  /** Writes the newest text; writes that arrive meanwhile are folded into one. */
  function put(text, at) {
    pending = { text, at: at || 0 }; if (!db || busy) return; busy = true; const v = pending; pending = null;
    try { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(v, ID); tx.oncomplete = tx.onerror = tx.onabort = () => { busy = false; if (pending) put(pending.text, pending.at); }; } catch (e) { busy = false; }
  }
  const session = { get() { try { return sessionStorage.getItem(FLAG); } catch (e) { return null; } }, set(v) { try { if (v) sessionStorage.setItem(FLAG, v); else sessionStorage.removeItem(FLAG); } catch (e) { /* no session storage */ } } };
  open().then(async (d) => {
    db = d; if (!db) return;
    let mine = null; try { mine = localStorage.getItem(S.KEY); } catch (e) { return; } // storage blocked: the game plays without saving, as before
    const copy = await read();
    if (copy && typeof copy.text === 'string' && copy.at > S.at && copy.text !== mine && !session.get() && !MAX.noSave) {
      if (S.adopt(copy.text)) { session.set('1'); location.reload(); return; } // once per session, so it can never loop
    }
    if (session.get() === '1') { session.set('2'); S.rescued = true; const tell = (n) => { const K = MAX.ui && MAX.ui.kit; if (K && K.toast) K.toast('SAVE RESCUED!', 'Your browser dropped it. We kept a copy'); else if (n < 50) setTimeout(() => tell(n + 1), 200); }; tell(0); } // after the reload: say so
    S.mirror = put; if (mine && (!copy || copy.text !== mine)) put(mine, S.at); // keep the copy in step from now on
  });
  MAX.saveCopy = { read: () => (db ? read() : Promise.resolve(null)) };
})();
