const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const ANA_EKRAN = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
function konumAl() {
return new Promise((tamam, hata) => {
if (!navigator.geolocation) { hata({ code: 9 }); return; }
navigator.geolocation.getCurrentPosition(tamam, e => {
if (e && e.code === 1) { hata(e); return; }
navigator.geolocation.getCurrentPosition(tamam, hata, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
}, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
});
}
async function konumIzinDurumu() {
try { if (navigator.permissions) return (await navigator.permissions.query({ name: "geolocation" })).state; } catch (e) { }
return "bilinmiyor";
}
function konumIzinPenceresi(kod, tekrar) {
const reddedildi = kod === 1, ios = IOS;
const adim = ios
? (ANA_EKRAN
? `<li>iPhone <b>Ayarlar</b> › <b>Gizlilik ve Güvenlik</b> › <b>Konum Servisleri</b>’ni açın.</li>
<li>Listede <b>Safari Web Siteleri</b>’ne girip <b>Uygulamayı Kullanırken</b>’i seçin, <b>Hassas Konum</b>’u açın.</li>
<li>Uygulamayı tamamen kapatıp yeniden açın ve aşağıdaki düğmeye dokunun, çıkan soruda <b>İzin Ver</b> deyin.</li>`
: `<li>Safari’de adres çubuğundaki <b>aA</b> (ya da ☰) simgesine dokunun › <b>Web Sitesi Ayarları</b> › <b>Konum</b> › <b>İzin Ver</b>.</li>
<li>Olmazsa iPhone <b>Ayarlar</b> › <b>Gizlilik ve Güvenlik</b> › <b>Konum Servisleri</b> › <b>Safari Web Siteleri</b> › <b>Uygulamayı Kullanırken</b>.</li>
<li>Sayfayı yenileyip aşağıdaki düğmeye dokunun, çıkan soruda <b>İzin Ver</b> deyin.</li>`)
: `<li>Adres çubuğundaki kilit/ayar simgesine dokunun › <b>İzinler</b> › <b>Konum</b> › <b>İzin ver</b>.</li>
<li>Telefonun <b>Konum</b> özelliğinin açık olduğundan emin olun (yukarıdan kaydırılan hızlı ayarlar).</li>
<li>Aşağıdaki düğmeye dokunun, çıkan soruda <b>İzin ver</b> deyin.</li>`;
kuranPencere(`<div class="r"><h2>📍 Konum izni</h2><button class="kapat" data-kapat aria-label="Kapat">✕</button></div>
<p class="duz">${reddedildi ? "Konum izni kapalı olduğu için konumunuz alınamadı." : "Konumunuz şu an alınamadı (GPS sinyali zayıf olabilir ya da konum kapalı)."}
Kıble, yakındaki camiler ve vakitlerin tam yerinize göre hesaplanması için konum gerekir.</p>
<ol class="ipucu">${adim}</ol>
<button class="dug genis" id="kizDug" style="margin-top:10px">📍 Konum izni ver / tekrar dene</button>
<div class="kucukyazi" id="kizDurum" style="margin-top:8px;text-align:center"></div>
<div class="kucukyazi" style="margin-top:8px">Konum vermek istemezseniz Ayarlar › Konum’dan il seçebilirsiniz.</div>`);
$("kizDug").onclick = async () => {
const d = $("kizDug"); d.disabled = true; $("kizDurum").textContent = "Konum alınıyor…";
try { const p = await konumAl(); kuranPencereKapat(); if (tekrar) tekrar(p); }
catch (e) { d.disabled = false; $("kizDurum").textContent = e && e.code === 1 ? "İzin hâlâ kapalı. Yukarıdaki adımları uygulayın." : "Yine alınamadı. Açık alanda ya da Wi-Fi açıkken deneyin."; }
};
}
