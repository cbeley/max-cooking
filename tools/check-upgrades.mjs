// Every upgrade must change only mods the engine declares AND reads. usage: node tools/check-upgrades.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({ window: {}, console });
for (const f of ['js/engine/mods.js', 'js/ui/upgrades.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, f);
const M = ctx.window.MAX, src = fs.readdirSync(path.join(root, 'js/engine')).filter((f) => f !== 'mods.js').map((f) => fs.readFileSync(path.join(root, 'js/engine', f), 'utf8')).join('\n');
const base = M.defaultMods(); let bad = 0;
for (const u of Object.values(M.UPGRADES)) {
  const m = M.defaultMods(); u.apply(m); const hit = Object.keys(m).filter((k) => JSON.stringify(m[k]) !== JSON.stringify(base[k]));
  const undeclared = hit.filter((k) => !(k in base)), unread = hit.filter((k) => !new RegExp('\\b' + k + '\\b').test(src));
  if (!hit.length || undeclared.length || unread.length) { bad++; console.log(u.id, !hit.length ? 'NO EFFECT' : '', undeclared.length ? 'UNDECLARED ' + undeclared : '', unread.length ? 'NOT READ BY ENGINE ' + unread : ''); }
}
console.log(Object.keys(M.UPGRADES).length + ' upgrades, ' + bad + ' with problems'); process.exit(bad ? 1 : 0);
