/* PyFoni motoru: gezinme, arama, ilerleme, quiz, izleyici, bilgi kartları. Dış bağımlılık yok. */
(function () {
  'use strict';
  var P = window.PYFONI, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ana = $('#icerik'), menu = $('#menu'), ortu = $('#ortu');

  /* ---------- yardımcılar ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function h(tag, oz, ic) {
    var e = document.createElement(tag), k;
    for (k in (oz || {})) {
      if (k === 'html') e.innerHTML = oz[k]; else if (k === 'text') e.textContent = oz[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), oz[k]);
      else if (oz[k] !== null && oz[k] !== undefined && oz[k] !== false) e.setAttribute(k, oz[k] === true ? '' : oz[k]);
    }
    (Array.isArray(ic) ? ic : ic === undefined ? [] : [ic]).forEach(function (c) { if (c !== null && c !== undefined) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var IK = {
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', kapat: '<path d="M6 6l12 12M18 6L6 18"/>', ara: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    ay: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    yer: '<path d="M7 4h10v16l-5-4-5 4z"/>', tik: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', kopya: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>',
    geri: '<path d="M14.5 6L8.5 12l6 6"/>', ileri: '<path d="M9.5 6l6 6-6 6"/>', basa: '<path d="M17 6l-6 6 6 6M7 6v12"/>', oynat: '<path d="M8 5.5v13l10.5-6.5z"/>', dur: '<path d="M9 6v12M15 6v12"/>',
    analoji: '<path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3zM9.5 19h5M10.5 21.5h3"/>', neden: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.5v.2"/>',
    patlar: '<path d="M12 3l1.8 5 4.7-2.4-2.2 4.8L21 12l-4.7 1.6 2.2 4.8-4.7-2.4L12 21l-1.8-5-4.7 2.4 2.2-4.8L3 12l4.7-1.6L5.5 5.6 10.2 8z"/>', py23: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>',
    ipucu: '<path d="M4 12h4M16 12h4M12 4v4M12 16v4"/><circle cx="12" cy="12" r="2"/>', oz: '<path d="M6 4h12v16l-6-3-6 3z"/><path d="M9.5 9h5M9.5 12h5"/>'
  };
  function ik(ad) { return '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">' + IK[ad] + '</svg>'; }
  function katla(s) {
    var t = { 'ı': 'i', 'İ': 'i', 'I': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c', 'â': 'a', 'î': 'i' }, o = '';
    for (var i = 0; i < s.length; i++) { var c = s[i], d = t[c] || c.toLowerCase(); o += d.length === 1 ? d : c; }
    return o;
  }
  function duzYazi(html) { var d = document.createElement('div'); d.innerHTML = html.replace(/<\/(p|li|h4|td|th|div|figcaption|pre)>/g, ' $&'); $$('svg,small,button', d).forEach(function (x) { x.remove(); }); return d.textContent.replace(/\s+/g, ' ').trim(); }
  var bT;
  function bildir(m) { var b = $('#bildirim'); b.textContent = m; b.classList.add('acik'); clearTimeout(bT); bT = setTimeout(function () { b.classList.remove('acik'); }, 1800); }

  /* ---------- kalıcı durum ---------- */
  var ANAHTAR = 'pyfoni:v1', D = { okunan: {}, quiz: {}, alis: {}, kart: {}, yer: [], deste: {}, son: null, tema: null };
  try { var kayit = JSON.parse(localStorage.getItem(ANAHTAR) || '{}'); Object.keys(D).forEach(function (k) { if (kayit[k] !== undefined && kayit[k] !== null) D[k] = kayit[k]; }); } catch (e) { }
  function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch (e) { } }

  /* ---------- sözdizimi renklendirme ---------- */
  var KW = 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' ');
  var BI = 'abs all any bool chr dict dir divmod enumerate eval exec float getattr hasattr hash id input int isinstance iter len list map max min next object open ord pow print range repr reversed round set sorted str sum super tuple type vars zip'.split(' ');
  var RX = /(#[^\n]*)|((?:\b[rbfuRBFU]{1,2})?(?:'''[\s\S]*?(?:'''|$)|"""[\s\S]*?(?:"""|$)|'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?))|(@[A-Za-z_][\w.]*)|(\b(?:0x[\da-fA-F]+|\d[\d_]*\.?\d*(?:e[+-]?\d+)?)\b)|([A-Za-z_\u00c0-\u024f][\w\u00c0-\u024f]*)|([^\s\w])/g;
  function renk(k) {
    var son = 0, o = '', m, onceki = '';
    RX.lastIndex = 0;
    while ((m = RX.exec(k))) {
      o += esc(k.slice(son, m.index)); son = RX.lastIndex;
      var c = m[1] ? 'yr' : m[2] ? 'mt' : m[3] ? 'dk' : m[4] ? 'sy' : m[6] ? 'is' : '';
      if (m[5]) {
        var w = m[5], nokta = k[m.index - 1] === '.';
        if (onceki === 'def' || onceki === 'class') c = 'fn';
        else if (KW.indexOf(w) >= 0 && !nokta) c = 'kw'; else if (w === 'self' || w === 'cls') c = 'sf';
        else if (BI.indexOf(w) >= 0 && !nokta && k[son] !== '=') c = 'bi'; else if (k[son] === '(') c = 'cg';
        onceki = w;
      } else if (m[6] || m[2]) onceki = '';
      o += c ? '<span class="' + c + '">' + esc(m[0]) + '</span>' : esc(m[0]);
    }
    return o + esc(k.slice(son));
  }
  function renkRepl(k) {
    return k.split('\n').map(function (l) {
      var m = /^(>>>|\.\.\.)( ?)(.*)$/.exec(l);
      if (m) return '<span class="ist">' + m[1] + '</span>' + m[2] + renk(m[3]);
      if (/^\w*(Error|Exception|Iteration)\b/.test(l)) return '<span class="ht">' + esc(l) + '</span>';
      return '<span class="ck">' + esc(l) + '</span>';
    }).join('\n');
  }
  function kopyala(metin, dg) {
    function ok() { dg.innerHTML = ik('tik') + '<span>Kopyalandı</span>'; setTimeout(function () { dg.innerHTML = ik('kopya') + '<span>Kopyala</span>'; }, 1500); }
    function yedek() { var t = h('textarea', { style: 'position:fixed;top:0;left:0;opacity:0' }); t.value = metin; document.body.appendChild(t); t.select(); try { document.execCommand('copy') ? ok() : bildir('Kopyalanamadı, metni elle seç'); } catch (e) { bildir('Kopyalanamadı, metni elle seç'); } t.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(ok, yedek); else yedek();
  }

  /* ---------- içerik canlandırma ---------- */
  function canlandir(kok, b) {
    $$('pre.kod', kok).forEach(function (pre) {
      if (pre.dataset.hazir) return; pre.dataset.hazir = '1';
      var code = $('code', pre), ham = code.textContent, dil = pre.dataset.dil;
      if (dil === 'py') code.innerHTML = renk(ham); else if (dil === 'repl') code.innerHTML = renkRepl(ham);
      var sar = h('div', { 'class': 'kod-kap' }), ust = h('div', { 'class': 'kod-ust' });
      ust.appendChild(h('span', { 'class': 'kod-ad', text: pre.dataset.baslik || (dil === 'repl' ? 'Etkileşimli kip' : 'Python') }));
      var temiz = dil === 'repl' ? ham.split('\n').filter(function (l) { return /^(>>>|\.\.\.) ?/.test(l); }).map(function (l) { return l.slice(4); }).join('\n') : ham;
      ust.appendChild(h('button', { type: 'button', 'class': 'kopya-dg', html: ik('kopya') + '<span>Kopyala</span>', onclick: function () { kopyala(temiz, this); } }));
      pre.setAttribute('tabindex', '0');
      pre.parentNode.insertBefore(sar, pre); sar.appendChild(ust); sar.appendChild(pre);
      var sn = sar.nextElementSibling;
      if (sn && sn.classList.contains('cikti')) { sn.setAttribute('tabindex', '0'); sar.appendChild(h('div', { 'class': 'cikti-ad', text: sn.classList.contains('hatali') ? 'Hatayla biten çıktı' : 'Çıktı' })); sar.appendChild(sn); }
    });
    $$('[data-ikon]', kok).forEach(function (s) { s.innerHTML = ik(s.dataset.ikon); s.removeAttribute('data-ikon'); });
    $$('[data-iz]', kok).forEach(function (e) { izleyici(e, b.iz[e.dataset.iz]); e.removeAttribute('data-iz'); });
    $$('[data-sim]', kok).forEach(function (e) {
      var f = P.simulasyonlar[e.dataset.sim]; e.appendChild(h('p', { 'class': 'sim-bas', text: e.dataset.baslik }));
      var g = h('div', { 'class': 'sim-ic' }); e.appendChild(g); e.removeAttribute('data-sim'); if (f) f(g, { h: h, renk: renk, esc: esc, ik: ik });
    });
    $$('[data-ciz]', kok).forEach(function (d) { d.addEventListener('click', function () { var p = $('.kap-iz', d.parentNode); p.classList.remove('ciziliyor'); void p.getBoundingClientRect(); p.classList.add('ciziliyor'); }); });
  }

  /* ---------- adım adım izleyici ---------- */
  function izleyici(kap, v) {
    var n = 0, son = v.adim.length - 1, zaman = null, satirlar = v.kod.split('\n');
    var kod = h('div', { 'class': 'iz-kod', tabindex: '0', role: 'group', 'aria-label': 'İzlenen kod' });
    satirlar.forEach(function (l, i) { kod.appendChild(h('div', { 'class': 'iz-satir', html: '<span class="iz-no">' + (i + 1) + '</span><code>' + (renk(l) || ' ') + '</code>' })); });
    var not = h('p', { 'class': 'iz-not', 'aria-live': 'polite' }), sayac = h('span', { 'class': 'iz-sayac' });
    var kay = h('input', { type: 'range', min: 0, max: son, value: 0, 'aria-label': 'Adım' });
    function dg(i, ad, f, c) { return h('button', { type: 'button', 'class': 'dg ' + (c || ''), html: i ? ik(i) + '<span>' + ad + '</span>' : ad, onclick: f }); }
    var bBas = h('button', { type: 'button', 'class': 'dg ikonlu', 'aria-label': 'Başa dön', html: ik('basa'), onclick: function () { dur(); git(0); } });
    var bGeri = dg('geri', 'Geri', function () { dur(); git(n - 1); }), bIleri = dg(null, '<span>İleri</span>' + ik('ileri'), function () { dur(); git(n + 1); }, 'ana');
    var bOyn = h('button', { type: 'button', 'class': 'dg ikonlu', 'aria-label': 'Kendiliğinden oynat', html: ik('oynat'), onclick: function () { zaman ? dur() : (n === son && git(0), zaman = setInterval(function () { n < son && document.body.contains(kap) ? git(n + 1) : dur(); }, 1500), bOyn.innerHTML = ik('dur'), bOyn.setAttribute('aria-label', 'Duraklat')); } });
    function dur() { clearInterval(zaman); zaman = null; bOyn.innerHTML = ik('oynat'); bOyn.setAttribute('aria-label', 'Kendiliğinden oynat'); }
    var bellek = h('div', { 'class': 'iz-bellek' }), cikti = h('div', { 'class': 'iz-cikti' });
    kap.appendChild(h('p', { 'class': 'sim-bas', text: v.b }));
    kap.appendChild(h('div', { 'class': 'iz-govde' }, [
      h('div', { 'class': 'iz-sol' }, [kod, not, h('div', { 'class': 'iz-kumanda' }, [bBas, bGeri, bIleri, bOyn, sayac]), kay]),
      h('div', { 'class': 'iz-sag' }, [bellek, cikti])]));
    kay.addEventListener('input', function () { dur(); git(+kay.value); });
    kod.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { dur(); git(n + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { dur(); git(n - 1); e.preventDefault(); } });
    function deg(x) { return x && x.r ? '<span class="ref r' + (x.r - 1) % 6 + '" data-ref="' + x.r + '">nesne ' + x.r + '</span>' : '<code>' + esc(x) + '</code>'; }
    function duz(x) { return JSON.stringify(x); }
    function git(i) {
      if (i < 0 || i > son) return; n = i;
      var a = v.adim[n], o = n ? v.adim[n - 1] : null, eski = {}, eskiN = {};
      if (o) { o.f.forEach(function (f, fi) { f.v.forEach(function (p) { eski[fi + '|' + f.n + '|' + p[0]] = duz(p[1]); }); }); o.h.forEach(function (x) { eskiN[x[0]] = duz(x[1]); }); }
      $$('.iz-satir', kod).forEach(function (s, j) { s.className = 'iz-satir' + (j + 1 === a.l && a.e !== 'son' ? ' simdi ' + a.e : ''); });
      var akt = $('.simdi', kod); if (akt) { var ust = akt.offsetTop - kod.offsetTop; if (ust < kod.scrollTop || ust > kod.scrollTop + kod.clientHeight - 40) kod.scrollTop = ust - 60; }
      not.innerHTML = a.n || 'Sıradaki satır çalışacak.'; sayac.textContent = (n + 1) + ' / ' + (son + 1); kay.value = n;
      bGeri.disabled = bBas.disabled = n === 0; bIleri.disabled = n === son;
      var html = '<div class="cer-sut"><p class="iz-et">Çerçeveler</p>';
      a.f.forEach(function (f, fi) {
        html += '<div class="cer' + (fi === a.f.length - 1 ? ' etkin' : '') + '"><b>' + esc(f.n) + '</b>' + (f.v.length ? f.v.map(function (p) {
          var y = o && eski[fi + '|' + f.n + '|' + p[0]] !== duz(p[1]); return '<div class="deg' + (y ? ' yeni' : '') + '"><span>' + esc(p[0]) + '</span>' + deg(p[1]) + '</div>';
        }).join('') : '<div class="deg bos">henüz değişken yok</div>') + '</div>';
      });
      html += '</div>';
      if (a.h.length) html += '<div class="nes-sut"><p class="iz-et">Nesneler</p>' + a.h.map(function (x) {
        var id = x[0], q = x[1], ic; if (!q) return '';
        if (q.k === 'dizi') ic = '<div class="nes-dizi">' + (q.v.length ? q.v.map(function (e, j) { return '<span class="goz"><small>' + (q.t === 'set' ? '' : j) + '</small>' + deg(e) + '</span>'; }).join('') : '<i>boş</i>') + '</div>';
        else ic = q.v.length ? q.v.map(function (e) { return '<div class="deg">' + (q.k === 'esle' ? deg(e[0]) : '<span>' + esc(e[0]) + '</span>') + deg(e[1]) + '</div>'; }).join('') : '<i>boş</i>';
        return '<div class="nes r' + (id - 1) % 6 + (o && eskiN[id] !== duz(q) ? ' yeni' : '') + '" data-nes="' + id + '"><b>' + esc(q.t) + ' <small>nesne ' + id + '</small></b>' + ic + '</div>';
      }).join('') + '</div>';
      bellek.innerHTML = html; bellek.classList.toggle('tek', !a.h.length);
      cikti.innerHTML = '<p class="iz-et">Ekran</p><pre>' + (a.o ? esc(a.o) : '<i>henüz çıktı yok</i>') + '</pre>';
      oklar();
    }
    function oklar() {
      var es = $('svg.oklar', bellek); if (es) es.remove();
      var rf = $$('.cer-sut [data-ref]', bellek); if (!rf.length || !bellek.offsetWidth) return;
      var k = bellek.getBoundingClientRect(), s = '';
      rf.forEach(function (r) {
        var t = $('[data-nes="' + r.dataset.ref + '"]', bellek); if (!t) return;
        var a = r.getBoundingClientRect(), b = t.getBoundingClientRect(); if (b.left - a.right < 14) return;
        var x1 = a.right - k.left + 1, y1 = a.top + a.height / 2 - k.top, x2 = b.left - k.left - 3, y2 = Math.min(b.bottom, b.top + 16) - k.top;
        s += '<path class="r' + (r.dataset.ref - 1) % 6 + '" d="M' + x1 + ' ' + y1 + 'C' + (x1 + x2) / 2 + ' ' + y1 + ' ' + (x1 + x2) / 2 + ' ' + y2 + ' ' + x2 + ' ' + y2 + 'm-6 -4l6 4l-6 4"/>';
      });
      bellek.insertAdjacentHTML('beforeend', '<svg class="oklar" aria-hidden="true">' + s + '</svg>');
    }
    kap._oklar = oklar; git(0); requestAnimationFrame(oklar);
  }
  var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { $$('.iz').forEach(function (e) { e._oklar && e._oklar(); }); }, 120); });

  /* ---------- quiz ---------- */
  function quizKur(b, kap) {
    b.quiz.forEach(function (q, i) {
      var id = b.id + ':' + i, sonuc = h('div', { 'class': 'q-sonuc', 'aria-live': 'polite' });
      var kutu = h('div', { 'class': 'soru' + (D.quiz[id] ? ' bitti' : '') });
      kutu.appendChild(h('p', { 'class': 'q-tur', text: q.t === 'tahmin' ? 'Çıktısını tahmin et' : 'Soru ' + (i + 1) }));
      kutu.appendChild(h('div', { html: q.s }));
      function dogru() { D.quiz[id] = 1; kaydet(); kutu.classList.add('bitti'); menuDurum(); }
      if (q.t === 'secim') {
        var sec = h('div', { 'class': 'secenekler' });
        q.o.forEach(function (o) {
          sec.appendChild(h('button', {
            type: 'button', 'class': 'secenek', html: '<span>' + o[0] + '</span>', onclick: function () {
              $$('.secenek', sec).forEach(function (x) { x.classList.remove('yanlis'); });
              if (o[1]) { this.classList.add('dogru'); $$('.secenek', sec).forEach(function (x) { x.disabled = true; }); sonuc.innerHTML = '<p><strong>Doğru.</strong></p>' + q.a; dogru(); }
              else { this.classList.add('yanlis'); sonuc.innerHTML = '<p><strong>Değil.</strong> ' + (o[2] || 'Bir daha düşün.') + '</p>'; }
            }
          }));
        });
        kutu.appendChild(sec);
      } else {
        var alan = h('textarea', { rows: Math.min(6, q.c.split('\n').length + 1), 'aria-label': 'Tahminin', placeholder: 'Ekranda ne görünür? Satır satır yaz', spellcheck: 'false', autocapitalize: 'off' });
        var norm = function (s) { return s.trim().split('\n').map(function (l) { return l.trim().replace(/\s+/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"'); }).filter(Boolean).join('\n'); };
        var goster = function (bas) { sonuc.innerHTML = '<p><strong>' + bas + '</strong></p><pre class="cikti">' + esc(q.c) + '</pre>' + q.a; };
        kutu.appendChild(alan);
        kutu.appendChild(h('div', { 'class': 'dg-sira' }, [
          h('button', { type: 'button', 'class': 'dg ana', text: 'Kontrol et', onclick: function () { if (!alan.value.trim()) { sonuc.innerHTML = '<p>Önce bir tahmin yaz. Yanlış olması sorun değil, tahmin etmek akılda tutar.</p>'; return; } if (norm(alan.value) === norm(q.c)) { goster('Tam isabet.'); dogru(); } else sonuc.innerHTML = '<p><strong>Tutmadı.</strong> Kodu bir kez daha satır satır yürüt ya da çıktıya bak.</p>'; } }),
          h('button', { type: 'button', 'class': 'dg', text: 'Çıktıyı göster', onclick: function () { goster('Gerçek çıktı:'); } })]));
      }
      kutu.appendChild(sonuc); kap.appendChild(kutu);
    });
  }

  /* ---------- alıştırma ---------- */
  function alisKur(b, kap) {
    b.alis.forEach(function (a, i) {
      var id = b.id + ':' + i, ip = h('div', { 'class': 'acilir', html: a.i, hidden: true }), co = h('div', { 'class': 'acilir cozum', html: a.c, hidden: true });
      function ac(ad, hedef) { return h('button', { type: 'button', 'class': 'dg', 'aria-expanded': 'false', text: ad + ' göster', onclick: function () { hedef.hidden = !hedef.hidden; this.setAttribute('aria-expanded', String(!hedef.hidden)); this.textContent = ad + (hedef.hidden ? ' göster' : ' gizle'); } }); }
      var kt = h('input', { type: 'checkbox', id: 'al' + id }); kt.checked = !!D.alis[id];
      var kutu = h('article', { 'class': 'alis' + (D.alis[id] ? ' bitti' : '') });
      kt.addEventListener('change', function () { if (kt.checked) D.alis[id] = 1; else delete D.alis[id]; kaydet(); kutu.classList.toggle('bitti', kt.checked); menuDurum(); });
      kutu.appendChild(h('h4', { html: '<small>' + esc(a.no) + '</small> ' + a.b })); kutu.appendChild(h('div', { html: a.m }));
      kutu.appendChild(h('div', { 'class': 'dg-sira' }, [ac('İpucunu', ip), ac('Çözümü', co), h('label', { 'class': 'yaptim', 'for': 'al' + id }, [kt, 'Yaptım'])]));
      kutu.appendChild(ip); kutu.appendChild(co); kap.appendChild(kutu);
    });
  }

  /* ---------- menü ve üst çubuk ---------- */
  var SAYFALAR = [['kartlar', 'Kartlarla tekrar'], ['ozetler', 'Özetler'], ['atolye', 'Atölye'], ['sozluk', 'Sözlük'], ['yer-imleri', 'Yer imleri']];
  function bNo(b) { return /^[A-C]$/.test(b.no) ? 'Ek ' + b.no : 'Bölüm ' + b.no; }
  function bIlerleme(b) { var t = b.quiz.length + b.alis.length, y = 0, i; for (i = 0; i < b.quiz.length; i++) if (D.quiz[b.id + ':' + i]) y++; for (i = 0; i < b.alis.length; i++) if (D.alis[b.id + ':' + i]) y++; return [y, t]; }
  function menuKur() {
    menu.innerHTML = '<div class="menu-sayfa">' + SAYFALAR.map(function (s) { return '<a href="#/' + s[0] + '" data-yol="' + s[0] + '">' + s[1] + '</a>'; }).join('') + '</div>' +
      P.gruplar.map(function (g) { return '<h2>' + g.ad + '</h2><ol>' + P.bolumler.filter(function (b) { return b.grup === g.id; }).map(function (b) { return '<li><a href="#/bolum/' + b.id + '" data-b="' + b.id + '"><span class="mn">' + b.no + '</span><span class="mb">' + esc(b.baslik) + '<small></small></span><span class="mt"></span></a></li>'; }).join('') + '</ol>'; }).join('');
    $('#ustNav').innerHTML = SAYFALAR.map(function (s) { return '<a href="#/' + s[0] + '" data-yol="' + s[0] + '">' + s[1] + '</a>'; }).join('');
    menuDurum();
  }
  function menuDurum() {
    $$('[data-b]', menu).forEach(function (a) { var b = bul(a.dataset.b), i = bIlerleme(b); $('.mt', a).innerHTML = D.okunan[b.id] ? ik('tik') + '<span class="gizli">okundu</span>' : ''; $('small', a).textContent = i[0] ? i[0] + '/' + i[1] + ' soru ve alıştırma' : ''; });
  }
  function menuAc(ac) { menu.classList.toggle('acik', ac); ortu.hidden = !ac; $('#menuDg').setAttribute('aria-expanded', String(ac)); $('#menuDg').innerHTML = ik(ac ? 'kapat' : 'menu'); $('#menuDg').setAttribute('aria-label', ac ? 'Bölüm menüsünü kapat' : 'Bölüm menüsünü aç'); }
  function bul(id) { return P.bolumler.filter(function (b) { return b.id === id; })[0]; }

  /* ---------- yer imleri ---------- */
  function yerDg(yol, ad) {
    var var_ = function () { return D.yer.some(function (y) { return y[0] === yol; }); };
    var d = h('button', { type: 'button', 'class': 'yer-dg', html: ik('yer'), onclick: function () { if (var_()) { D.yer = D.yer.filter(function (y) { return y[0] !== yol; }); bildir('Yer imi kaldırıldı'); } else { D.yer.push([yol, ad]); bildir('Yer imlerine eklendi'); } kaydet(); g(); } });
    function g() { var v = var_(); d.classList.toggle('dolu', v); d.setAttribute('aria-pressed', String(v)); d.setAttribute('aria-label', ad + (v ? ': yer imini kaldır' : ': yer imlerine ekle')); } g(); return d;
  }

  /* ---------- sayfalar ---------- */
  function temizle(sinif, baslik) { ana.innerHTML = ''; ana.className = sinif; document.title = baslik ? baslik + ' | PyFoni' : 'PyFoni | Python\'u Ritimle ve Somut Analojilerle Keşfet'; }
  function dalga() {
    var W = P.bolumler.length;
    return '<nav class="dalga" aria-label="Bölüm dalgası">' + P.bolumler.map(function (b, i) {
      var y = 16 + Math.min(14, b.bolumler.length) * 6, p = bIlerleme(b), o = p[1] ? Math.round(100 * p[0] / p[1]) : 0;
      return '<a href="#/bolum/' + b.id + '" class="g-' + b.grup + '" title="' + esc(bNo(b) + ': ' + b.baslik) + '" aria-label="' + esc(bNo(b) + ', ' + b.baslik + (D.okunan[b.id] ? ', okundu' : '')) + '"><span class="cubuk" style="height:' + y + '%"><i style="height:' + (D.okunan[b.id] ? 100 : o) + '%"></i></span><small>' + b.no + '</small></a>';
    }).join('') + '</nav>';
  }
  function anaSayfa() {
    temizle('ana-sayfa', '');
    var okunan = P.bolumler.filter(function (b) { return D.okunan[b.id]; }).length, s = D.son && bul(D.son.b), hedef = s || P.bolumler[0];
    var html = '<section class="karsilama"><h1>PyFoni</h1><p class="alt-baslik">Python\'u Ritimle ve Somut Analojilerle Keşfet</p>' +
      '<p class="giris">On dokuz bölüm, üç ek. Her konu önce bir hikâyeyle başlar, sonra şemaya, adım adım çalışan koda ve kısa sorulara geçer.</p>' +
      '<div class="dg-sira"><a class="dg ana buyuk" href="#/bolum/' + hedef.id + (s && D.son.k ? '/' + D.son.k : '') + '">' + (s ? 'Kaldığın yerden sür: ' + bNo(hedef) : 'Bölüm 1 ile başla') + '</a><a class="dg buyuk" href="#/kartlar">Kartlarla tekrar et</a></div>' + dalga() +
      '<p class="dalga-not">' + (okunan ? okunan + ' / ' + P.bolumler.length + ' bölüm okundu. ' : '') + 'Her çubuk bir bölüm: uzunluğu alt başlık sayısını gösterir, okudukça dolar.</p></section>';
    html += '<section class="isinma" id="isinma"></section>';
    html += '<section class="icindekiler"><h2>İçindekiler</h2>' + P.gruplar.map(function (g) {
      return '<div class="grup"><div class="grup-bas"><h3>' + g.ad + '</h3><p>' + g.aciklama + '</p></div><ol>' + P.bolumler.filter(function (b) { return b.grup === g.id; }).map(function (b) {
        return '<li><a href="#/bolum/' + b.id + '"><span class="no">' + b.no + '</span><span><b>' + esc(b.baslik) + '</b><em>' + esc(b.ozlu) + '</em></span>' + (D.okunan[b.id] ? '<span class="okundu">' + ik('tik') + '<span class="gizli">okundu</span></span>' : '<span class="dk">' + b.dk + ' dk</span>') + '</a></li>';
      }).join('') + '</ol></div>';
    }).join('') + '</section>';
    html += '<section class="kaynak" id="kaynak"><h2>Kaynak ve lisans</h2><p>PyFoni, Allen B. Downey\'nin <em>Think Python: How to Think Like a Computer Scientist</em> (sürüm 2.0.18, Green Tea Press, 2012) kitabının bölüm yapısını izleyen, Türkçe ve Python 3\'e göre yeniden yazılmış bir uyarlamadır. Kitap Creative Commons Atıf-GayriTicari 3.0 lisansıyla yayımlanmıştır (creativecommons.org/licenses/by-nc/3.0). Bu uyarlama da ticari amaçla kullanılamaz. Analojiler, şemalar, sorular ve simülasyonlar PyFoni için hazırlandı.</p><p>İlerlemen yalnızca bu tarayıcıda saklanır.</p><button type="button" class="dg" id="sifirla">İlerlemeyi sıfırla</button></section>';
    ana.innerHTML = html; isinma();
    $('#sifirla').addEventListener('click', function () {
      if (!this.dataset.emin) { this.dataset.emin = '1'; this.textContent = 'Emin misin? Hepsi silinecek'; this.classList.add('tehlike'); return; }
      var t = D.tema; D = { okunan: {}, quiz: {}, alis: {}, kart: {}, yer: [], deste: {}, son: null, tema: t }; kaydet(); menuDurum(); anaSayfa(); bildir('İlerleme sıfırlandı'); window.scrollTo(0, 0);
    });
  }
  function isinma() {
    var kap = $('#isinma'), oku = P.bolumler.filter(function (b) { return D.okunan[b.id]; }), h_ = oku.length ? oku : P.bolumler.slice(0, 3);
    var b = h_[Math.floor(Math.random() * h_.length)], k = b.kart[Math.floor(Math.random() * b.kart.length)];
    kap.innerHTML = '<h2>Isınma sorusu</h2><div class="isinma-soru">' + k[0] + '</div><div class="isinma-cevap" hidden>' + k[1] + '<p class="soluk"><a href="#/bolum/' + b.id + '">' + bNo(b) + ': ' + esc(b.baslik) + '</a></p></div><div class="dg-sira"><button type="button" class="dg ana">Cevabı göster</button><button type="button" class="dg">Başka soru</button></div>';
    var d = $$('button', kap); canlandir(kap, b);
    d = $$('.dg-sira > button', kap);
    d[0].addEventListener('click', function () { $('.isinma-cevap', kap).hidden = false; d[0].disabled = true; }); d[1].addEventListener('click', isinma);
  }
  function bolumSayfa(b, hedef) {
    temizle('bolum-sayfa', bNo(b) + ': ' + b.baslik);
    var no = b.no, ek = /^[A-C]$/.test(no), sira = P.bolumler.indexOf(b), bol = [];
    var par = [{ id: 'ozet', b: 'Özet kartı' }, { id: 'quiz', b: 'Kendini yokla' }, { id: 'terimler', b: (b.sozlukNo ? b.sozlukNo + ' ' : '') + 'Sözlük' }, { id: 'alistirmalar', b: (b.alisNo ? b.alisNo + ' ' : '') + 'Alıştırmalar' }];
    var ust = h('header', { 'class': 'b-ust' }, [h('p', { 'class': 'b-no', text: bNo(b) }), h('div', { 'class': 'b-bas' }, [h('h1', { text: b.baslik }), yerDg('bolum/' + b.id, bNo(b) + ': ' + b.baslik)]), h('p', { 'class': 'b-en', lang: 'en', text: b.en }), h('p', { 'class': 'b-ozlu', text: b.ozlu })]);
    var toc = '<details class="toc"' + (window.innerWidth >= 1280 ? ' open' : '') + '><summary>Bu bölümde</summary><ol>' + b.bolumler.map(function (s) { return '<li><a href="#/bolum/' + b.id + '/' + s.id + '" data-t="' + s.id + '"><span>' + s.no + '</span>' + s.b + '</a></li>'; }).join('') + par.map(function (s) { return '<li class="ara"><a href="#/bolum/' + b.id + '/' + s.id + '" data-t="' + s.id + '">' + s.b + '</a></li>'; }).join('') + '</ol></details>';
    var g = h('div', { 'class': 'okuma' }); g.appendChild(ust); g.appendChild(h('div', { 'class': 'yazi giris-yazi', html: b.giris }));
    b.bolumler.forEach(function (s) {
      var e = h('section', { 'class': 'yazi', id: s.id });
      e.appendChild(h('div', { 'class': 's-bas' }, [h('h2', { html: '<span class="s-no">' + s.no + '</span> ' + esc(s.b) + (katla(s.en) !== katla(s.b) ? ' <small lang="en">' + esc(s.en) + '</small>' : '') }), yerDg('bolum/' + b.id + '/' + s.id, s.no + ' ' + s.b)]));
      e.appendChild(h('div', { html: s.h })); g.appendChild(e);
    });
    g.appendChild(h('section', { 'class': 'yazi ozet-kart', id: 'ozet', html: '<h2>Özet kartı</h2>' + b.ozet }));
    var q = h('section', { 'class': 'yazi', id: 'quiz', html: '<h2>Kendini yokla</h2>' }); quizKur(b, q); g.appendChild(q);
    g.appendChild(h('section', { 'class': 'yazi', id: 'terimler', html: '<h2>' + (b.sozlukNo ? '<span class="s-no">' + b.sozlukNo + '</span> ' : '') + 'Sözlük</h2>' + terimler(b.sozluk) }));
    var a = h('section', { 'class': 'yazi', id: 'alistirmalar', html: '<h2>' + (b.alisNo ? '<span class="s-no">' + b.alisNo + '</span> ' : '') + 'Alıştırmalar</h2><p class="soluk">' + (ek && no !== 'B' ? 'Bu alıştırmalar PyFoni için yazıldı.' : 'Kitaptan seçildi ve Python 3\'e uyarlandı; numaralar kitaptakilerle aynı.') + ' Önce kendin dene, sonra ipucuna, en son çözüme bak.</p>' }); alisKur(b, a); g.appendChild(a);
    var bit = h('button', { type: 'button', 'class': 'dg ana buyuk', onclick: function () { if (D.okunan[b.id]) delete D.okunan[b.id]; else { D.okunan[b.id] = 1; bildir('Bölüm okundu olarak işaretlendi'); } kaydet(); bg(); menuDurum(); } });
    function bg() { bit.innerHTML = D.okunan[b.id] ? ik('tik') + '<span>Okundu (geri al)</span>' : '<span>Bölümü okudum</span>'; bit.classList.toggle('ana', !D.okunan[b.id]); } bg();
    g.appendChild(h('div', { 'class': 'b-son' }, [bit, h('a', { 'class': 'dg buyuk', href: '#/kartlar/' + b.id, text: 'Bu bölümün kartları' })]));
    var on = P.bolumler[sira - 1], so = P.bolumler[sira + 1];
    g.appendChild(h('nav', { 'class': 'b-gez', 'aria-label': 'Bölümler arası', html: (on ? '<a href="#/bolum/' + on.id + '"><small>Önceki</small>' + esc(on.baslik) + '</a>' : '<span></span>') + (so ? '<a class="sag" href="#/bolum/' + so.id + '"><small>Sonraki</small>' + esc(so.baslik) + '</a>' : '') }));
    ana.innerHTML = toc; ana.appendChild(g); canlandir(g, b);
    $$('.toc a', ana).forEach(function (x) { x.addEventListener('click', function () { if (window.innerWidth < 1280) $('.toc', ana).open = false; }); });
    D.son = { b: b.id, k: hedef || null }; kaydet(); gozle(b);
  }
  var gz;
  function gozle(b) {
    if (gz) gz.disconnect(); if (!('IntersectionObserver' in window)) return;
    gz = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; $$('.toc a', ana).forEach(function (a) { a.classList.toggle('simdi', a.dataset.t === e.target.id); }); if (/^\w+-\d+$/.test(e.target.id)) { D.son = { b: b.id, k: e.target.id }; kaydet(); } }); }, { rootMargin: '-80px 0px -70% 0px' });
    $$('section.yazi', ana).forEach(function (s) { gz.observe(s); });
  }
  function terimler(t) { return '<dl class="terimler">' + t.map(function (x) { return '<div><dt>' + x[0] + ' <small lang="en">' + esc(x[1]) + '</small></dt><dd>' + x[2] + '</dd></div>'; }).join('') + '</dl>'; }
  function secici(id, deger, ilk) { return '<select id="' + id + '">' + '<option value="hepsi">' + ilk + '</option>' + P.bolumler.map(function (b) { return '<option value="' + b.id + '"' + (b.id === deger ? ' selected' : '') + '>' + b.no + '. ' + esc(b.baslik) + '</option>'; }).join('') + '</select>'; }
  function sozlukSayfa() {
    temizle('dar-sayfa', 'Sözlük'); var hep = [];
    P.bolumler.forEach(function (b) { b.sozluk.forEach(function (x) { hep.push([duzYazi(x[0]), x[1], x[2], b, x[0]]); }); });
    hep.sort(function (a, b) { return a[0].localeCompare(b[0], 'tr'); });
    ana.innerHTML = '<h1>Sözlük</h1><p class="sayfa-giris">Kitaptaki bütün terimler, Türkçe ve İngilizce adlarıyla.</p><input type="search" id="sozAra" placeholder="Terim ara: liste, scope, demet…" aria-label="Terim ara"><div id="sozListe"></div>';
    function ciz(q) { q = katla(q.trim()); var r = hep.filter(function (x) { return !q || katla(x[0] + ' ' + x[1]).indexOf(q) >= 0; }); $('#sozListe').innerHTML = r.length ? '<dl class="terimler">' + r.map(function (x) { return '<div><dt>' + x[4] + ' <small lang="en">' + esc(x[1]) + '</small></dt><dd>' + x[2] + ' <a href="#/bolum/' + x[3].id + '/terimler">' + bNo(x[3]) + '</a></dd></div>'; }).join('') + '</dl>' : '<p class="bos-not">Bu adla bir terim yok. İngilizcesini ya da daha kısa bir parçasını dene.</p>'; }
    ciz(''); $('#sozAra').addEventListener('input', function () { ciz(this.value); });
  }
  function ozetSayfa(id) {
    temizle('dar-sayfa', 'Özetler');
    ana.innerHTML = '<h1>Özetler</h1><p class="sayfa-giris">Bütün bölümlerin özet kartları tek sayfada. Bir konuya dönmeden önce hızlıca göz gezdir.</p>' + secici('ozSec', id, 'Bütün bölümler') + '<div id="ozListe"></div>';
    function ciz(v) { var l = $('#ozListe'); l.innerHTML = P.bolumler.filter(function (b) { return v === 'hepsi' || b.id === v; }).map(function (b) { return '<section class="yazi ozet-kart"><h2><span class="s-no">' + b.no + '</span> <a href="#/bolum/' + b.id + '">' + esc(b.baslik) + '</a></h2>' + b.ozet + '</section>'; }).join(''); canlandir(l, {}); }
    ciz(id && bul(id) ? id : 'hepsi'); $('#ozSec').addEventListener('change', function () { ciz(this.value); });
  }
  function atolyeSayfa() {
    temizle('dar-sayfa', 'Atölye');
    ana.innerHTML = '<h1>Atölye</h1><p class="sayfa-giris">Bütün adım adım izleyiciler ve simülasyonlar. Bir kavramı elinle kurcalamak istediğinde buradan başla.</p>' + P.bolumler.map(function (b) {
      var d = document.createElement('div'), l = ''; d.innerHTML = b.giris + b.bolumler.map(function (s) { return s.h; }).join('');
      $$('[data-iz],[data-sim]', d).forEach(function (e) { l += '<li><a href="#/bolum/' + b.id + '/' + e.id + '"><b>' + esc(e.dataset.sim ? e.dataset.baslik : b.iz[e.dataset.iz].b) + '</b><small>' + (e.dataset.sim ? 'Simülasyon' : b.iz[e.dataset.iz].adim.length + ' adımlık izleyici') + '</small></a></li>'; });
      return l ? '<section class="atolye"><h2><span class="s-no">' + b.no + '</span> ' + esc(b.baslik) + '</h2><ul>' + l + '</ul></section>' : '';
    }).join('');
  }
  function yerSayfa() {
    temizle('dar-sayfa', 'Yer imleri');
    ana.innerHTML = '<h1>Yer imleri</h1>' + (D.yer.length ? '<ul class="yer-liste">' + D.yer.map(function (y, i) { return '<li><a href="#/' + esc(y[0]) + '">' + esc(y[1]) + '</a><button type="button" class="dg" data-i="' + i + '">Kaldır</button></li>'; }).join('') + '</ul>' : '<p class="bos-not">Henüz yer imin yok. Bölüm başlıklarının yanındaki kurdele simgesine dokunarak ekleyebilirsin.</p>');
    $$('[data-i]', ana).forEach(function (d) { d.addEventListener('click', function () { D.yer.splice(+d.dataset.i, 1); kaydet(); yerSayfa(); }); });
  }

  /* ---------- bilgi kartları ---------- */
  function kartHavuzu(filtre, terim) {
    var o = [];
    P.bolumler.forEach(function (b) {
      if (filtre !== 'hepsi' && b.id !== filtre) return;
      b.kart.forEach(function (k, i) { o.push({ id: b.id + ':k' + i, s: k[0], c: k[1], b: b }); });
      if (terim) b.sozluk.forEach(function (k, i) { o.push({ id: b.id + ':s' + i, s: '<p><strong>' + k[0] + '</strong> <small lang="en">' + esc(k[1]) + '</small> ne demek?</p>', c: '<p>' + k[2] + '</p>', b: b }); });
    });
    return o;
  }
  function karistir(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function kartSayfa(id) {
    temizle('kart-sayfa', 'Kartlarla tekrar');
    var A = D.deste.ayar || {}, filtre = id && bul(id) ? id : (A.f || 'hepsi'), terim = !!A.t; if (filtre !== 'hepsi' && !bul(filtre)) filtre = 'hepsi';
    ana.innerHTML = '<h1>Kartlarla tekrar</h1><div class="kart-ayar"><label for="kSec">Konu</label>' + secici('kSec', filtre, 'Tüm konular') + '<label class="yaptim"><input type="checkbox" id="kTerim"' + (terim ? ' checked' : '') + '> Sözlük terimlerini de sor</label></div><div class="kart-ilerleme"><div class="cizgi"><i></i></div><p id="kSayi" aria-live="polite"></p></div><div id="kAlan"></div>';
    var havuz, hr, kuyruk, acik = false;
    function anahtar() { return filtre + (terim ? '+' : ''); }
    function kur(bastan) {
      havuz = kartHavuzu(filtre, terim); hr = {}; havuz.forEach(function (k) { hr[k.id] = k; });
      if (bastan) havuz.forEach(function (k) { delete D.kart[k.id]; });
      var kay = D.deste[anahtar()], kalan = havuz.filter(function (k) { return D.kart[k.id] !== 'bildim'; }).map(function (k) { return k.id; });
      if (kay && !bastan) { kuyruk = kay.filter(function (x) { return hr[x] && kalan.indexOf(x) >= 0; }); var ek = kalan.filter(function (x) { return kuyruk.indexOf(x) < 0; }); kuyruk = kuyruk.concat(karistir(ek)); } else kuyruk = karistir(kalan);
      D.deste.ayar = { f: filtre, t: terim }; sakla(); ciz();
    }
    function sakla() { D.deste[anahtar()] = kuyruk; kaydet(); }
    function ciz() {
      acik = false; var al = $('#kAlan'), t = havuz.length, bilinen = t - kuyruk.length;
      $('.cizgi i').style.width = (t ? 100 * bilinen / t : 0) + '%'; $('#kSayi').textContent = bilinen + ' kart bildin, ' + kuyruk.length + ' kart kaldı'; al.innerHTML = '';
      if (!kuyruk.length) { al.appendChild(h('div', { 'class': 'kart bitti-kart' }, [h('h2', { text: 'Deste bitti' }), h('p', { text: 'Bu destedeki ' + t + ' kartın hepsini bildin. Birkaç gün sonra yeniden sormak, akılda kalmasını sağlar.' }), h('button', { type: 'button', 'class': 'dg ana buyuk', text: 'Desteyi baştan sor', onclick: function () { kur(true); } })])); return; }
      var k = hr[kuyruk[0]], cev = h('div', { 'class': 'kart-cevap', html: k.c, hidden: true });
      var bg = h('button', { type: 'button', 'class': 'dg ana buyuk', id: 'kGoster', text: 'Cevabı Göster', onclick: goster });
      var iki = h('div', { 'class': 'kart-iki', hidden: true }, [h('button', { type: 'button', 'class': 'dg buyuk tekrar', id: 'kTekrar', text: 'Tekrar Sor', onclick: tekrar }), h('button', { type: 'button', 'class': 'dg buyuk bildim', id: 'kBildim', text: 'Bildim', onclick: bildim })]);
      var kart = h('article', { 'class': 'kart', 'aria-label': 'Bilgi kartı' }, [h('p', { 'class': 'kart-yer' }, h('a', { href: '#/bolum/' + k.b.id, text: bNo(k.b) + ': ' + k.b.baslik })), h('div', { 'class': 'kart-soru', html: k.s }), cev, h('div', { 'class': 'kart-dg' }, [bg, iki])]);
      kart.addEventListener('click', function (e) { if (!acik && !e.target.closest('a,button,pre')) goster(); });
      al.appendChild(kart); canlandir(kart, k.b);
      function goster() { if (acik) return; acik = true; cev.hidden = false; bg.hidden = true; iki.hidden = false; $('#kBildim').focus({ preventScroll: true }); }
    }
    function tekrar() { var x = kuyruk.shift(); kuyruk.push(x); D.kart[x] = 'tekrar'; sakla(); ciz(); $('#kGoster').focus({ preventScroll: true }); basaDon(); }
    function bildim() { var x = kuyruk.shift(); D.kart[x] = 'bildim'; sakla(); ciz(); var g = $('#kGoster'); g && g.focus({ preventScroll: true }); basaDon(); }
    function basaDon() { var r = $('#kAlan').getBoundingClientRect(); if (r.top < 60) window.scrollBy(0, r.top - 76); }
    $('#kSec').addEventListener('change', function () { filtre = this.value; kur(); }); $('#kTerim').addEventListener('change', function () { terim = this.checked; kur(); });
    kur();
  }

  /* ---------- arama ---------- */
  var dizin = null;
  function dizinKur() {
    dizin = [];
    function ekle(b, ad, yol, metin, p) { dizin.push({ b: b, ad: ad, yol: yol, m: metin, km: katla(metin), ka: katla(ad), p: p }); }
    P.bolumler.forEach(function (b) {
      ekle(b, b.baslik, 'bolum/' + b.id, b.en + ' ' + duzYazi(b.giris), 3);
      b.bolumler.forEach(function (s) { ekle(b, s.no + ' ' + s.b, 'bolum/' + b.id + '/' + s.id, s.en + '. ' + duzYazi(s.h) + ' ' + (s.h.match(/data-iz="([^"]+)"/g) || []).map(function (x) { var v = b.iz[x.slice(9, -1)]; return v.b + ' ' + v.kod; }).join(' '), 2); });
      ekle(b, 'Özet kartı', 'bolum/' + b.id + '/ozet', duzYazi(b.ozet), 1);
      b.sozluk.forEach(function (t) { ekle(b, duzYazi(t[0]) + ' (' + t[1] + ')', 'bolum/' + b.id + '/terimler', duzYazi(t[2]), 2); });
      b.alis.forEach(function (a) { ekle(b, 'Alıştırma ' + a.no + ': ' + duzYazi(a.b), 'bolum/' + b.id + '/alistirmalar', duzYazi(a.m), 1); });
    });
  }
  function isaretle(m, q) { var k = katla(m), o = '', i = 0, j; while ((j = k.indexOf(q, i)) >= 0) { o += esc(m.slice(i, j)) + '<mark>' + esc(m.slice(j, j + q.length)) + '</mark>'; i = j + q.length; } return o + esc(m.slice(i)); }
  function ara(q) {
    if (!dizin) dizinKur(); var r = $('#araSonuc'); q = katla(q.trim().replace(/\s+/g, ' '));
    if (q.length < 2) { r.innerHTML = '<p class="bos-not">En az iki harf yaz. Türkçe harf kullanmasan da olur: “ozyineleme” yazınca “özyineleme” çıkar.</p>'; return; }
    var ks = q.split(' '), b = [];
    dizin.forEach(function (d) { var hep = ks.every(function (k) { return d.ka.indexOf(k) >= 0 || d.km.indexOf(k) >= 0; }); if (!hep) return; var p = d.p + (d.ka.indexOf(q) >= 0 ? 20 : 0) + (d.ka.replace(/^[\da-c.]+ /, '').indexOf(q) === 0 ? 10 : 0) + (d.km.indexOf(q) >= 0 ? 5 : 0) + ks.filter(function (k) { return d.ka.indexOf(k) >= 0; }).length * 3; b.push([p, d]); });
    b.sort(function (x, y) { return y[0] - x[0]; });
    r.innerHTML = b.length ? '<p class="soluk">' + b.length + ' sonuç</p><ul>' + b.slice(0, 40).map(function (x) { var d = x[1], i = d.km.indexOf(q), k = q; if (i < 0) { k = ks.filter(function (z) { return d.km.indexOf(z) >= 0; })[0] || ''; i = k ? d.km.indexOf(k) : 0; } var bs = Math.max(0, i - 50), p = (bs ? '…' : '') + d.m.slice(bs, bs + 150) + (d.m.length > bs + 150 ? '…' : ''); return '<li><a href="#/' + d.yol + '"><small>' + bNo(d.b) + ': ' + esc(d.b.baslik) + '</small><b>' + isaretle(d.ad, ks[0]) + '</b><span>' + (k ? isaretle(p, k) : esc(p)) + '</span></a></li>'; }).join('') + '</ul>' : '<p class="bos-not">Sonuç yok. Daha kısa bir kelime ya da İngilizce karşılığını dene.</p>';
  }
  var araOnce;
  function araAc(ac) { var a = $('#arama'); if (ac === !a.hidden) return; a.hidden = !ac; document.body.classList.toggle('kilit', ac); if (ac) { araOnce = document.activeElement; $('#araGiris').focus(); $('#araGiris').select(); ara($('#araGiris').value); } else if (araOnce && document.body.contains(araOnce)) araOnce.focus({ preventScroll: true }); }

  /* ---------- tema ---------- */
  function tema(t) { document.documentElement.setAttribute('data-tema', t); $('meta[name=theme-color]').content = t === 'koyu' ? '#211D19' : '#FBF6EA'; var d = $('#temaDg'); d.innerHTML = ik(t === 'koyu' ? 'gunes' : 'ay'); d.setAttribute('aria-label', t === 'koyu' ? 'Açık temaya geç' : 'Koyu temaya geç'); }

  /* ---------- yönlendirme ---------- */
  var acikB = null;
  function yonlendir() {
    var y = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'), s = y[0] || 'ana'; menuAc(false); araAc(false);
    if (location.hash && location.hash.slice(0, 2) !== '#/') { return; }
    $$('[data-yol]').forEach(function (a) { a.classList.toggle('simdi', a.dataset.yol === s); a.dataset.yol === s ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    $$('[data-b]', menu).forEach(function (a) { var e = s === 'bolum' && a.dataset.b === y[1]; a.classList.toggle('simdi', e); e ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (e && a.scrollIntoView && window.innerWidth > 900) { var r = a.offsetTop; if (r < menu.scrollTop || r > menu.scrollTop + menu.clientHeight - 60) menu.scrollTop = r - 120; } });
    if (s === 'bolum' && bul(y[1])) {
      var b = bul(y[1]); if (acikB !== b.id) { bolumSayfa(b, y[2]); acikB = b.id; if (!y[2]) window.scrollTo(0, 0); }
      if (y[2]) { var e = document.getElementById(y[2]); if (e) { e.scrollIntoView(); requestAnimationFrame(function () { e.scrollIntoView(); }); } } else window.scrollTo(0, 0);
      return;
    }
    acikB = null; if (gz) gz.disconnect();
    ({ kartlar: kartSayfa, ozetler: ozetSayfa, atolye: atolyeSayfa, sozluk: sozlukSayfa, 'yer-imleri': yerSayfa }[s] || anaSayfa)(y[1]); window.scrollTo(0, 0);
  }

  /* ---------- başlat ---------- */
  P.bolumler.sort(function (a, b) { function s(x) { return /^\d+$/.test(x.no) ? +x.no : 100 + x.no.charCodeAt(0); } return s(a) - s(b); });
  $('#menuDg').innerHTML = ik('menu'); $('.ara-ik').innerHTML = ik('ara'); tema(D.tema || document.documentElement.getAttribute('data-tema') || 'acik'); menuKur();
  $('#menuDg').addEventListener('click', function () { menuAc(!menu.classList.contains('acik')); }); ortu.addEventListener('click', function () { menuAc(false); });
  $('#temaDg').addEventListener('click', function () { D.tema = document.documentElement.getAttribute('data-tema') === 'koyu' ? 'acik' : 'koyu'; kaydet(); tema(D.tema); });
  $('#araDg').addEventListener('click', function () { araAc(true); }); $('#araKapat').addEventListener('click', function () { araAc(false); });
  $('#arama').addEventListener('click', function (e) { if (e.target === this) araAc(false); if (e.target.closest('a')) araAc(false); });
  $('#araGiris').addEventListener('input', function () { ara(this.value); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { araAc(false); menuAc(false); }
    if (e.key === 'Tab' && !$('#arama').hidden) { var f = $$('input,button,a', $('#arama')), i = f[0], s = f[f.length - 1]; if (e.shiftKey && document.activeElement === i) { s.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === s) { i.focus(); e.preventDefault(); } }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); araAc(true); }
  });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) yonlendir(); });
  $('.atla').addEventListener('click', function (e) { e.preventDefault(); ana.focus(); });
  window.addEventListener('hashchange', yonlendir); yonlendir();
})();
