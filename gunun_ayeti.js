const GUNUN_AYETLERI = ["2:152", "2:153", "2:186", "2:286", "3:139", "3:159", "3:173", "3:200", "8:46", "9:51", "11:88", "12:87",
"13:28", "14:7", "16:97", "17:23", "20:114", "21:87", "29:69", "31:17", "33:41", "39:53", "40:60", "49:10", "49:13",
"57:4", "59:18", "64:16", "65:3", "67:2", "93:5", "94:5", "94:6", "2:45", "2:155", "3:8", "6:162", "7:23", "18:10", "25:74"];
const GUNUN_AYETI = {
ref(d) {
const g = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
return GUNUN_AYETLERI[((g * 7) % GUNUN_AYETLERI.length + GUNUN_AYETLERI.length) % GUNUN_AYETLERI.length];
},
kayitli(d) { const k = oku("gunun_ayeti"); return k && k.t === anahtar(d) && k.ar ? k : null; },
icerik(k) {
return `<p class="ga-ar" lang="ar" dir="rtl">${esc(k.ar)} ${arapRakam(k.a)}</p><p class="ga-meal">${esc(k.m)}</p>
<div class="r"><span class="kucukyazi">${esc(sureAdi(k.s))} Suresi, ${k.a}. ayet</span><span class="r" style="gap:10px"><button class="bag" data-gapaylas>Paylaş</button><button class="bag" data-gaoku="${k.s}:${k.a}">Oku ›</button></span></div>`;
},
kart(d) {
const k = this.kayitli(d);
return `<section class="kart gunun-ayeti"><div class="kb">📖 Günün ayeti</div><div id="gaIcerik">${k ? this.icerik(k) : '<div class="kucukyazi">Yükleniyor…</div>'}</div></section>`;
},
async doldur(d) {
const e = $("gaIcerik"); if (!e) return;
if (typeof kuranFontYukle === "function") kuranFontYukle();
let k = this.kayitli(d);
if (!k) {
try {
const r = await fetch(`https://api.alquran.cloud/v1/ayah/${this.ref(d)}/editions/quran-uthmani,tr.diyanet`);
const j = await r.json();
if (!j || j.code !== 200 || !Array.isArray(j.data) || j.data.length < 2) throw 0;
const [ar, m] = j.data, s = ar.surah.number, a = ar.numberInSurah;
k = { t: anahtar(d), s, a, ar: besmeleAyir({ s, a, metin: ar.text }), m: m.text };
sakla("gunun_ayeti", k);
} catch (x) { if (e.isConnected) e.closest(".gunun-ayeti").remove(); return; }
}
if (e.isConnected) e.innerHTML = this.icerik(k);
},
bagla() {
const k = this.kayitli(new Date());
document.addEventListener("click", ev => {
const o = ev.target.closest("[data-gaoku]"), p = ev.target.closest("[data-gapaylas]");
if (o) { const [s, a] = o.dataset.gaoku.split(":").map(Number); SAYFA.okuyucu.ac(sayfaBul(s, a), { s, a }); }
if (p) { const k = this.kayitli(new Date()); if (k) paylas(`“${k.m}” (${sureAdi(k.s)} Suresi, ${k.a}. ayet)`).then(bildir); }
});
return k;
},
};
GUNUN_AYETI.bagla();
