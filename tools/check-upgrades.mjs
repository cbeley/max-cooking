// Every upgrade must change only mods the engine declares AND reads. usage: node tools/check-upgrades.mjs
import { loadGame, sourceOf } from '../tests/helpers/load.mjs';
const M = loadGame(), src = sourceOf('sim', { except: ['mods.js'] });
const base = M.defaultMods(); let bad = 0;
for (const u of Object.values(M.UPGRADES)) {
  const m = M.defaultMods(); u.apply(m); const hit = Object.keys(m).filter((k) => JSON.stringify(m[k]) !== JSON.stringify(base[k]));
  const undeclared = hit.filter((k) => !(k in base)), unread = hit.filter((k) => !new RegExp('\\b' + k + '\\b').test(src));
  if (!hit.length || undeclared.length || unread.length) { bad++; console.log(u.id, !hit.length ? 'NO EFFECT' : '', undeclared.length ? 'UNDECLARED ' + undeclared : '', unread.length ? 'NOT READ BY ENGINE ' + unread : ''); }
}
console.log(Object.keys(M.UPGRADES).length + ' upgrades, ' + bad + ' with problems'); process.exit(bad ? 1 : 0);
