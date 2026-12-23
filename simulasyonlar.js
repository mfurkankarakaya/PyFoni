/* PyFoni simülasyonları. Her biri (kap, araçlar) alır ve kendini kurar. */
(function () {
  'use strict';
  var S = window.PYFONI.simulasyonlar;
  function kaydirici(h, ad, min, max, deger, adim, f) {
    var o = h('output', { text: String(deger) });
    var g = h('input', { type: 'range', min: min, max: max, value: deger, step: adim || 1, 'aria-label': ad, oninput: function () { o.textContent = this.value; f(+this.value); } });
    var k = h('label', { 'class': 'kay' }, [h('span', {}, [ad + ' ', o]), g]); k.ayarla = function (v) { g.value = v; o.textContent = v; }; return k;
  }
  function secenekler(h, ad, liste, deger, f) {
    var k = h('div', { 'class': 'bolmeli', role: 'group', 'aria-label': ad });
    liste.forEach(function (l) { k.appendChild(h('button', { type: 'button', 'aria-pressed': String(l[0] === deger), text: l[1], onclick: function () { Array.prototype.forEach.call(k.children, function (c) { c.setAttribute('aria-pressed', 'false'); }); this.setAttribute('aria-pressed', 'true'); f(l[0]); } })); });
    return k;
  }
  function dg(h, ad, f, c) { return h('button', { type: 'button', 'class': 'dg ' + (c || ''), text: ad, onclick: f }); }
  function bin(n) { return Math.round(n).toLocaleString('tr-TR'); }
  function py(renk, k) { return '<pre class="kod mini"><code>' + renk(k) + '</code></pre>'; }

  /* Bölüm 1 */
  S.cevirmen = function (el, A) {
    var h = A.h, sat = ["print('su koy')", "print('kaynat')", "print('demle')"], cik = ['su koy', 'kaynat', 'demle'];
    var plan = [['Kaynak kodda üç satır var. İkisi de aynı işi yapacak, sırası farklı.', 0, 0, 0, 0]];
    for (var i = 1; i <= 3; i++) plan.push(['Yorumlayıcı ' + i + '. satırı çevirdi ve hemen çalıştırdı. Derleyici de çeviriyor ama henüz hiçbir şey çalışmadı.', i, i, i, 0]);
    for (i = 1; i <= 3; i++) plan.push([i === 1 ? 'Yorumlayıcının işi bitti. Derleyici çeviriyi tamamladı; hazır programı şimdi çalıştırıyor.' : 'Hazır program çalışıyor: artık çeviri yok, yalnızca yürütme.', 3, 3, 3, i]);
    plan.push(['İkinci kez çalıştırınca fark ortaya çıkar: yorumlayıcı baştan çevirir, derlenmiş program çeviriyi atlar.', 3, 3, 3, 3]);
    var n = 0, not = h('p', { 'class': 'iz-not', 'aria-live': 'polite' }), iki = h('div', { 'class': 'iki-sut' });
    var g = dg(h, 'Geri', function () { git(n - 1); }), l = dg(h, 'İleri', function () { git(n + 1); }, 'ana');
    function git(k) {
      n = Math.max(0, Math.min(plan.length - 1, k)); var p = plan[n]; not.textContent = p[0]; g.disabled = !n; l.disabled = n === plan.length - 1;
      function sut(ad, cev, cal) { return '<div class="panel"><b>' + ad + '</b>' + sat.map(function (s, i) { return '<div class="cv ' + (i < cal ? 'cal' : i < cev ? 'cev' : '') + '"><code>' + A.esc(s) + '</code><span>' + (i < cal ? 'çalıştı' : i < cev ? 'çevrildi' : 'bekliyor') + '</span></div>'; }).join('') + '<pre class="ekran">' + (cal ? cik.slice(0, cal).join('\n') : ' ') + '</pre></div>'; }
      iki.innerHTML = sut('Yorumlayıcı', p[1], p[2]) + sut('Derleyici', p[3], p[4]);
    }
    el.appendChild(iki); el.appendChild(not); el.appendChild(h('div', { 'class': 'dg-sira' }, [g, l])); git(0);
  };

  /* Bölüm 4 */
  S.kaplumbaga = function (el, A) {
    var h = A.h, D = { s: 'cokgen', n: 5, u: 70, a: 72 }, cizim = h('div', { 'class': 'tuval' }), kod = h('div'), kn, ku, ka;
    function yol(p) {
      var x = 0, y = 0, b = 0, s = [[0, 0]], N = 0;
      p(function (d) { if (N++ > 4000) return; x += d * Math.cos(b * Math.PI / 180); y -= d * Math.sin(b * Math.PI / 180); s.push([x, y]); }, function (a) { b += a; });
      return { s: s, b: b };
    }
    var sekil = {
      cokgen: function (fd, lt) { for (var i = 0; i < D.n; i++) { fd(D.u); lt(360 / D.n); } },
      yildiz: function (fd, lt) { for (var i = 0; i < D.n; i++) { fd(D.u); lt(D.a); } },
      cicek: function (fd, lt) { for (var i = 0; i < D.n; i++) { for (var k = 0; k < 2; k++) { var m = 12; for (var j = 0; j < m; j++) { fd(D.u / 6); lt(D.a / m); } lt(180 - D.a); } lt(360 / D.n); } },
      koch: function (fd, lt) { function k(x, d) { if (!d) return fd(x); k(x / 3, d - 1); lt(60); k(x / 3, d - 1); lt(-120); k(x / 3, d - 1); lt(60); k(x / 3, d - 1); } for (var i = 0; i < 3; i++) { k(D.u * 3, Math.min(5, D.n - 1)); lt(-120); } }
    };
    var kodlar = {
      cokgen: function () { return 'for i in range(' + D.n + '):\n    bob.fd(' + D.u + ')\n    bob.lt(360 / ' + D.n + ')'; },
      yildiz: function () { return 'for i in range(' + D.n + '):\n    bob.fd(' + D.u + ')\n    bob.lt(' + D.a + ')'; },
      cicek: function () { return 'for i in range(' + D.n + '):\n    yaprak(bob, aci=' + D.a + ')\n    bob.lt(360 / ' + D.n + ')'; },
      koch: function () { return 'for i in range(3):\n    koch(bob, ' + D.u * 3 + ')    # derinlik ' + Math.min(5, D.n - 1) + '\n    bob.rt(120)'; }
    };
    function ciz(anim) {
      var r = yol(sekil[D.s]), xs = r.s.map(function (p) { return p[0]; }), ys = r.s.map(function (p) { return p[1]; });
      var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), k = Math.max(x1 - x0, y1 - y0, 40), p = k * .1, e = r.s[r.s.length - 1], b = k / 22;
      cizim.innerHTML = '<svg viewBox="' + [x0 - p - (k - (x1 - x0)) / 2, y0 - p - (k - (y1 - y0)) / 2, k + 2 * p, k + 2 * p].join(' ') + '" role="img" aria-label="Kaplumbağanın çizdiği şekil"><path class="kap-iz' + (anim ? ' ciziliyor' : '') + '" pathLength="1000" vector-effect="non-scaling-stroke" d="M' + r.s.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + '"/><g transform="translate(' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + ') rotate(' + (-r.b) + ') scale(' + b / 10 + ')"><ellipse class="kb" rx="9" ry="7"/><circle class="kb" cx="12" r="3.5"/></g></svg>';
      kod.innerHTML = py(A.renk, kodlar[D.s]());
      ka.hidden = D.s === 'cokgen' || D.s === 'koch';
    }
    var kum = h('div', { 'class': 'kumanda' }, [
      secenekler(h, 'Şekil', [['cokgen', 'Çokgen'], ['yildiz', 'Serbest açı'], ['cicek', 'Çiçek'], ['koch', 'Kar tanesi']], 'cokgen', function (v) { D.s = v; if (v === 'yildiz') { D.n = 5; D.a = 144; } if (v === 'cicek') { D.n = 7; D.a = 60; } if (v === 'koch') D.n = 4; if (v === 'cokgen') D.n = 5; kn.ayarla(D.n); ka.ayarla(D.a); ciz(true); }),
      kn = kaydirici(h, 'n (tekrar)', 1, 36, D.n, 1, function (v) { D.n = v; ciz(); }), ku = kaydirici(h, 'uzunluk', 10, 120, D.u, 5, function (v) { D.u = v; ciz(); }),
      ka = kaydirici(h, 'açı', 5, 175, D.a, 1, function (v) { D.a = v; ciz(); }), dg(h, 'Baştan çiz', function () { ciz(true); })]);
    el.appendChild(h('div', { 'class': 'iki-sut' }, [cizim, h('div', {}, [kum, kod])])); ciz();
    el.appendChild(h('p', { 'class': 'soluk', text: 'Çokgende n değerini 30\'un üstüne çıkar: çember, çok kenarlı bir çokgendir. Serbest açıda 144 dereceyi 145 yap.' }));
  };

  /* Bölüm 5 */
  S.kosul = function (el, A) {
    var h = A.h, x = 3, y = 7, k = h('div', { 'class': 'dallar' });
    function ciz() {
      var L = [['if x < y:', x < y, "print('x, y den küçük')"], ['elif x > y:', x > y, "print('x, y den büyük')"], ['else:', true, "print('x ile y eşit')"]], bitti = false;
      k.innerHTML = L.map(function (l) { var d = bitti ? 'gecildi' : l[1] ? 'yandi' : 'hayir', m = bitti ? 'bakılmadı' : l[0] === 'else:' ? 'hiçbiri tutmadı' : x + (l[0].indexOf('<') > 0 ? ' < ' : ' > ') + y + ' → ' + (l[1] ? 'True' : 'False'); if (l[1]) bitti = true; return '<div class="dal ' + d + '"><code>' + A.renk(l[0]) + '</code><span>' + m + '</span><code class="ici">    ' + A.renk(l[2]) + '</code></div>'; }).join('');
    }
    el.appendChild(h('div', { 'class': 'kumanda yan' }, [kaydirici(h, 'x', 0, 10, x, 1, function (v) { x = v; ciz(); }), kaydirici(h, 'y', 0, 10, y, 1, function (v) { y = v; ciz(); })])); el.appendChild(k); ciz();
  };

  /* Bölüm 7 */
  S.newton = function (el, A) {
    var h = A.h, a = 2, x0 = 10, t, tablo = h('div'), cizgi = h('div');
    function bas() { t = [x0]; ciz(); }
    function ciz() {
      var g = Math.sqrt(a), mx = Math.max(x0, g * 1.3, g + 1);
      cizgi.innerHTML = '<svg class="sema" viewBox="0 0 320 58" style="max-width:520px" role="img" aria-label="Tahminlerin sayı doğrusu"><path class="ok" d="M10 34h300"/><path class="ok yesil" d="M' + (10 + 300 * g / mx) + ' 14v28"/><text class="s-sol" x="' + Math.min(250, 10 + 300 * g / mx) + '" y="55">√' + a + '</text>' + t.map(function (x, i) { return '<circle cx="' + (10 + 300 * x / mx).toFixed(1) + '" cy="34" r="' + (i === t.length - 1 ? 6 : 3.5) + '" class="' + (i === t.length - 1 ? 'nk son' : 'nk') + '"/>'; }).join('') + '</svg>';
      tablo.innerHTML = '<div class="tablo-kap"><table><thead><tr><th>Adım</th><th>Tahmin</th><th>Hata</th></tr></thead><tbody>' + t.map(function (x, i) { var e = Math.abs(x - g); return '<tr><td>' + i + '</td><td>' + x.toFixed(10) + '</td><td>' + (e < 1e-15 ? '0' : e.toExponential(1)) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      b.disabled = t.length > 1 && Math.abs(t[t.length - 1] - t[t.length - 2]) < 1e-12; b.textContent = b.disabled ? 'Tahmin artık değişmiyor' : 'Tahmini iyileştir';
    }
    var b = dg(h, 'Tahmini iyileştir', function () { var x = t[t.length - 1]; t.push((x + a / x) / 2); ciz(); }, 'ana');
    el.appendChild(h('div', { 'class': 'kumanda yan' }, [kaydirici(h, 'a', 1, 100, a, 1, function (v) { a = v; bas(); }), kaydirici(h, 'ilk tahmin', 1, 100, x0, 1, function (v) { x0 = v; bas(); })]));
    el.appendChild(cizgi); el.appendChild(h('div', { 'class': 'dg-sira' }, [b, dg(h, 'Baştan', bas)])); el.appendChild(tablo); bas();
  };

  /* Bölüm 8 */
  S.dilim = function (el, A) {
    var h = A.h, s = 'darbuka', i = 1, j = 4, ad = 1, cik = h('div'), ku = h('div', { 'class': 'kumanda yan' });
    var gir = h('input', { type: 'text', value: s, maxlength: 14, 'aria-label': 'Metin', oninput: function () { s = this.value; kur(); ciz(); } });
    function kur() { var n = s.length; i = Math.max(-n, Math.min(n, i)); j = Math.max(-n, Math.min(n, j)); ku.innerHTML = ''; ku.appendChild(kaydirici(h, 'başlangıç', -n, n, i, 1, function (v) { i = v; ciz(); })); ku.appendChild(kaydirici(h, 'bitiş (hariç)', -n, n, j, 1, function (v) { j = v; ciz(); })); }
    function ciz() {
      var c = Array.from(s), n = c.length, a = i < 0 ? Math.max(0, i + n) : Math.min(i, n), b = j < 0 ? Math.max(0, j + n) : Math.min(j, n), sec = [], k;
      if (ad > 0) for (k = a; k < b; k += ad) sec.push(k); else for (k = Math.min(a, n - 1); k > b; k += ad) sec.push(k);
      cik.innerHTML = '<div class="hucreler"><div class="hucre-sira">' + c.map(function (x, q) { return '<div class="hucre' + (sec.indexOf(q) >= 0 ? ' secili' : '') + '"><small>' + q + '</small><b>' + A.esc(x) + '</b><small>' + (q - n) + '</small></div>'; }).join('') + '</div></div><p class="buyuk-kod"><code>s[' + i + ':' + j + (ad !== 1 ? ':' + ad : '') + ']</code> → <code>\'' + A.esc(sec.map(function (q) { return c[q]; }).join('')) + '\'</code></p>';
    }
    el.appendChild(h('div', { 'class': 'kumanda yan' }, [h('label', { 'class': 'kay' }, [h('span', { text: 's =' }), gir]), h('div', { 'class': 'kay' }, [h('span', { text: 'adım' }), secenekler(h, 'Adım', [[1, '1'], [2, '2'], [-1, '-1']], 1, function (v) { ad = v; ciz(); })])]));
    el.appendChild(ku); el.appendChild(cik); kur(); ciz();
    el.appendChild(h('p', { 'class': 'soluk', text: 'Adım −1 iken geriye yürünür: başlangıç bitişten büyük olmalı. 5 ile 1 arasını dene.' }));
  };

  /* Bölüm 11 */
  S.hash = function (el, A) {
    var h = A.h, R = 6, raf, not = h('p', { 'class': 'iz-not', 'aria-live': 'polite' }), g = h('div', { 'class': 'raflar' });
    function hs(k) { return Array.from(k).reduce(function (t, c) { return t + c.codePointAt(0); }, 0); }
    function sifirla() { raf = []; for (var i = 0; i < R; i++) raf.push([]); ['ud', 'ney', 'def', 'kanun'].forEach(function (k) { raf[hs(k) % R].push(k); }); }
    function ciz(r, k) { g.innerHTML = raf.map(function (x, i) { return '<div class="raf' + (i === r ? ' secili' : '') + '"><small>raf ' + i + '</small>' + x.map(function (y) { return '<code class="' + (y === k ? 'bulundu' : '') + '">' + A.esc(y) + '</code>'; }).join('') + '</div>'; }).join(''); }
    var gir = h('input', { type: 'text', value: 'zil', maxlength: 14, 'aria-label': 'Anahtar', autocapitalize: 'off' });
    function hesap(k) { return 'hash(\'' + k + '\') = ' + hs(k) + ', ' + hs(k) + ' % ' + R + ' = ' + hs(k) % R + '. '; }
    function ekle() { var k = gir.value.trim(); if (!k) return; var r = hs(k) % R; if (raf[r].indexOf(k) < 0) { raf[r].push(k); not.textContent = hesap(k) + 'Raf ' + r + ' içine kondu' + (raf[r].length > 1 ? '. Rafta başkası da var: buna çakışma denir, küçük olduğu sürece sorun değil.' : '.'); } else not.textContent = hesap(k) + 'Zaten orada.'; ciz(r, k); }
    function bul() { var k = gir.value.trim(); if (!k) return; var r = hs(k) % R, i = raf[r].indexOf(k); not.textContent = hesap(k) + 'Yalnızca raf ' + r + ' açıldı, ' + (i < 0 ? raf[r].length : i + 1) + ' anahtara bakıldı: ' + (i < 0 ? 'yok (KeyError).' : 'bulundu.'); ciz(r, k); }
    el.appendChild(h('div', { 'class': 'dg-sira' }, [gir, dg(h, 'Ekle', ekle, 'ana'), dg(h, 'Ara', bul), dg(h, 'Boşalt', function () { sifirla(); raf = raf.map(function () { return []; }); ciz(-1); not.textContent = 'Raflar boş.'; })]));
    el.appendChild(g); el.appendChild(not); sifirla(); ciz(-1); not.textContent = 'Buradaki hash, harf kodlarının toplamı. Python\'unki daha karmaşık ama fikir aynı: anahtardan raf numarası hesapla.';
  };
  S.memo = function (el, A) {
    var h = A.h, c = h('div', { 'class': 'cubuklar', 'aria-live': 'polite' });
    function ciz(n) { var f = [0, 1]; for (var i = 2; i <= n + 1; i++) f[i] = f[i - 1] + f[i - 2]; var s = 2 * f[n + 1] - 1, m = n < 2 ? 1 : 2 * n - 1; c.innerHTML = cubuk('Not tutmadan', s, s, 'kotu') + cubuk('Not tutarak', m, s, 'iyi') + '<p class="iz-not">fibonacci(' + n + ') = ' + bin(f[n]) + '. Not tutmak ' + (s / m < 2 ? 'henüz pek fark ettirmiyor.' : 'çağrı sayısını ' + bin(s / m) + ' kat azalttı.') + '</p>'; }
    function cubuk(a, v, mx, k) { return '<div class="cbk"><span>' + a + '</span><i class="' + k + '" style="width:' + Math.max(.5, 100 * v / mx) + '%"></i><b>' + bin(v) + ' çağrı</b></div>'; }
    el.appendChild(kaydirici(h, 'n', 1, 40, 8, 1, ciz)); el.appendChild(c); ciz(8);
  };

  /* Bölüm 13 */
  S.markov = function (el, A) {
    var h = A.h, M = {
      davulcu: 'Sabah olunca davulcu davulunu aldı. Davulcu davulunu sırtına attı ve yola çıktı. Yol uzundu, davul ağırdı; ama davulcu şarkı söyledi. Şarkı bitince yol da bitti. Köye varınca davulcu davulunu yere koydu ve köylüler geldi. Köylüler şarkı söyledi, davulcu davulunu çaldı. Akşam olunca davulcu davulunu aldı ve yola çıktı.',
      kedi: 'Kedi pencereye baktı ve kuşu gördü. Kuş pencereye baktı ve kediyi gördü. Kedi uyumak istedi ama kuş şarkı söyledi. Kuş şarkı söyledi ve kedi pencereye baktı. Güneş battı, kuş uçtu ve kedi uyudu. Kedi rüyasında kuşu gördü ama kuş şarkı söylemedi. Güneş doğdu ve kedi pencereye baktı.'
    }, m = 'karma', d = 1, cik = h('div', { 'class': 'metin-kutu', 'aria-live': 'polite' });
    function uret() {
      var k = (m === 'karma' ? M.davulcu + ' ' + M.kedi : M[m]).split(' '), H = {}, i, a;
      for (i = 0; i + d < k.length; i++) { a = k.slice(i, i + d).join(' '); (H[a] = H[a] || []).push(k[i + d]); }
      var bas = Object.keys(H).filter(function (x) { return x[0] !== x[0].toLocaleLowerCase('tr'); }), on = bas[Math.floor(Math.random() * bas.length)].split(' '), o = on.map(function (w) { return { w: w, n: 0 }; });
      while (o.length < 26) { var s = H[on.join(' ')]; if (!s) break; var w = s[Math.floor(Math.random() * s.length)]; o.push({ w: w, n: s.length }); on = on.slice(1).concat(w); }
      cik.innerHTML = '<p>' + o.map(function (x) { return x.n > 1 ? '<span class="catal" title="' + x.n + ' olası devam vardı">' + A.esc(x.w) + '</span>' : A.esc(x.w); }).join(' ') + '</p><p class="soluk">Altı çizili kelimelerde birden çok devam arasından seçim yapıldı: ' + o.filter(function (x) { return x.n > 1; }).length + ' yol ayrımı.</p>';
    }
    el.appendChild(h('div', { 'class': 'kumanda' }, [secenekler(h, 'Metin', [['davulcu', 'Davulcu'], ['kedi', 'Kedi ile kuş'], ['karma', 'İkisi karışık']], 'karma', function (v) { m = v; uret(); }), kaydirici(h, 'derece', 1, 4, 1, 1, function (v) { d = v; uret(); }), dg(h, 'Yeni metin üret', uret, 'ana')])); el.appendChild(cik); uret();
  };

  /* Bölüm 18 */
  S.deste = function (el, A) {
    var h = A.h, R = ['♣', '♦', '♥', '♠'], V = [0, 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'], de, eller, g = h('div'), not = h('p', { 'class': 'iz-not', 'aria-live': 'polite' });
    function kur() { de = []; for (var r = 0; r < 4; r++) for (var v = 1; v < 14; v++) de.push([r, v]); eller = [[], [], []]; }
    function kart(k) { return '<span class="iskambil' + (k[0] === 1 || k[0] === 2 ? ' kir' : '') + '">' + V[k[1]] + '<small>' + R[k[0]] + '&#xFE0E;</small></span>'; }
    function ciz(m) { g.innerHTML = '<p class="el-ad"><b>deste</b> ' + de.length + ' kart, en üstte son beşi</p><div class="el">' + de.slice(-5).map(kart).join('') + '</div>' + eller.map(function (e, i) { return '<p class="el-ad"><b>eller[' + i + ']</b> ' + e.length + ' kart</p><div class="el">' + (e.length ? e.map(kart).join('') : '<span class="soluk">boş</span>') + '</div>'; }).join(''); not.innerHTML = m; }
    function sr(a, b) { return a[0] - b[0] || a[1] - b[1]; }
    el.appendChild(h('div', { 'class': 'dg-sira' }, [
      dg(h, 'karistir()', function () { for (var i = de.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = de[i]; de[i] = de[j]; de[j] = t; } ciz('<code>random.shuffle(self.kartlar)</code> desteyi yerinde karıştırdı.'); }, 'ana'),
      dg(h, 'kart_ver(el, 1)', function () { if (de.length < 3 || eller[0].length > 9) return ciz('Yeni oyuna başla: eller doldu.'); eller.forEach(function (e) { e.push(de.pop()); }); ciz('Her ele bir kart: <code>alici.kart_ekle(self.kart_cek())</code>'); }),
      dg(h, 'eller sirala()', function () { eller.forEach(function (e) { e.sort(sr); }); ciz('<code>sirala</code>, El sınıfında yazılmadı; Deste\'den miras alındı. Önce renge, sonra değere göre: <code>__lt__</code>'); }), dg(h, 'Yeni deste', function () { kur(); ciz('<code>Deste()</code>: iç içe iki döngü, 4 × 13 = 52 kart, sıralı.'); })]));
    el.appendChild(g); el.appendChild(not); kur(); ciz('<code>Deste()</code>: iç içe iki döngü, 4 × 13 = 52 kart, sıralı.');
  };

  /* Bölüm 19 */
  S.olay = function (el, A) {
    var h = A.h, kuruldu, gun, pen = h('div', { 'class': 'pencere' }), lg = h('ol', { 'class': 'gunluk', 'aria-live': 'polite' });
    function yaz(m, k) { gun.push([m, k]); lg.innerHTML = gun.slice(-7).map(function (x) { return '<li class="' + (x[1] || '') + '">' + x[0] + '</li>'; }).join(''); }
    function kod() { return py(A.renk, "def selam():\n    print('Selam!')\n\ntk.Button(p, text='Doğru', command=selam)\ntk.Button(p, text='Yanlış', command=selam())\np.mainloop()"); }
    function sifir() { kuruldu = false; gun = []; pen.innerHTML = '<div class="pen-ust">pencere</div><div class="pen-ic"><p class="soluk">Program henüz çalışmadı.</p></div>'; yaz('Hazır. Programı çalıştır.'); }
    function kur() {
      if (kuruldu) return sifir(), kur(); kuruldu = true; gun = [];
      yaz('“Doğru” düğmesi kuruldu, <code>selam</code> fonksiyonu cebine kondu.'); yaz('<code>selam()</code> şimdi çalıştı! Ekran: <b>Selam!</b> (Henüz kimse basmadı.)', 'kotu'); yaz('“Yanlış” düğmesi kuruldu, cebinde <code>None</code> var.', 'kotu'); yaz('<code>mainloop()</code> başladı: olay bekleniyor…', 'iyi');
      var ic = h('div', { 'class': 'pen-ic' }, [h('button', { type: 'button', text: 'Doğru', onclick: function () { yaz('Tıklama olayı → geri çağrı <code>selam</code> → ekran: <b>Selam!</b>', 'iyi'); } }), h('button', { type: 'button', text: 'Yanlış', onclick: function () { yaz('Tıklama olayı → <code>command</code> değeri <code>None</code> → hiçbir şey olmadı.', 'kotu'); } })]);
      pen.innerHTML = '<div class="pen-ust">pencere</div>'; pen.appendChild(ic);
    }
    el.appendChild(h('div', { 'class': 'iki-sut' }, [h('div', { html: kod() }), h('div', {}, [pen, lg])])); el.appendChild(h('div', { 'class': 'dg-sira' }, [dg(h, 'Programı çalıştır', kur, 'ana'), dg(h, 'Sıfırla', sifir)])); sifir();
  };
  S.yerlesim = function (el, A) {
    var h = A.h, W = 280, H = 170, B = [{ ad: 'A', w: 60, h: 34, s: 'TOP', f: false, e: false }, { ad: 'B', w: 60, h: 34, s: 'LEFT', f: false, e: false }, { ad: 'C', w: 60, h: 34, s: 'LEFT', f: true, e: true }], p = h('div', { 'class': 'pencere pk' }), kod = h('div');
    function gen(i, dik, cav) { var mn = cav, n = 0; for (var k = i; k < B.length; k++) { var b = B[k], bu = dik ? /TOP|BOTTOM/.test(b.s) : /LEFT|RIGHT/.test(b.s), d = dik ? b.h : b.w; if (!bu) { if (n) mn = Math.min(mn, (cav - d) / n); } else { cav -= d; if (b.e) n++; } } if (n) mn = Math.min(mn, cav / n); return Math.max(0, mn); }
    function ciz() {
      var x = 0, y = 0, w = W, t = H, o = '';
      B.forEach(function (b, i) {
        var dik = /TOP|BOTTOM/.test(b.s), fw, fh, fx, fy;
        if (dik) { fw = w; fh = Math.min(t, b.h + (b.e ? gen(i, true, t) : 0)); t -= fh; fx = x; if (b.s === 'TOP') { fy = y; y += fh; } else fy = y + t; }
        else { fh = t; fw = Math.min(w, b.w + (b.e ? gen(i, false, w) : 0)); w -= fw; fy = y; if (b.s === 'LEFT') { fx = x; x += fw; } else fx = x + w; }
        var ww = b.f ? fw : Math.min(b.w, fw), hh = b.f ? fh : Math.min(b.h, fh);
        o += '<rect class="parsel" x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + fh + '"/><rect class="bil b' + i + '" x="' + (fx + (fw - ww) / 2 + 2) + '" y="' + (fy + (fh - hh) / 2 + 2) + '" width="' + Math.max(0, ww - 4) + '" height="' + Math.max(0, hh - 4) + '" rx="4"/><text class="bil-y" text-anchor="middle" x="' + (fx + fw / 2) + '" y="' + (fy + fh / 2 + 5) + '">' + b.ad + '</text>';
      });
      p.innerHTML = '<div class="pen-ust">pencere</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Yerleşim önizlemesi">' + o + '</svg>';
      kod.innerHTML = py(A.renk, B.map(function (b) { return b.ad.toLowerCase() + '.pack(side=tk.' + b.s + (b.f ? ', fill=tk.BOTH' : '') + (b.e ? ', expand=True' : '') + ')'; }).join('\n'));
    }
    var ay = h('div', { 'class': 'pk-ayar' }, B.map(function (b) {
      var s = h('select', { 'aria-label': b.ad + ' kenarı', onchange: function () { b.s = this.value; ciz(); } }, ['TOP', 'BOTTOM', 'LEFT', 'RIGHT'].map(function (v) { return h('option', { value: v, text: v, selected: v === b.s }); }));
      function kt(ad, k) { var i = h('input', { type: 'checkbox', onchange: function () { b[k] = this.checked; ciz(); } }); i.checked = b[k]; return h('label', { 'class': 'yaptim' }, [i, ad]); }
      return h('div', { 'class': 'pk-satir' }, [h('b', { text: b.ad }), s, kt('fill', 'f'), kt('expand', 'e')]);
    }));
    el.appendChild(h('div', { 'class': 'iki-sut' }, [p, ay])); el.appendChild(kod); el.appendChild(h('p', { 'class': 'soluk', text: 'Kesik çizgi, bileşene ayrılan parseldir. expand parseli büyütür, fill bileşeni parsele yayar. pack sırayla çalışır: her bileşen kalan boşluktan bir kenarı alır.' })); ciz();
  };

  /* Ek A */
  S.dedektif = function (el, A) {
    var h = A.h, T = {
      bas: ['Program ne yapıyor?', [['Hiç başlamıyor, SyntaxError diyor', 'soz'], ['Çalışırken bir hata mesajıyla duruyor', 'cal'], ['Donup kalıyor, hiç bitmiyor', 'don'], ['Bitiyor ama sonuç yanlış', 'anl'], ['Hiçbir şey yazmıyor, hata da yok', 'sus'], ['Kodu değiştiriyorum, davranış değişmiyor', 'ayn']]],
      soz: ['Mesajın gösterdiği satırda ne görüyorsun?', [['Satır kusursuz görünüyor', '!Bir üst satıra bak: kapanmamış parantez, köşeli parantez ya da tırnak hatayı aşağıda belli eder.'], ['if, for, def ya da class satırı', '!Satır iki noktayla bitiyor mu? Koşulda = yerine == yazdın mı?'], ['Girintiden söz ediyor', '!IndentationError ya da TabError: girintileri silip dört boşlukla yeniden yaz. Sekme ile boşluğu karıştırma.']]],
      cal: ['Son satırda hangi hata adı var?', [['NameError', '!Yazımı harf harf karşılaştır. Değişken bu satırdan önce tanımlandı mı? Başka fonksiyonun yerel değişkeni olabilir mi?'], ['TypeError', '!type(x) yazdır. Sayı sandığın input() sonucu metin olabilir. Argüman sayısını say, self\'i unutma.'], ['AttributeError', 'att'], ['KeyError ya da IndexError', '!Hatanın hemen üstüne anahtarı ya da indeksi ve len() sonucunu yazdır. Son indeks len(t) - 1. Sözlükte d.get(k) kullan.'], ['RecursionError', '!Temel durum var mı? Fonksiyonun başına parametreleri yazdır: temel duruma yaklaşıyorlar mı?']]],
      att: ['Mesajda NoneType geçiyor mu?', [['Evet', '!Bir fonksiyon None döndürmüş. return mü unutuldu? t = t.sort() gibi bir satır mı var?'], ['Hayır', '!Niteliğin yazımını denetle. dir(nesne) ile var olanları gör. Nesnenin türü sandığın tür mü?']]],
      don: ['Kodda ne var?', [['while döngüsü', '!Döngünün sonuna koşuldaki değişkenleri yazdır. Güncelleniyorlar mı, doğru yönde mi? Durdurmak için Ctrl + C.'], ['Kendini çağıran fonksiyon', '!Fonksiyonun başına parametreleri yazdır. Fibonacci gibi aynı işi yineliyorsa donmuyor, yavaş çalışıyordur: not tut (memo).'], ['input() çağrısı', '!Program donmamış, senden girdi bekliyor olabilir.']]],
      anl: ['Neresi yanlış?', [['Bir hesap', '!İfadeyi geçici değişkenlere böl ve yazdır. Önceliği parantezle açık et. / ile // karışmış olabilir.'], ['Bir liste ya da nesne kendiliğinden değişiyor', '!Takma ad! İki değişken aynı nesneyi gösteriyor olabilir: a is b. Kopya için t[:] ya da copy.deepcopy.'], ['Döngü bir eksik ya da bir fazla dönüyor', '!range\'in son değeri dahil değildir. İlk ve son turun değerlerini yazdır.'], ['Bilmiyorum', '!Programın ortasında bir ara değeri kontrol et. Yanlışsa hata önce, doğruysa sonra. İkiye bölerek ilerle.']]],
      sus: ['Kodda fonksiyonu çağıran bir satır var mı?', [['Yalnızca def ve class var', '!Tarif yazılmış ama kimse yemek istememiş. En alta fonksiyonu çağıran satırı ekle.'], ['Çağrı var', '!Sonucu print ile yazdırıyor musun? Betikte ifadenin değeri kendiliğinden görünmez.']]],
      ayn: ['Başa bilerek hatalı bir satır koyup çalıştır. Python yakındı mı?', [['Hayır', '!Başka bir dosyayı çalıştırıyorsun ya da kaydetmedin. Dosya yolunu ve editörü denetle.'], ['Evet', '!Doğru dosya çalışıyor. Değiştirdiğin satıra hiç uğranmıyor olabilir: oraya bir print koy. Modülse yorumlayıcıyı yeniden başlat.']]]
    }, iz = [];
    function git(k) {
      el.innerHTML = ''; var t = T[k];
      if (iz.length) el.appendChild(h('p', { 'class': 'soluk', text: iz.map(function (x) { return x[1]; }).join(' › ') }));
      if (k[0] === '!') el.appendChild(h('div', { 'class': 'teshis', role: 'status' }, [h('b', { text: 'Buradan başla' }), h('p', { text: k.slice(1) })]));
      else { el.appendChild(h('p', { 'class': 'dd-soru', text: t[0] })); el.appendChild(h('div', { 'class': 'secenekler' }, t[1].map(function (s) { return h('button', { type: 'button', 'class': 'secenek', text: s[0], onclick: function () { iz.push([k, s[0]]); git(s[1]); } }); }))); }
      if (iz.length) el.appendChild(h('div', { 'class': 'dg-sira' }, [dg(h, 'Bir geri', function () { git(iz.pop()[0]); }), dg(h, 'Baştan', function () { iz = []; git('bas'); })]));
    }
    git('bas');
  };

  /* Ek B */
  S.buyume = function (el, A) {
    var h = A.h, N = [5, 10, 20, 30, 50, 100, 1000, 10000, 1000000], g = h('div', { 'class': 'cubuklar', 'aria-live': 'polite' });
    var F = [['O(1)', function () { return 1; }], ['O(log n)', function (n) { return Math.log2(n); }], ['O(n)', function (n) { return n; }], ['O(n log n)', function (n) { return n * Math.log2(n); }], ['O(n²)', function (n) { return n * n; }], ['O(2ⁿ)', function (n) { return n > 1000 ? Infinity : Math.pow(2, n); }]];
    function sure(a) { var s = a / 1e6; if (s < 1e-3) return Math.max(1, Math.round(a)) + ' µs'; if (s < 1) return (s * 1e3).toFixed(s < .01 ? 1 : 0).replace('.', ',') + ' ms'; if (s < 90) return s.toFixed(1).replace('.', ',') + ' sn'; if (s < 5400) return bin(s / 60) + ' dakika'; if (s < 172800) return bin(s / 3600) + ' saat'; if (s < 6.3e7) return bin(s / 86400) + ' gün'; var y = s / 3.156e7; return y > 1.4e10 ? 'evrenin yaşından uzun' : bin(y) + ' yıl'; }
    function ciz(i) { var n = N[i]; o.textContent = bin(n); g.innerHTML = F.map(function (f) { var a = f[1](n), w = Math.min(100, 100 * (Math.log10(Math.max(a, 1)) + .3) / 13); return '<div class="cbk"><span>' + f[0] + '</span><i class="' + (w < 45 ? 'iyi' : w < 85 ? 'orta' : 'kotu') + '" style="width:' + w + '%"></i><b>' + sure(a) + '</b></div>'; }).join(''); }
    var o = h('output'); el.appendChild(h('label', { 'class': 'kay' }, [h('span', {}, ['n = ', o]), h('input', { type: 'range', min: 0, max: N.length - 1, value: 1, 'aria-label': 'Problem boyutu', oninput: function () { ciz(+this.value); } })])); el.appendChild(g);
    el.appendChild(h('p', { 'class': 'soluk', text: 'Her adımın bir mikrosaniye sürdüğünü varsaydık. Çubuklar logaritmik ölçekte: bir parmak uzaması, kat kat artış demek.' })); ciz(1);
  };
  S.ikili = function (el, A) {
    var h = A.h, n = 100, x = 73, g = h('div'), kay, yer = h('div');
    function kur() { x = Math.round(n * .73); yer.innerHTML = ''; yer.appendChild(kay = kaydirici(h, 'aranan sayı', 1, n, x, 1, function (v) { x = v; ciz(); })); ciz(); }
    function ciz() {
      var a = 1, b = n, s = [], o; while (a <= b) { o = Math.floor((a + b) / 2); s.push([a, b, o]); if (o === x) break; if (o < x) a = o + 1; else b = o - 1; }
      g.innerHTML = '<div class="iki-sonuc"><p><b>' + bin(x) + '</b> adım<br>doğrusal arama</p><p><b>' + s.length + '</b> adım<br>ikili arama</p></div><div class="daral">' + s.map(function (q) { var l = 100 * (q[0] - 1) / n, w = Math.max(.6, 100 * (q[1] - q[0] + 1) / n); return '<div><i style="left:' + l + '%;width:' + w + '%"></i><u style="left:' + 100 * (q[2] - .5) / n + '%"></u><span>' + bin(q[2]) + (q[2] === x ? ' bulundu' : q[2] < x ? ' küçük, sağa' : ' büyük, sola') + '</span></div>'; }).join('') + '</div>';
    }
    el.appendChild(h('div', { 'class': 'kumanda' }, [secenekler(h, 'Liste boyu', [[100, '100 öğe'], [1000, '1.000'], [1000000, '1.000.000']], 100, function (v) { n = v; kur(); }), yer])); el.appendChild(g); kur();
  };
  S.rehash = function (el, A) {
    var h = A.h, n = 16, dev = false, g = h('div');
    function ciz() {
      var t = [], raf = 2, i, top = 0; for (i = 0; i < n; i++) { var m = 1; if (i === raf) { m += i; raf = i * 2; } t.push(m); top += m; }
      var W = 320, H = 150, bw = Math.min(16, (W - 20) / n), mx = Math.max(3, Math.max.apply(0, t)), bh = Math.min(16, (H - 24) / mx), o = '', kalan = top;
      for (i = 0; i < n; i++) { var k = dev ? Math.min(2, kalan) : t[i]; kalan -= k; for (var j = 0; j < k; j++) o += '<rect class="' + (!dev && j > 0 ? 'blok tasi' : 'blok') + '" x="' + (10 + i * bw + .7) + '" y="' + (H - 14 - (j + 1) * bh + .7) + '" width="' + (bw - 1.4) + '" height="' + (bh - 1.4) + '" rx="1.5"/>'; }
      g.innerHTML = '<svg class="sema" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:560px" role="img" aria-label="Eklemelerin maliyeti"><path class="ok ince" d="M8 ' + (H - 13) + 'h' + (W - 16) + '"/>' + o + '</svg><p class="iz-not">' + n + ' ekleme, toplam <b>' + top + '</b> birim iş. Ekleme başına ortalama <b>' + (top / n).toFixed(2).replace('.', ',') + '</b>. Raf sayısı: ' + raf + '.</p>';
    }
    var d = dg(h, 'Kuleleri devir', function () { dev = !dev; this.textContent = dev ? 'Kuleleri dik' : 'Kuleleri devir'; ciz(); });
    el.appendChild(h('div', { 'class': 'kumanda yan' }, [kaydirici(h, 'ekleme sayısı', 2, 64, n, 1, function (v) { n = v; ciz(); }), d])); el.appendChild(g); el.appendChild(h('p', { 'class': 'soluk', text: 'Her sütun bir ekleme. Yüksek kuleler, tablo iki katına çıkarken taşınan eski öğelerdir. Devirince iş neredeyse düz iki sıraya yayılır.' })); ciz();
  };
})();
