document.querySelectorAll("nav.alt .nik").forEach(s => { s.innerHTML = ikon(s.dataset.ikon, "currentColor", 22); });
konumKur();
YONLENDIR.aktif = hashSayfa();
YONLENDIR.goster(YONLENDIR.aktif);
kuranCalarBagla();
if (DURUM.yer) { yerAyarla.ilk = true; yerAyarla(DURUM.yer); }
PWA.faviconGuncelle();
konumTazele();
if (DURUM.yer && typeof BILDIRIM !== "undefined" && BILDIRIM.durum() === "acik" && !oku("bld_geri_senk"))
setTimeout(() => BILDIRIM.guncelle(false).then(() => sakla("bld_geri_senk", true)).catch(() => { }), 4000);
setInterval(() => YONLENDIR.saniye(), 1000);
document.addEventListener("keydown", e => { if (e.key === "Escape" && DURUM.yer) konumPenceresi(false); });
