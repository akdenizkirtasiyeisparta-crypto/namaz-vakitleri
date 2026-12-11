document.querySelectorAll("nav.alt .nik").forEach(s => { s.innerHTML = ikon(s.dataset.ikon, "currentColor", 22); });
konumKur();
YONLENDIR.aktif = hashSayfa();
YONLENDIR.goster(YONLENDIR.aktif);
kuranCalarBagla();
if (DURUM.yer) { yerAyarla.ilk = true; yerAyarla(DURUM.yer); }
PWA.faviconGuncelle();
konumTazele();
setInterval(() => YONLENDIR.saniye(), 1000);
document.addEventListener("keydown", e => { if (e.key === "Escape" && DURUM.yer) konumPenceresi(false); });
