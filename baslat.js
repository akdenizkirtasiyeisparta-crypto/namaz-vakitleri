altMenuIkonlari();
setInterval(() => { if (altMenuIkonlari.g !== new Date().getDate()) { altMenuIkonlari.g = new Date().getDate(); altMenuIkonlari(); } }, 60000);
altMenuIkonlari.g = new Date().getDate();
konumKur();
YONLENDIR.aktif = hashSayfa();
YONLENDIR.goster(YONLENDIR.aktif);
kuranCalarBagla();
if (DURUM.yer) { yerAyarla.ilk = true; yerAyarla(DURUM.yer); }
PWA.faviconGuncelle();
konumTazele();
if (DURUM.yer && typeof BILDIRIM !== "undefined" && BILDIRIM.durum() === "acik" && !oku("bld_senk2"))
setTimeout(() => BILDIRIM.guncelle(false).then(() => sakla("bld_senk2", true)).catch(() => { }), 4000);
(function () {
const q = new URLSearchParams(location.search), h = q.get("hatim");
if (h && HATIM_KOD.test(h.toUpperCase())) {
HATIM.ortakEkle(h.toUpperCase(), "");
history.replaceState(null, "", "/#hatim"); YONLENDIR.goster("hatim");
bildir("Ortak hatme katıldınız. Boş bir cüze dokunup alabilirsiniz.");
}
const ac = () => { if (location.hash === "#kehf") { history.replaceState(null, "", "/#okuyucu"); SAYFA.okuyucu.ac(sureSayfasi(18), { s: 18, a: 1 }); } };
ac(); window.addEventListener("hashchange", ac);
})();
setInterval(() => YONLENDIR.saniye(), 1000);
document.addEventListener("keydown", e => { if (e.key === "Escape" && DURUM.yer) konumPenceresi(false); });
