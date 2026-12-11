const PWA = {
istek: null,                      // Android/Chrome'un "yükle" olayı
sw: null,
destekli: location.protocol === "https:" || location.hostname === "localhost",
ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
anaEkranda() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; },
};
function logoSvg(akt, oran, boy, yuvarlak = true, zemin = true, canli = false) {
const nabiz = canli && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)
? '<animate attributeName="opacity" values="1;.4;1" dur="2.4s" repeatCount="indefinite"/>' : "";
const C = 2 * Math.PI * 31, PAR = C / 5, BOS = 4.4, DOLU = PAR - BOS, BAS = -90 + (BOS / 2) / 31 * 180 / Math.PI;
const gunes = akt === 1, p = akt == null ? null : akt === 0 ? 0 : gunes ? 0 : akt - 1;
const o = gunes ? 1 : Math.max(.08, Math.min(1, oran));
const parca = p == null ? "" : `<circle cx="50" cy="50" r="31" fill="none" stroke="#E8C46A" stroke-width="7" stroke-dasharray="${(DOLU * o).toFixed(2)} ${C.toFixed(2)}" transform="rotate(${(BAS + p * 72).toFixed(2)} 50 50)">${gunes ? "" : nabiz}</circle>`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${boy}" height="${boy}" viewBox="0 0 100 100" aria-hidden="true">`
+ (zemin ? `<rect width="100" height="100" ${yuvarlak ? 'rx="22"' : ""} fill="#152447"/>` : "")
+ `<circle cx="50" cy="50" r="31" fill="none" stroke="#E8C46A" stroke-opacity=".35" stroke-width="7" stroke-dasharray="${DOLU.toFixed(2)} ${BOS}" transform="rotate(${BAS.toFixed(2)} 50 50)"/>`
+ parca
+ `<path d="M36 62V55a14 11 0 0 1 28 0v7z" fill="#E8C46A"/><rect x="49.2" y="36" width="1.6" height="9" fill="#E8C46A"/><rect x="33" y="62" width="34" height="3.5" rx="1.5" fill="#E8C46A"/></svg>`;
}
function logoDurumu(simdi = new Date()) {
if (!DURUM.yer) return { akt: null, oran: 0 };
const vd = vakitDurumu(simdi);
let bas = zaman(simdi, vd.bugun.s[vd.akt]);
if (bas > simdi) bas = zaman(gunEkle(simdi, -1), vakitler(gunEkle(simdi, -1)).s[5]);
const oran = (simdi - bas) / Math.max(1, vd.hedef - bas);
return { akt: vd.akt, oran };
}
PWA.faviconGuncelle = function () {
const { akt, oran } = logoDurumu();
const anahtar = akt + ":" + Math.floor(oran * 20);
if (anahtar === PWA.sonFavicon) return;
PWA.sonFavicon = anahtar;
let l = document.querySelector('link[rel="icon"]');
if (!l) { l = document.createElement("link"); l.rel = "icon"; document.head.appendChild(l); }
l.type = "image/svg+xml";
l.href = "data:image/svg+xml," + encodeURIComponent(logoSvg(akt, oran, 64));
};
window.addEventListener("beforeinstallprompt", e => {
e.preventDefault(); PWA.istek = e;
if (YONLENDIR.aktif === "vakitler") YONLENDIR.yenile();
});
window.addEventListener("appinstalled", () => { PWA.istek = null; sakla("ekle_kapat", true); bildir("Ana ekrana eklendi"); YONLENDIR.yenile(); });
PWA.oneriKarti = function () {
if (!PWA.destekli || PWA.anaEkranda() || oku("ekle_kapat")) return "";
if (!PWA.istek && !PWA.ios) return "";
const ikon = `<div style="flex:none">${logoSvg(logoDurumu().akt, logoDurumu().oran, 52)}</div>`;
const yazi = PWA.ios
? `Alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) basın, <b>Ana Ekrana Ekle</b>'yi seçin. Ezan bildirimleri iPhone'da yalnızca böyle çalışır.`
: `Uygulama gibi tek dokunuşla açılsın, ezan bildirimleri gelsin.`;
return `<section class="kart ekle-kart">${ikon}<div style="min-width:0;flex:1"><b>Ana ekrana ekleyin</b><div class="kucukyazi" style="color:#2b2b2b">${yazi}</div>
<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">${PWA.istek ? `<button class="dug" data-ekle>Ana ekrana ekle</button>` : ""}<button class="dug ikinci" data-ekle-kapat>Daha sonra</button></div></div></section>`;
};
PWA.oneriBagla = function () {
const e = document.querySelector("[data-ekle]");
if (e) e.onclick = async () => { try { PWA.istek.prompt(); const r = await PWA.istek.userChoice; if (r.outcome === "accepted") PWA.istek = null; } catch (x) { } YONLENDIR.yenile(); };
const k = document.querySelector("[data-ekle-kapat]");
if (k) k.onclick = () => { sakla("ekle_kapat", true); YONLENDIR.yenile(); };
};
PWA.kaydet = async function () {
if (!PWA.destekli || !("serviceWorker" in navigator)) return null;
try { PWA.sw = await navigator.serviceWorker.register("/sw.js"); return PWA.sw; } catch (e) { return null; }
};
PWA.kaydet();
setInterval(() => PWA.faviconGuncelle(), 30000);
