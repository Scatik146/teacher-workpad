/* Лист ученика ИИИБ 5 кл. № 14: карточка модератора, самопроверка, светофор — из tekst.js. Код «по-фортовски». */
'use strict';

var L = TEKST.LIST;

// puzyriRepliki: ник и пузыри реплики (серия — несколько пузырей)
function puzyriRepliki(r) {
  var blok = Slova.sozdat('div', 'puzyri');
  blok.append(Slova.sozdat('span', 'kto', r.kto + ':'));
  (r.seriya || [r.tekst]).forEach(function (t) { blok.append(Slova.sozdat('span', 'puzyr', t)); });
  return blok;
}

// vybor: варианты, которые ученик обводит
function vybor(varianty) {
  var v = Slova.sozdat('div', 'vybor');
  varianty.forEach(function (t) { v.append(Slova.sozdat('span', '', t)); });
  return v;
}

// polyaKarty: признак — строка, действие — выбор, как переписать — строка
function polyaKarty() {
  var p = Slova.sozdat('div', 'pole'), d = TEKST.DEJSTVIYA;
  p.append(Slova.sozdat('span', '', L.karta.stolbcy[0]), Slova.sozdat('span', 'liniya', ''));
  p.append(Slova.sozdat('span', '', L.karta.stolbcy[1]), vybor([d.perepisat, d.lichno, d.pravilo, d.udalit, d.ogranichit, d.zablokirovat]));
  p.append(Slova.sozdat('span', '', L.karta.stolbcy[2]), Slova.sozdat('span', 'liniya', ''));
  p.append(Slova.sozdat('span', '', ''), Slova.sozdat('span', 'liniya', ''));
  return p;
}

// kartaModeratora: часть 1 — две реплики для ремонта
function kartaModeratora() {
  var mesto = Slova.el('l-karta-repliki');
  L.karta.repliki.forEach(function (r) { var b = Slova.sozdat('div', 'replika'); b.append(puzyriRepliki(r), polyaKarty()); mesto.append(b); });
  return mesto;
}

// samoproverka: часть 2 — три реплики, выбор и строка признака
function samoproverka() {
  var mesto = Slova.el('l-samo-repliki');
  L.samoproverka.repliki.forEach(function (r) { var li = Slova.sozdat('li', ''); li.append(puzyriRepliki(r), vybor(L.samoproverka.otvety.concat(['признак: ____________']))); mesto.append(li); });
  return mesto;
}

// svetofor: часть 3 — три квадрата с подписями
function svetofor() {
  var mesto = Slova.el('l-svetofor');
  L.svetofor.forEach(function (k) { var kv = Slova.sozdat('div', 'kvadrat ' + k.cvet); kv.append(Slova.sozdat('span', '', k.podpis)); mesto.append(kv); });
  return mesto;
}

// razrez: линия разреза с надписью
function razrez(id) {
  var r = Slova.el(id);
  r.append(Slova.sozdat('span', '', L.razrez));
  return r;
}

// sobratList: весь лист
function sobratList() {
  Slova.el('l-zagolovok').textContent = L.zagolovok; Slova.el('l-podpis').textContent = L.podpis;
  Slova.el('l-karta-zadanie').textContent = L.karta.zadanie; Slova.el('l-samo-zadanie').textContent = L.samoproverka.zadanie;
  kartaModeratora(); samoproverka(); svetofor(); razrez('l-razrez-1'); razrez('l-razrez-2');
  Slova.knopkaPechati('l-pechat');
  return L;
}

sobratList();
