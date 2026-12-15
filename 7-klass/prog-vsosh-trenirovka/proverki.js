/* Особая проверка урока ВсОШ 7 кл.: тип «plan» — план переливаний (задача 7).
   Регистрирует тип в window.ProgUrokTipy (интерфейс — шапка lib/prog-urok/prilozhenie.js).
   Образец теста: {v: [6, 9, 15], start: [0, 0, 15], x: 3, min: 2, obrazec: '32 21'}
   ДРАКОН-лист — drakon-list-kod.md. */
(function () {
'use strict';

// hod: одно переливание «ij» → новое состояние вёдер или null, если ход неверный или пустой
function hod(sost, v, tekst) {
  var i = Number(tekst.charAt(0)) - 1, j = Number(tekst.charAt(1)) - 1;
  var otvet = null;
  if (/^[123][123]$/.test(tekst) && i !== j) {
    var skolko = Math.min(sost[i], v[j] - sost[j]);
    otvet = skolko > 0 ? sost.slice() : null;
    if (otvet) { otvet[i] = otvet[i] - skolko; otvet[j] = otvet[j] + skolko; }
  }
  return otvet;
}

// proveritPlan: план переливаний → {verno, tekst}
function proveritPlan(t, plan) {
  var hody = PythonProgon.slova(plan);
  var sost = t.start.slice(), soobshchenie = '';
  for (var k = 0; k < hody.length && soobshchenie === ''; k++) {
    var nov = hod(sost, t.v, hody[k]);
    if (nov) { sost = nov; } else { soobshchenie = 'Переливание ' + (k + 1) + ' («' + hody[k] + '») не годится: так писать нельзя или оно не переносит ни литра.'; }
  }
  if (soobshchenie === '' && sost.indexOf(t.x) < 0) { soobshchenie = 'В конце вёдра: ' + sost.join(', ') + ' — ' + t.x + ' л не получилось.'; }
  if (soobshchenie === '' && hody.length > t.min) { soobshchenie = 'Получилось за ' + hody.length + ', а можно за ' + t.min + '.'; }
  return { verno: soobshchenie === '', tekst: soobshchenie === '' ? '✓ верно' : soobshchenie };
}

// yachejki: вёдра, налито, X — тексты ячеек теста
function yachejki(t) {
  return [t.v.join(', '), t.start.join(', '), String(t.x)];
}

window.ProgUrokTipy = window.ProgUrokTipy || {};
window.ProgUrokTipy.plan = { vseTesty: true, zagolovki: ['Вёдра', 'Налито', 'Нужно X'], otvet: 'План',
  klassPolya: 'plan', yachejki: yachejki, proverit: proveritPlan };
})();
