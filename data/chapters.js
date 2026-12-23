/* PyFoni içerik kaydı. Her bölüm dosyası (bolum-01.js … ek-c.js) kendini buraya ekler. */
window.PYFONI = {
  gruplar: [
    { id: 'temel', ad: 'Temel ritim', aciklama: 'Değerler, fonksiyonlar, koşullar, döngüler' },
    { id: 'veri', ad: 'Veriyle çalışmak', aciklama: 'Metinler, listeler, sözlükler, demetler, dosyalar' },
    { id: 'nesne', ad: 'Nesneler ve arayüz', aciklama: 'Sınıflar, metotlar, kalıtım, pencereler' },
    { id: 'ek', ad: 'Ekler', aciklama: 'Hata ayıklama, algoritma analizi, diyagramlar' }
  ],
  bolumler: [],
  simulasyonlar: {},
  ekle: function (b) { this.bolumler.push(b); }
};
