"use strict";
/* Время урока: начало «13:35» и минуты этапов → часы каждого этапа. Читают слайды и конспект. */
window.Vremya = (function () {

// vMinuty: «13:35» → минуты от полуночи
function vMinuty(chasy) {
  var ch = chasy.split(":");
  return Number(ch[0]) * 60 + Number(ch[1]);
}

// vChasy: минуты от полуночи → «13:35»
function vChasy(m) {
  var minuty = String(m % 60).padStart(2, "0");
  return Math.floor(m / 60) + ":" + minuty;
}

// raspisanie: этапы с часами начала и конца [{chto, minut, s, po}]
function raspisanie(nachalo, etapy) {
  var t = vMinuty(nachalo), spisok = [];
  etapy.forEach(function (e) {
    spisok.push({ chto: e.chto, minut: e.minut, s: vChasy(t), po: vChasy(t + e.minut) });
    t += e.minut;
  });
  return spisok;
}

return { raspisanie: raspisanie };
})();
