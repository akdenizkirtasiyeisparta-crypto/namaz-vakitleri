const KIBLE = { yon: null, dinliyor: false, yok: false, izinYok: false, izinVar: false, titredi: false, zamanlayici: null, izleme: null };
const IZIN_GEREKLI = typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";
const PUSULA_M = 150;
function kibleYonAl(e) {
let h = null;
if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
else if (e.absolute && typeof e.alpha === "number") h = mod(360 - e.alpha, 360);
if (h == null) return;
const ekran = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
KIBLE.yon = mod(h + ekran, 360); KIBLE.yok = false;
if (YONLENDIR.aktif === "kible") kibleGuncelle();
}
function kibleDinle() {
if (KIBLE.dinliyor) return;
if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", kibleYonAl);
else window.addEventListener("deviceorientation", kibleYonAl);
KIBLE.dinliyor = true;
}
function kibleIzinIste(sessiz) {
kibleDinle();
if (!IZIN_GEREKLI) return Promise.resolve(true);
return DeviceOrientationEvent.requestPermission().then(s => {
KIBLE.izinVar = s === "granted";
if (KIBLE.izinVar) { KIBLE.izinYok = false; sakla("pusula_izin", true); } else if (!sessiz) KIBLE.izinYok = true;
return KIBLE.izinVar;
}).catch(() => { if (!sessiz) KIBLE.izinYok = true; return false; });
}
const kibleFark = k => KIBLE.yon == null ? null : mod(k - KIBLE.yon + 540, 360) - 180;
function kibleGuncelle() {
const kd = $("kadran"); if (!kd) return;
const k = kibleAcisi(DURUM.yer.lat, DURUM.yer.lng), fark = kibleFark(k);
const dogru = fark != null && Math.abs(fark) <= 3;
kd.setAttribute("transform", `rotate(${-(KIBLE.yon || 0)} ${PUSULA_M} ${PUSULA_M})`);
$("pusulaSvg").classList.toggle("dogru", dogru);
const d = $("kibleDurum"), ok = $("durumOk");
d.parentElement.classList.toggle("dogru", dogru);
if (fark == null) {
ok.innerHTML = ikon("kible", "currentColor", 22);
d.textContent = IZIN_GEREKLI && !KIBLE.izinVar ? "Pusula için izin gerekiyor" : KIBLE.yok ? `Kıble kuzeyden ${Math.round(k)}°` : "Pusula hazırlanıyor…";
} else if (dogru) {
ok.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
d.textContent = "Kıbleye dönüksünüz";
} else {
const sag = fark > 0;
ok.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:scaleX(${sag ? 1 : -1})"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>`;
d.textContent = `${sag ? "Sağa" : "Sola"} dönün • ${Math.round(Math.abs(fark))}°`;
}
$("telefonYon").textContent = KIBLE.yon == null ? "—" : Math.round(KIBLE.yon) + "°";
if (dogru && !KIBLE.titredi && navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { } }
KIBLE.titredi = dogru;
$("pusulaDug").classList.toggle("gizli", !(IZIN_GEREKLI && KIBLE.yon == null && !KIBLE.izinVar));
}
function kibleSensorDenetle() {
if (KIBLE.yon != null || YONLENDIR.aktif !== "kible") return;
KIBLE.yok = true;
const u = $("pusulaUyari");
if (IZIN_GEREKLI && !KIBLE.izinVar && !KIBLE.izinYok) { u.classList.add("gizli"); kibleGuncelle(); return; }
u.textContent = KIBLE.izinYok
? "Pusula izni verilmedi. Uygulamayı tamamen kapatıp yeniden açın, “Pusulayı başlat”a dokunun ve çıkan soruda “İzin Ver”i seçin."
: IZIN_GEREKLI
? "Pusuladan veri gelmiyor. Telefonu havada 8 çizer gibi çevirip birkaç saniye bekleyin."
: "Bu cihazda pusula bulunamadı (bilgisayarlarda olmaz). Kıble açısını telefonunuzun pusula uygulamasıyla kullanabilirsiniz.";
u.classList.remove("gizli");
kibleGuncelle();
}
function kadranCiz(k) {
const M = PUSULA_M, nokta = (aci, r) => { const a = rad(aci - 90); return [M + Math.cos(a) * r, M + Math.sin(a) * r]; };
let t = `<circle cx="${M}" cy="${M}" r="146" fill="#0C1733"/><circle cx="${M}" cy="${M}" r="146" fill="none" stroke="#E8C46A" stroke-opacity=".55" stroke-width="1.5"/>`;
for (let d = 0; d < 360; d += 5) {
const uzun = d % 30 === 0, orta = d % 15 === 0;
const [x1, y1] = nokta(d, 140), [x2, y2] = nokta(d, uzun ? 124 : orta ? 130 : 134);
t += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#E8C46A" stroke-opacity="${uzun ? .95 : orta ? .7 : .4}" stroke-width="${uzun ? 2.4 : 1.4}" stroke-linecap="round"/>`;
}
for (let d = 30; d < 360; d += 30) {
if (d % 90 === 0) continue;
const [x, y] = nokta(d, 110);
t += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="11" fill="#cfd5e6">${d}</text>`;
}
for (const [h, d, c] of [["K", 0, "#FF7A7A"], ["D", 90, "#FFFDF8"], ["G", 180, "#FFFDF8"], ["B", 270, "#FFFDF8"]]) {
const [x, y] = nokta(d, 108);
t += `<text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="800" fill="${c}">${h}</text>`;
}
t += `<circle cx="${M}" cy="${M}" r="92" fill="#152447" stroke="#E8C46A" stroke-opacity=".3"/>`;
t += `<g transform="rotate(${k.toFixed(2)} ${M} ${M})">
<path d="M${M} ${M - 86} L${M + 9} ${M} L${M} ${M + 8} L${M - 9} ${M}Z" fill="#E8C46A"/>
<path d="M${M} ${M - 86} L${M + 9} ${M} L${M} ${M}Z" fill="#C9A24A"/>
<path d="M${M} ${M + 40} L${M + 6} ${M} L${M - 6} ${M}Z" fill="#FFFDF8" opacity=".25"/>
</g>`;
const [kx, ky] = nokta(k, 128);
t += `<g transform="translate(${kx.toFixed(1)} ${ky.toFixed(1)}) rotate(${k.toFixed(2)})">
<circle r="19" fill="#E8C46A" opacity=".22"/><rect x="-11" y="-11" width="22" height="22" rx="3" fill="#111"/>
<rect x="-11" y="-6" width="22" height="4" fill="#E8C46A"/><rect x="-11" y="-11" width="22" height="22" rx="3" fill="none" stroke="#E8C46A" stroke-width="1.2"/></g>`;
return t;
}
SAYFA.kible = {
ciz() {
const y = DURUM.yer, k = kibleAcisi(y.lat, y.lng), M = PUSULA_M;
return sayfaBasligi("Kıble", y.ad + (y.gps ? " • GPS konumu" : " • il merkezi"), false)
+ `<section class="kart pusula-kart">
<div class="kdurum-hap"><span id="durumOk" class="durum-ok"></span><span id="kibleDurum">Pusula hazırlanıyor…</span></div>
<div style="text-align:center"><button class="dug gizli" id="pusulaDug" style="margin-top:12px;font-size:1.1rem;padding:.85rem 1.4rem">🧭 Pusulayı başlat</button></div>
<div class="pusula">
<svg id="pusulaSvg" viewBox="0 0 300 312" role="img" aria-label="Kıble pusulası, kıble kuzeyden ${Math.round(k)} derece">
<circle class="pusula-hale" cx="${M}" cy="${M + 12}" r="149" fill="none" stroke-width="5"/>
<g transform="translate(0 12)"><g id="kadran">${kadranCiz(k)}</g>
<circle cx="${M}" cy="${M}" r="9" fill="#E8C46A"/><circle cx="${M}" cy="${M}" r="3.5" fill="#152447"/></g>
<path class="pusula-isaret" d="M${M - 11} 0 H${M + 11} L${M} 18Z"/>
</svg>
</div>
<div class="kucukyazi" style="text-align:center;margin-top:6px">Üstteki ok telefonunuzun baktığı yön. Kâbe simgesi oka gelince kıbleye dönmüş olursunuz.</div>
<div class="uyari gizli" id="pusulaUyari"></div></section>`
+ `<section class="kart"><div class="r"><div><div class="kb" style="margin:0">Haritada kıble</div>
<div class="kucukyazi">Kırmızı çizgi bulunduğunuz yerden Kâbe'ye gider. Çizgiyi yakındaki bir yol ya da binayla karşılaştırarak yönü bulabilirsiniz.</div></div>
<button class="dug ${KIBLE.harita ? "ikinci" : ""}" id="kibleHaritaDug" style="flex:none">${KIBLE.harita ? "Gizle" : "🗺 Göster"}</button></div>
<div class="harita-kutu${KIBLE.harita ? "" : " gizli"}" id="kibleHarita" aria-label="Kıble haritası"></div>
${KIBLE.harita ? `<div class="r" style="margin-top:8px;gap:8px"><button class="secim" id="khYakin">📍 Konumum</button><button class="secim" id="khKabe">🕋 Kâbe'ye kadar</button></div>` : ""}</section>`
+ `<section class="kart"><div class="kible-bilgi tab">
<div><span>Kıble açısı</span><b>${Math.round(k)}°</b></div>
<div><span>Telefon yönü</span><b id="telefonYon">—</b></div>
<div><span>Kâbe'ye</span><b>${Math.round(mesafe(y.lat, y.lng, KABE[0], KABE[1])).toLocaleString("tr")} km</b></div>
</div>
<div class="kucukyazi" style="margin-top:10px">${y.gps ? `Konumunuza göre hesaplandı (GPS${y.dogruluk ? ", ±" + y.dogruluk + " m" : ""}).` : `${esc(y.ad)} il merkezine göre (yaklaşık). Bulunduğunuz yere göre tam kıble için konum izni verin.<div style="margin-top:8px"><button class="dug" id="kbGps">📍 Konumumu kullan</button></div>`}</div></section>`
+ kart("Doğru sonuç için", `<ol class="ipucu">
<li><b>Telefonu düz tutun.</b> Masaya koyar gibi, ekran yukarı bakacak şekilde.</li>
<li><b>Metalden uzak durun.</b> Mıknatıslı kılıf, demir masa ve elektronik cihazlar yönü şaşırtır.</li>
<li><b>Yön kayıyorsa kalibre edin.</b> Telefonu havada birkaç kez 8 çizer gibi çevirin.</li></ol>`);
},
sonra() {
KIBLE.yok = false;
const gps = $("kbGps");
if (gps) gps.onclick = () => {
gps.disabled = true; gps.textContent = "Konum alınıyor…";
const kullan = p => { const lat = p.coords.latitude, lng = p.coords.longitude, [il, km] = enYakinIl(lat, lng);
yerAyarla({ lat, lng, il: il[0], ad: km < 40 ? baslik(il[0]) : "Konumunuz", gps: true, dogruluk: Math.round(p.coords.accuracy) }); };
konumAl().then(kullan, e => { gps.disabled = false; gps.textContent = "📍 Konumumu kullan"; konumIzinPenceresi(e.code, kullan); });
};
$("kibleHaritaDug").onclick = () => { KIBLE.harita = !KIBLE.harita; YONLENDIR.yenile(); };
if (KIBLE.harita) kibleHaritaCiz($("kibleHarita")).then(h => {
$("khYakin").onclick = () => h.setView([DURUM.yer.lat, DURUM.yer.lng], 17);
$("khKabe").onclick = () => h.fitBounds([[DURUM.yer.lat, DURUM.yer.lng], KABE], { padding: [30, 30] });
}).catch(e => { const k = $("kibleHarita"); if (k) k.innerHTML = `<div class="uyari">${esc(e.message || "Harita yüklenemedi.")}</div>`; });
$("pusulaDug").onclick = () => {
kibleIzinIste(false).then(() => { $("pusulaUyari").classList.add("gizli"); KIBLE.yok = false; kibleGuncelle(); clearTimeout(KIBLE.zamanlayici); KIBLE.zamanlayici = setTimeout(kibleSensorDenetle, 2500); });
};
kibleDinle();
if (IZIN_GEREKLI && !KIBLE.izinVar && oku("pusula_izin")) kibleIzinIste(true).then(() => { if (YONLENDIR.aktif === "kible") kibleGuncelle(); });
kibleGuncelle();
clearTimeout(KIBLE.zamanlayici);
KIBLE.zamanlayici = setTimeout(kibleSensorDenetle, 2000);
if (KIBLE.izleme == null && DURUM.yer.gps && navigator.geolocation)
KIBLE.izleme = navigator.geolocation.watchPosition(p => { if (konumGuncelle(p) && YONLENDIR.aktif === "kible") YONLENDIR.yenile(); }, () => { }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
},
cik() {
if (KIBLE.izleme != null && navigator.geolocation) navigator.geolocation.clearWatch(KIBLE.izleme);
KIBLE.izleme = null;
},
};
