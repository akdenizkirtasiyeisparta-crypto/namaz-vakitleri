const AD = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"];
const AD_KISA = ["İms.", "Gün.", "Öğle", "İkin.", "Akş.", "Yatsı"];
const KALAN = ["İmsak vaktine", "Güneşin doğuşuna", "Öğle ezanına", "İkindi ezanına", "Akşam ezanına", "Yatsı ezanına"];
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const GUN_KISA = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const HICRI_AY = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
const RUMI_AY = ["Kânunusani", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Teşrinievvel", "Teşrinisani", "Kânunuevvel"];
const KABE = [21.4225, 39.8262];
const $ = id => document.getElementById(id);
const iki = n => String(n).padStart(2, "0");
const ss = d => iki(d.getHours()) + ":" + iki(d.getMinutes());
const anahtar = d => d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate());
const gunBasi = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const gunEkle = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const gunFark = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
const tarihOku = s => { const [y, m, d] = s.split("-"); return new Date(+y, +m - 1, +d); };
const uzunTarih = d => `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()} ${GUNLER[d.getDay()]}`;
const kisaTarih = d => `${d.getDate()} ${AYLAR[d.getMonth()]} ${GUNLER[d.getDay()]}`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const baslik = s => s.toLocaleLowerCase("tr").replace(/(^|\s)\S/g, c => c.toLocaleUpperCase("tr"));
const sakla = (k, v) => { try { localStorage.setItem("nv_" + k, JSON.stringify(v)); } catch (e) { } };
const oku = k => { try { return JSON.parse(localStorage.getItem("nv_" + k)); } catch (e) { return null; } };
const zaman = (d, s) => { const [h, m] = s.split(":"); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +h, +m); };
const IKON = {
kible: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
zikir: '<circle cx="12" cy="5" r="2"/><circle cx="6" cy="9" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="7" cy="15" r="2"/><circle cx="17" cy="15" r="2"/><path d="M12 17v4"/>',
takvim: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
ay: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
esma: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
kuran: '<path d="M2.5 5.5C5 4 8.5 4 12 6c3.5-2 7-2 9.5-.5V19c-2.5-1.5-6-1.5-9.5.5-3.5-2-7-2-9.5-.5z"/><path d="M12 6v13.5"/>',
cetele: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 14l1.5 1.5L12 13M14 8.5h3M14 14.5h3"/>',
kitap: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6M8 11h6"/>',
paylas: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6"/>',
ayar: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
cami: '<path d="M4 21V12a8 6 0 0 1 16 0v9z"/><path d="M12 3v3M2 21h20"/>',
yaprak: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 7h14M9 12h6M9 16h4"/>',
geri: '<path d="M15 18l-6-6 6-6"/>',
konum: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const ikon = (ad, renk = "currentColor", boy = 24) =>
`<svg width="${boy}" height="${boy}" viewBox="0 0 24 24" fill="none" stroke="${renk}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[ad]}</svg>`;
const CAMI_SILUET = `<svg class="cami" viewBox="0 0 320 54" preserveAspectRatio="none" aria-hidden="true"><g fill="#0C1733"><path d="M116 54V38a44 32 0 0 1 88 0v16z"/><path d="M82 54v-9a23 17 0 0 1 46 0v9z"/><path d="M192 54v-9a23 17 0 0 1 46 0v9z"/><rect x="159" y="4" width="2" height="9"/><circle cx="160" cy="4" r="2.6"/><rect x="62" y="10" width="8" height="44"/><path d="M62 10l4-13 4 13z"/><rect x="60" y="22" width="12" height="3"/><rect x="250" y="10" width="8" height="44"/><path d="M250 10l4-13 4 13z"/><rect x="248" y="22" width="12" height="3"/></g></svg>`;
const rad = d => d * Math.PI / 180, der = x => x * 180 / Math.PI, mod = (a, b) => ((a % b) + b) % b;
function gunesKonumu(jd) {
const D = jd - 2451545, G = mod(357.529 + .98560028 * D, 360), q = mod(280.459 + .98564736 * D, 360);
const L = mod(q + 1.915 * Math.sin(rad(G)) + .02 * Math.sin(rad(2 * G)), 360), e = 23.439 - .00000036 * D;
const ra = mod(der(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
return [der(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), mod(q / 15 - ra + 12, 24) - 12];
}
function julian(y, m, d) { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
function hesapla(t, lat, lng) {
const tz = -t.getTimezoneOffset() / 60, jd = julian(t.getFullYear(), t.getMonth() + 1, t.getDate()) - lng / 360;
const orta = x => mod(12 - gunesKonumu(jd + x)[1], 24);
const aci = (a, x, once) => {
const dc = gunesKonumu(jd + x)[0];
let c = (-Math.sin(rad(a)) - Math.sin(rad(dc)) * Math.sin(rad(lat))) / (Math.cos(rad(dc)) * Math.cos(rad(lat)));
c = Math.max(-1, Math.min(1, c));
const h = der(Math.acos(c)) / 15, n = orta(x);
return once ? n - h : n + h;
};
const ikindi = x => { const dc = gunesKonumu(jd + x)[0]; return aci(-der(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - dc)))))), x, false); };
let s = [5, 6, 12, 13, 18, 18];
for (let i = 0; i < 2; i++) { const p = s.map(v => v / 24); s = [aci(18, p[0], true), aci(.833, p[1], true), orta(p[2]), ikindi(p[3]), aci(.833, p[4], false), aci(17, p[5], false)]; }
const temkin = [0, -7, 5, 4, 7, 0];
return s.map((h, i) => { const dk = Math.floor((h + tz - lng / 15 + temkin[i] / 60) * 60 + .5); return iki(Math.floor(dk / 60) % 24) + ":" + iki(dk % 60); });
}
function kibleAcisi(lat, lng) {
const f1 = rad(lat), f2 = rad(KABE[0]), dl = rad(KABE[1] - lng);
return mod(der(Math.atan2(Math.sin(dl), Math.cos(f1) * Math.tan(f2) - Math.sin(f1) * Math.cos(dl))), 360);
}
function mesafe(a, b, c, d) {
const p1 = rad(a), p2 = rad(c), dp = p2 - p1, dl = rad(d - b);
return 2 * 6371 * Math.asin(Math.sqrt(Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2));
}
function enYakinIl(lat, lng) { let en = null, m = 1e9; for (const i of IL) { const x = mesafe(lat, lng, i[1], i[2]); if (x < m) { m = x; en = i; } } return [en, m]; }
const HICRI_TABLO = [["2026-11-10", 5, 1448], ["2026-12-10", 6, 1448], ["2027-01-09", 7, 1448], ["2027-02-08", 8, 1448], ["2027-03-09", 9, 1448], ["2027-04-08", 10, 1448], ["2027-05-07", 11, 1448], ["2027-06-06", 0, 1449], ["2027-07-05", 1, 1449], ["2027-08-03", 2, 1449], ["2027-09-02", 3, 1449], ["2027-10-01", 4, 1449], ["2027-10-31", 5, 1449], ["2027-11-29", 6, 1449]];
function hicri(d) {
const g = gunBasi(d);
for (let i = HICRI_TABLO.length - 1; i >= 0; i--) {
const [t, ay, yil] = HICRI_TABLO[i], bas = tarihOku(t), gun = gunFark(g, bas) + 1;
if (gun >= 1) { if (gun <= 30) return { gun, ay, yil, metin: `${gun} ${HICRI_AY[ay]} ${yil}` }; break; }
}
try {
const p = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(g);
const v = k => +p.find(x => x.type === k).value;
return { gun: v("day"), ay: v("month") - 1, yil: v("year"), metin: `${v("day")} ${HICRI_AY[v("month") - 1]} ${v("year")}` };
} catch (e) { return { gun: 0, ay: 0, yil: 0, metin: "" }; }
}
function rumi(d) {
const g = gunBasi(d), j = gunEkle(g, -13), yil = g < new Date(g.getFullYear(), 2, 14) ? g.getFullYear() - 585 : g.getFullYear() - 584;
return `${j.getDate()} ${RUMI_AY[j.getMonth()]} ${yil}`;
}
function kasimHizir(d) {
const g = gunBasi(d), hb = new Date(g.getFullYear(), 4, 6), kb = new Date(g.getFullYear(), 10, 8);
if (g >= hb && g < kb) return "Hızır " + (gunFark(g, hb) + 1);
const bas = g < hb ? new Date(g.getFullYear() - 1, 10, 8) : kb;
return "Kasım " + (gunFark(g, bas) + 1);
}
const devre = d => kasimHizir(d).startsWith("Kasım") ? "Kış devresi" : "Yaz devresi";
function olaylar(d) {
const k = anahtar(d), l = [];
for (const [t, ad, tur] of DINI) if (t === k) l.push({ tarih: gunBasi(d), ad, dini: true, tur });
for (const [ay, gun, ad] of HALK) if (ay === d.getMonth() + 1 && gun === d.getDate()) l.push({ tarih: gunBasi(d), ad, dini: false, tur: "" });
return l;
}
function yaklasanlar(bas, n) { const l = []; for (let i = 0; i <= n; i++) l.push(...olaylar(gunEkle(bas, i))); return l; }
function enYakinOzelGun(d) {
const h = yaklasanlar(d, 60), ilk = h.find(o => o.dini);
if (ilk) return h.find(o => o.dini && o.tur && gunFark(o.tarih, ilk.tarih) === 0) || ilk;
return h.find(o => gunFark(o.tarih, d) <= 15) || null;
}
const kalanYazi = n => n === 0 ? "Bugün" : n === 1 ? "Yarın" : n + " gün sonra";
const TUR_ADI = { ayet: "Ayet", hadis: "Hadis", soz: "Yunus Emre" };
function sozSec(d, vakit) {
const gunNo = gunFark(d, new Date(2026, 0, 1));
const i = mod(gunNo * 6 + vakit, SOZ.length);
return { i, tur: SOZ[i][0], metin: SOZ[i][1], kaynak: SOZ[i][2] };
}
const DURUM = { yer: null, resmi: null, kaynak: "" };
(function () {
const y = oku("yer");
if (y && isFinite(y.lat) && isFinite(y.lng) && Math.abs(y.lat) <= 90 && Math.abs(y.lng) <= 180 && typeof y.il === "string" && typeof y.ad === "string") DURUM.yer = y;
})();
async function diyanetVakitleri(ilAdi) {
const SA = /^([01]\d|2[0-3]):[0-5]\d$/, TR = /^\d{2}\.\d{2}\.\d{4}$/;
const gecerli = g => g && Object.values(g).every(x => Array.isArray(x.s) && x.s.length === 6 && x.s.every(t => SA.test(t)));
const onb = oku("diyanet_" + ilAdi);
if (onb && onb.zaman > Date.now() - 6 * 3600e3 && gecerli(onb.gunler)) return onb.gunler;
const al = async u => {
const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
try { const x = await fetch(u, { signal: c.signal }); if (!x.ok) throw 0; return await x.json(); } finally { clearTimeout(t); }
};
const b = "https://ezanvakti.emushaf.net";
const iller = await al(b + "/sehirler/2");
const il = iller.find(x => String(x.SehirAdi).toLocaleUpperCase("tr") === ilAdi); if (!il) throw 0;
const ilceler = await al(b + "/ilceler/" + encodeURIComponent(il.SehirID));
const ilce = ilceler.find(x => String(x.IlceAdi).toLocaleUpperCase("tr") === ilAdi) || ilceler[0];
const v = await al(b + "/vakitler/" + encodeURIComponent(ilce.IlceID));
const gunler = {};
for (const x of v) {
if (!x || !TR.test(String(x.MiladiTarihKisa))) continue;
const s = [x.Imsak, x.Gunes, x.Ogle, x.Ikindi, x.Aksam, x.Yatsi].map(String);
if (!s.every(t => SA.test(t))) continue;
const [d, m, y] = x.MiladiTarihKisa.split(".");
gunler[y + "-" + m + "-" + d] = { s };
}
if (Object.keys(gunler).length < 7) throw 0;
sakla("diyanet_" + ilAdi, { zaman: Date.now(), gunler });
return gunler;
}
function vakitler(d) {
const r = DURUM.resmi && DURUM.resmi[anahtar(d)];
if (r) return { s: r.s, resmi: true };
return { s: hesapla(d, DURUM.yer.lat, DURUM.yer.lng), resmi: false };
}
function vakitDurumu(simdi) {
const bugun = vakitler(simdi);
let akt = -1, sir = -1, hedef = null;
bugun.s.forEach((s, i) => { if (zaman(simdi, s) <= simdi) akt = i; });
for (let i = 0; i < 6; i++) { const z = zaman(simdi, bugun.s[i]); if (z > simdi) { sir = i; hedef = z; break; } }
if (!hedef) { const y = gunEkle(simdi, 1); hedef = zaman(y, vakitler(y).s[0]); sir = 0; }
if (akt < 0) akt = 5;
return { bugun, akt, sir, hedef };
}
async function yerAyarla(y) {
DURUM.yer = y; sakla("yer", y); DURUM.resmi = null; DURUM.kaynak = "";
konumPenceresi(false); YONLENDIR.yenile();
try {
DURUM.resmi = await diyanetVakitleri(y.il);
DURUM.kaynak = y.gps ? `Diyanet vakitleri (${baslik(y.il)} il merkezi)` : "Diyanet İşleri Başkanlığı vakitleri";
} catch (e) {
DURUM.kaynak = y.gps ? "Konumunuza göre Diyanet yöntemiyle hesaplandı" : "Diyanet yöntemiyle hesaplandı (1-2 dk fark olabilir)";
}
YONLENDIR.yenile();
if (typeof PWA !== "undefined") PWA.faviconGuncelle();
if (typeof BILDIRIM !== "undefined" && !yerAyarla.ilk) BILDIRIM.guncelle(false).catch(() => { });
yerAyarla.ilk = false;
}
function konumGuncelle(p) {
const y = DURUM.yer; if (!y || !y.gps) return false;
const lat = p.coords.latitude, lng = p.coords.longitude, metre = mesafe(y.lat, y.lng, lat, lng) * 1000;
if (metre < 15) return false;
const [il, km] = enYakinIl(lat, lng);
const yeni = { lat, lng, il: il[0], ad: km < 40 ? baslik(il[0]) : "Konumunuz", gps: true, dogruluk: Math.round(p.coords.accuracy) };
if (yeni.il !== y.il || yeni.ad !== y.ad) { yerAyarla(yeni); return true; }
DURUM.yer = yeni; sakla("yer", yeni);
if (typeof BILDIRIM !== "undefined" && metre > 1000) BILDIRIM.guncelle(false).catch(() => { });
return true;
}
function konumTazele() {
if (!DURUM.yer || !DURUM.yer.gps || !navigator.geolocation) return;
navigator.geolocation.getCurrentPosition(p => { if (konumGuncelle(p)) YONLENDIR.yenile(); }, () => { }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
}
function konumPenceresi(ac) {
const p = $("konumPencere");
p.classList.toggle("gizli", !ac);
if (ac) { $("konumUyari").classList.add("gizli"); $("konumKapat").classList.toggle("gizli", !DURUM.yer); }
}
function konumKur() {
$("ilSec").innerHTML = '<option value="">İl seçin…</option>' + IL.map((i, n) => `<option value="${n}">${esc(baslik(i[0]))}</option>`).join("");
const uyar = m => { const u = $("konumUyari"); u.textContent = m; u.classList.toggle("gizli", !m); };
$("gpsDug").onclick = () => {
if (!navigator.geolocation) { uyar("Bu tarayıcı konum desteklemiyor. Listeden il seçin."); return; }
const d = $("gpsDug"); d.disabled = true; d.textContent = "Konum alınıyor…";
const kullan = p => {
const lat = p.coords.latitude, lng = p.coords.longitude, [il, km] = enYakinIl(lat, lng);
yerAyarla({ lat, lng, il: il[0], ad: km < 40 ? baslik(il[0]) : "Konumunuz", gps: true, dogruluk: Math.round(p.coords.accuracy) });
};
konumAl().then(p => { d.disabled = false; d.textContent = "📍 Konumumu kullan"; kullan(p); }, e => {
d.disabled = false; d.textContent = "📍 Konumumu kullan";
uyar(e.code === 1 ? "Konum izni verilmedi. Açılan pencerede nasıl izin verileceği anlatılıyor; ya da listeden il seçin." : "Konum alınamadı. Tekrar deneyin ya da il seçin.");
konumIzinPenceresi(e.code, kullan);
});
};
$("ilSec").onchange = e => { const i = IL[+e.target.value]; if (i) yerAyarla({ lat: i[1], lng: i[2], il: i[0], ad: baslik(i[0]), gps: false }); };
$("konumKapat").onclick = () => konumPenceresi(false);
}
async function paylas(metin) {
try { if (navigator.share) { await navigator.share({ text: metin }); return "Paylaşıldı"; } } catch (e) { if (e && e.name === "AbortError") return ""; }
try { await navigator.clipboard.writeText(metin); return "Kopyalandı, istediğiniz yere yapıştırabilirsiniz"; } catch (e) { }
return "Paylaşılamadı";
}
function bildir(m) {
if (!m) return;
const t = $("tost"); t.textContent = m; t.classList.add("acik");
clearTimeout(bildir.z); bildir.z = setTimeout(() => t.classList.remove("acik"), 2600);
}
function sayfaBasligi(b, alt, geri) {
return `<div class="ust kucuk"><div class="r">${geri ? `<button class="geri" data-git="vakitler" aria-label="Geri">${ikon("geri", "#fff")}</button>` : ""}<div style="flex:1;min-width:0"><h1>${esc(b)}</h1>${alt ? `<div class="altyazi">${esc(alt)}</div>` : ""}</div></div>${CAMI_SILUET}</div>`;
}
function kart(baslikMetni, icerik, ek = "") { return `<section class="kart" ${ek}>${baslikMetni ? `<div class="kb">${esc(baslikMetni)}</div>` : ""}${icerik}</section>`; }
const SAYFA = {};
const SEKMELER = ["vakitler", "kible", "imsakiye", "takvim", "ayarlar"];
const YONLENDIR = {
aktif: "vakitler",
git(ad) { if (!SAYFA[ad]) ad = "vakitler";
if (ad === this.aktif && SAYFA[ad].cik) SAYFA[ad].cik(); if (location.hash !== "#" + ad) history.pushState(null, "", "#" + ad); this.goster(ad); },
goster(ad) {
if (this.aktif !== ad && SAYFA[this.aktif] && SAYFA[this.aktif].cik) SAYFA[this.aktif].cik();
this.aktif = ad;
const sekme = SEKMELER.includes(ad) ? ad : (SAYFA[ad].sekme || "vakitler");
document.querySelectorAll("nav.alt button").forEach(b => b.classList.toggle("on", b.dataset.git === sekme));
this.yenile(); window.scrollTo(0, 0);
},
yenile() {
const s = SAYFA[this.aktif];
if (!DURUM.yer && s.konumGerekli !== false) { $("icerik").innerHTML = sayfaBasligi("Namaz Vakitleri", "Konumunuzu seçin", false); konumPenceresi(true); return; }
$("icerik").innerHTML = s.ciz();
if (s.sonra) s.sonra();
},
saniye() { const s = SAYFA[this.aktif]; if (DURUM.yer && s && s.saniye) s.saniye(); },
};
document.addEventListener("click", e => {
const b = e.target.closest("[data-git]");
if (b) { e.preventDefault(); YONLENDIR.git(b.dataset.git); }
});
const hashSayfa = () => { const h = location.hash.slice(1); return Object.prototype.hasOwnProperty.call(SAYFA, h) ? h : "vakitler"; };
window.addEventListener("popstate", () => YONLENDIR.goster(hashSayfa()));
