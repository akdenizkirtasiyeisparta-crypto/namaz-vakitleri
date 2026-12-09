const KIBLE = { yon: null, dinliyor: false, yok: false, izinYok: false, titredi: false };
function kibleYonAl(e) {
let h = null;
if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
else if (e.absolute && typeof e.alpha === "number") h = mod(360 - e.alpha, 360);
if (h == null) return;
const ekran = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
KIBLE.yon = mod(h + ekran, 360); KIBLE.yok = false;
if (YONLENDIR.aktif === "kible") kibleGuncelle();
}
function kibleGuncelle() {
const kd = $("kadran"); if (!kd) return;
const k = kibleAcisi(DURUM.yer.lat, DURUM.yer.lng), a = rad(k - 90);
const fark = KIBLE.yon == null ? null : mod(k - KIBLE.yon + 540, 360) - 180;
const dogru = fark != null && Math.abs(fark) <= 3, renk = dogru ? "#0F6E56" : "#152447";
$("kibleOk").innerHTML = `<line x1="120" y1="120" x2="${120 + Math.cos(a) * 54}" y2="${120 + Math.sin(a) * 54}" stroke="${renk}" stroke-width="5" stroke-linecap="round"/>
<g transform="translate(${120 + Math.cos(a) * 68} ${120 + Math.sin(a) * 68}) rotate(${k})"><rect x="-10" y="-10" width="20" height="20" rx="3" fill="#1B1B1B"/><rect x="-10" y="-5" width="20" height="4" fill="#E0B341"/></g>`;
kd.setAttribute("transform", `rotate(${-(KIBLE.yon || 0)} 120 120)`);
const d = $("kibleDurum");
d.classList.toggle("dogru", dogru); $("ustOk").classList.toggle("dogru", dogru);
if (fark == null) d.textContent = KIBLE.dinliyor && !KIBLE.yok ? "Pusula hazırlanıyor…" : `Kıble ${Math.round(k)}° (kuzeyden)`;
else d.textContent = dogru ? "✓ Kıbleye dönüksünüz" : (fark > 0 ? "Sağa dönün: " : "Sola dönün: ") + Math.round(Math.abs(fark)) + "°";
if (dogru && !KIBLE.titredi && navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { } }
KIBLE.titredi = dogru;
$("pusulaDug").classList.toggle("gizli", KIBLE.dinliyor && !KIBLE.yok);
}
async function pusulaBaslat() {
const pu = $("pusulaUyari"); pu.classList.add("gizli");
KIBLE.izinYok = false; KIBLE.yok = false;
try {
if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
const c = await DeviceOrientationEvent.requestPermission(); if (c !== "granted") KIBLE.izinYok = true;
}
} catch (e) { KIBLE.izinYok = true; }
if (!KIBLE.dinliyor) {
if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", kibleYonAl);
else window.addEventListener("deviceorientation", kibleYonAl);
KIBLE.dinliyor = true;
}
kibleGuncelle();
setTimeout(() => {
if (KIBLE.yon != null || YONLENDIR.aktif !== "kible") return;
KIBLE.yok = true;
const u = $("pusulaUyari");
u.textContent = KIBLE.izinYok
? "Pusula (hareket sensörü) izni verilmedi. Butona tekrar basıp izin verin; iPhone'da Ayarlar › Safari › Hareket ve Yönelim açık olmalı."
: "Bu cihazda pusula sensörü bulunamadı (bilgisayarlarda olmaz). Kıble açısını telefonunuzun pusula uygulamasıyla kullanabilirsiniz.";
u.classList.remove("gizli"); kibleGuncelle();
}, 3000);
}
SAYFA.kible = {
ciz() {
const y = DURUM.yer, k = kibleAcisi(y.lat, y.lng);
let cizgi = "";
for (let d = 0; d < 360; d += 10) {
const u = d % 30 === 0, a = rad(d - 90), r1 = u ? 92 : 100;
cizgi += `<line x1="${120 + Math.cos(a) * r1}" y1="${120 + Math.sin(a) * r1}" x2="${120 + Math.cos(a) * 108}" y2="${120 + Math.sin(a) * 108}" stroke="#999" stroke-width="1.5"/>`;
}
cizgi += [["K", 0, "#E24B4A"], ["D", 90, "#1E1E1E"], ["G", 180, "#1E1E1E"], ["B", 270, "#1E1E1E"]]
.map(([h, d, c]) => { const a = rad(d - 90); return `<text x="${120 + Math.cos(a) * 76}" y="${120 + Math.sin(a) * 76 + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="${c}">${h}</text>`; }).join("");
return sayfaBasligi("Kıble", y.ad + (y.gps ? " • GPS konumu" : " • il merkezi"), false)
+ `<section class="kart" style="text-align:center">
<div class="kdurum" id="kibleDurum"></div><div class="ustok" id="ustOk" aria-hidden="true">▼</div>
<div class="pusula"><svg viewBox="0 0 240 240" role="img" aria-label="Kıble pusulası"><g id="kadran"><circle cx="120" cy="120" r="110" fill="#fff" stroke="#bbb" stroke-width="2"/>${cizgi}<g id="kibleOk"></g><circle cx="120" cy="120" r="6" fill="#152447"/></g></svg></div>
<button class="dug" id="pusulaDug" style="margin-top:10px">🧭 Pusulayı başlat</button>
<div class="uyari gizli" id="pusulaUyari" style="text-align:left"></div></section>`
+ kart("Bilgiler", `<div class="izgara"><div class="kutu">Kıble açısı<b class="tab">${Math.round(k)}°</b></div>
<div class="kutu">Kâbe'ye uzaklık<b class="tab">${Math.round(mesafe(y.lat, y.lng, KABE[0], KABE[1])).toLocaleString("tr")} km</b></div></div>
<div class="kucukyazi" style="margin-top:8px">${y.gps ? `Konumunuza göre (GPS${y.dogruluk ? ", ±" + y.dogruluk + " m" : ""}).` : `${esc(y.ad)} il merkezine göre (yaklaşık). Daha doğru sonuç için Ayarlar › Konumumu kullan.`}</div>`)
+ kart("Nasıl kullanılır?", `<p class="duz">Telefonu yere paralel tutun, metal eşya ve mıknatıslardan uzak durun. Ok yeşile dönünce telefonun üst kenarı kıbleyi gösterir. Yön tutarsızsa telefonu havada 8 çizerek kalibre edin.</p>`);
},
sonra() { $("pusulaDug").onclick = pusulaBaslat; kibleGuncelle(); },
};
