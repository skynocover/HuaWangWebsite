// node check-i18n.mjs: every member and label in index.html is translated in lang/*.json
import { readFileSync } from "node:fs";
import assert from "node:assert";
const html = readFileSync("index.html", "utf8");
const M = new Function("return " + html.match(/const M = (\[[\s\S]*?\n\]);/)[1])();
const han = /\p{Script=Han}/u;
const ui = {};
for (const lang of ["en", "ja", "ko"]) {
  const L = JSON.parse(readFileSync(`lang/${lang}.json`, "utf8"));
  ui[lang] = Object.keys(L.ui).sort();
  assert.deepEqual(ui[lang], ui.en, `${lang}: ui keys differ from en`);
  assert.deepEqual(Object.keys(L.m).sort(), M.map(m => m.id).sort(), `${lang}: member ids differ`);
  for (const m of M) {
    const t = L.m[m.id], at = `${lang}/${m.id}`;
    assert(L.cats[m.cat], `${at}: category ${m.cat}`);
    for (const k of ["pro", "about", "w", "stats", "clients", "cardS", "cardW"]) assert.equal(!!t[k], !!m[k], `${at}: ${k}`);
    assert.equal(t.s.length, m.s.length, `${at}: s`);
    for (const k of Object.keys(m.l || {})) if (han.test(k)) assert(L.labels[k], `${at}: link label ${k}`);
  }
}
console.log("i18n ok");
