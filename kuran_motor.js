const KURAN_API = "https://api.alquran.cloud/v1/page/";
const KURAN_SES = "https://cdn.islamic.network/quran/audio/";
const BESMELE_BAS = "بِسْمِ";
const KAYAR_VARSAYILAN = { hafiz: "ar.alafasy", okuma: "ar", meal: "tr.vakfi", gorunum: "mushaf", okunus: false, boy: 24, hiz: 1, tekrar: 1, sigdir: true, son: null };
const KAYAR = Object.assign({}, KAYAR_VARSAYILAN, oku("kuran") || {});
if (!KURAN_HAFIZ.some(h => h[0] === KAYAR.hafiz)) KAYAR.hafiz = KAYAR_VARSAYILAN.hafiz;
if (!KURAN_MEAL.some(m => m[0] === KAYAR.meal)) KAYAR.meal = KAYAR_VARSAYILAN.meal;
if (!KAYAR.mealV2) { if (KAYAR.meal === "tr.diyanet") KAYAR.meal = "tr.vakfi"; KAYAR.mealV2 = true; sakla("kuran", KAYAR); }
if (!KURAN_OKUMA.some(m => m[0] === KAYAR.okuma)) KAYAR.okuma = "ar";
if (!KURAN_HIZLAR.includes(KAYAR.hiz)) KAYAR.hiz = 1;
if (!["mushaf", "ayet"].includes(KAYAR.gorunum)) KAYAR.gorunum = "mushaf";
KAYAR.boy = Math.min(44, Math.max(18, Number(KAYAR.boy) || 24));
if (!KAYAR.boyV2) { if (KAYAR.boy === 28) KAYAR.boy = 24; KAYAR.boyV2 = true; sakla("kuran", KAYAR); }
const KURAN_TEKRAR = [[1, "1 kez"], [3, "3 kez"], [5, "5 kez"], [10, "10 kez"], [0, "Sürekli"]];
if (!KURAN_TEKRAR.some(t => t[0] === KAYAR.tekrar)) KAYAR.tekrar = 1;
const kayarSakla = () => sakla("kuran", KAYAR);
const kAnahtar = (s, a) => s * 1000 + a;
function sayfaBul(s, a) {
const k = kAnahtar(s, a); let lo = 0, hi = KURAN_SAYFA.length - 1;
while (lo < hi) { const m = (lo + hi + 1) >> 1; if (kAnahtar(...KURAN_SAYFA[m]) <= k) lo = m; else hi = m - 1; }
return lo + 1;
}
function cuzBul(s, a) {
const k = kAnahtar(s, a); let c = 1;
KURAN_CUZ.forEach(([x, y], i) => { if (kAnahtar(x, y) <= k) c = i + 1; });
return c;
}
const cuzSayfasi = c => sayfaBul(...KURAN_CUZ[c - 1]);
const sureSayfasi = s => sayfaBul(s, 1);
const sureAdi = s => KURAN_SURE_TR[s - 1] || "";
const arapRakam = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const hafizBilgi = id => KURAN_HAFIZ.find(h => h[0] === id) || KURAN_HAFIZ[0];
const sesAdresi = (ed, br, no) => `${KURAN_SES}${br}/${ed}/${no}.mp3`;
const KURAN_ONBELLEK = new Map();
async function kuranSayfaGetir(n, ed) {
n = Math.min(604, Math.max(1, Math.round(Number(n) || 1)));
const k = ed + ":" + n;
if (KURAN_ONBELLEK.has(k)) return KURAN_ONBELLEK.get(k);
const is = (async () => {
let j, son;
for (let d = 0; d < 3 && !j; d++) {
try {
const c = new AbortController(), z = setTimeout(() => c.abort(), 12000);
const r = await fetch(KURAN_API + n + "/" + encodeURIComponent(ed), { signal: c.signal }).finally(() => clearTimeout(z));
if (!r.ok) throw new Error("Sunucu yanıtı: " + r.status);
j = await r.json();
} catch (e) { son = e; if (d < 2) await new Promise(r => setTimeout(r, 700 * (d + 1))); }
}
if (!j) throw son;
if (!j || j.code !== 200 || !j.data || !Array.isArray(j.data.ayahs)) throw new Error("Beklenmeyen veri");
return j.data.ayahs.map(x => ({
no: Number(x.number) | 0,
s: Number(x.surah && x.surah.number) | 0,
a: Number(x.numberInSurah) | 0,
metin: String(x.text || "").replace(/^\uFEFF/, ""),
})).filter(x => x.no > 0 && x.no <= 6236 && x.s >= 1 && x.s <= 114 && x.a >= 1);
})();
KURAN_ONBELLEK.set(k, is);
is.catch(() => KURAN_ONBELLEK.delete(k));
if (KURAN_ONBELLEK.size > 120) KURAN_ONBELLEK.delete(KURAN_ONBELLEK.keys().next().value);
return is;
}
function besmeleAyir(ay) {
if (ay.a === 1 && ay.s !== 1 && ay.s !== 9 && ay.metin.startsWith(BESMELE_BAS)) {
const p = ay.metin.split(" ");
return p.slice(4).join(" ").trim();
}
return ay.metin;
}
const QC_SES = "https://api.quran.com/api/v4/recitations/";
const QC_ONBELLEK = new Map();
function qcSesGetir(id, n) {
const k = id + ":" + n;
if (QC_ONBELLEK.has(k)) return QC_ONBELLEK.get(k);
const is = (async () => {
const r = await fetch(`${QC_SES}${encodeURIComponent(id)}/by_page/${n}?fields=segments&per_page=50`);
if (!r.ok) throw new Error("Sunucu yanıtı: " + r.status);
const j = await r.json(), m = {};
for (const f of (j && Array.isArray(j.audio_files) ? j.audio_files : [])) {
const vk = String(f.verse_key || ""), u = String(f.url || "");
if (!/^\d{1,3}:\d{1,3}$/.test(vk) || !/^[\w./-]+\.mp3$/.test(u.replace(/^\/\//, ""))) continue;
const url = u.startsWith("//") ? "https:" + u : "https://verses.quran.com/" + u.replace(/^\/+/, "");
const seg = (Array.isArray(f.segments) ? f.segments : []).filter(s => Array.isArray(s) && s.length >= 4 && s.slice(0, 4).every(Number.isFinite)).map(s => [s[1], s[2], s[3]]);
m[vk] = { url, seg };
}
return m;
})();
QC_ONBELLEK.set(k, is);
is.catch(() => QC_ONBELLEK.delete(k));
if (QC_ONBELLEK.size > 40) QC_ONBELLEK.delete(QC_ONBELLEK.keys().next().value);
return is;
}
function mealOk(no, p) {
const once = mealOk.e && mealOk.e.isConnected ? mealOk.e : null;
if (no == null || p == null) { if (once) once.classList.remove("simdi"); mealOk.e = null; return; }
const l = document.querySelectorAll(`.ayetblok[data-ayet="${no}"] .mk, .ayet[data-ayet="${no}"] .mk`);
if (!l.length) { if (once) once.classList.remove("simdi"); mealOk.e = null; return; }
const i = typeof p === "number" ? p - 1 : Math.floor(p.oran * l.length);
const w = l[Math.max(0, Math.min(l.length - 1, i))];
if (w === once) return;
if (once) once.classList.remove("simdi");
w.classList.add("simdi"); mealOk.e = w;
}
function kelimeSar(metin) {
const l = [];
for (const t of String(metin).split(/\s+/)) {
if (!t) continue;
if (l.length && !/[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]/.test(t)) l[l.length - 1] += " " + t; else l.push(t);
}
return l.map(k => `<span class="mk">${esc(k)}</span>`).join(" ");
}
const KCALAR = {
ses: new Audio(), on: new Audio(),
sira: [], i: -1, sayfa: 0, caliyor: false, tek: false, surum: 0, kilit: null, hataSay: 0,
tekrarSay: 1, dongu: null,
get tekrarHedef() { return this.dongu ? 0 : (KAYAR.tekrar || 0); },
get simdiki() { return this.sira[this.i] || null; },
async qcHazirla(sayfa) {
const h = hafizBilgi(KAYAR.hafiz);
this.qc = null; this.besmeleUrl = sesAdresi(h[0], h[2], 1);
if (h[3] && KAYAR.okuma !== "tr") {
const [qc, s1] = await Promise.all([qcSesGetir(h[3], sayfa).catch(() => null), qcSesGetir(h[3], 1).catch(() => null)]);
this.qc = qc; if (s1 && s1["1:1"]) this.besmeleUrl = s1["1:1"].url;
}
},
siraKur(ayetler, bas) {
const h = hafizBilgi(KAYAR.hafiz), [med, , mbr] = KURAN_SESLI_MEAL, l = [], qc = this.qc || {};
ayetler.forEach(ay => {
const q = qc[ay.s + ":" + ay.a];
if (ay.a === 1 && ay.s !== 1 && ay.s !== 9) {
if (KAYAR.okuma !== "tr") l.push({ ...ay, tur: "ar", besmele: true, url: this.besmeleUrl || sesAdresi(h[0], h[2], 1), seg: null });
if (KAYAR.okuma !== "ar") l.push({ ...ay, tur: "tr", besmele: true, url: sesAdresi(med, mbr, 1) });
}
if (KAYAR.okuma !== "tr") l.push({ ...ay, tur: "ar", url: q ? q.url : sesAdresi(h[0], h[2], ay.no), seg: q ? q.seg : null });
if (KAYAR.okuma !== "ar") l.push({ ...ay, tur: "tr", url: sesAdresi(med, mbr, ay.no) });
});
const k = l.findIndex(x => x.no === bas);
return [l, k < 0 ? 0 : k];
},
async baslat(sayfa, ayetNo, dongu) {
this.dongu = dongu || null;
try {
const [ay] = await Promise.all([kuranSayfaGetir(sayfa, "quran-uthmani"), this.qcHazirla(sayfa)]);
const [l, k] = this.siraKur(ay, ayetNo == null ? ay[0].no : ayetNo);
this.sira = l; this.i = k; this.sayfa = sayfa; this.hataSay = 0; this.tek = false; this.tekrarSay = 1;
this.cal();
} catch (e) { bildir("Kur'an sayfası indirilemedi. İnternet bağlantınızı kontrol edin."); }
},
tekCal(x, sayfa) { this.sira = [x]; this.i = 0; this.sayfa = sayfa; this.tek = true; this.hataSay = 0; this.cal(); },
listeCal(l, sayfa) { this.dongu = null; this.sira = l; this.i = 0; this.sayfa = sayfa; this.tek = true; this.hataSay = 0; this.tekrarSay = 1; this.cal(); },
cal() {
const x = this.simdiki; if (!x) return;
this.surum++;
this.ses.src = x.url; this.ses.playbackRate = KAYAR.hiz; this.ses.preservesPitch = true;
const p = this.ses.play();
if (p && p.catch) p.catch(e => { if (e && e.name === "AbortError") return; this.caliyor = false; this.guncelle(); });
this.caliyor = true;
if (!x.ga) { KAYAR.son = { sayfa: this.sayfa, s: x.s, a: x.a }; kayarSakla(); }
const sonraki = this.sira[this.i + 1];
if (sonraki) { this.on.preload = "auto"; this.on.src = sonraki.url; }
else if (this.sayfa < 604) kuranSayfaGetir(this.sayfa + 1, "quran-uthmani").catch(() => { });
this.medya(); this.kilitAl(); this.guncelle(); this.okDongu();
},
okDongu() {
cancelAnimationFrame(this.raf);
const adim = () => { this.okGuncelle(); if (this.caliyor) this.raf = requestAnimationFrame(adim); };
this.raf = requestAnimationFrame(adim);
},
okGuncelle() {
if (typeof kitapOk !== "function") return;
const x = this.simdiki;
if (!x || x.tur !== "ar" || x.besmele) { kitapOk(null); mealOk(null); return; }
const ms = this.ses.currentTime * 1000 + 90;
let p = null;
if (x.seg && x.seg.length) { p = x.seg[0][0]; for (const s of x.seg) { if (ms >= s[1]) p = s[0]; else break; } }
else if (this.ses.duration > 0) p = { oran: this.ses.currentTime / this.ses.duration };
kitapOk(x.no, p); mealOk(x.no, p);
},
duraklat() { this.ses.pause(); this.caliyor = false; this.kilitBirak(); this.guncelle(); },
devam() {
if (!this.simdiki) return;
if (!this.ses.src) return this.cal();
this.ses.playbackRate = KAYAR.hiz;
const p = this.ses.play(); if (p && p.catch) p.catch(() => { });
this.caliyor = true; this.kilitAl(); this.guncelle(); this.okDongu();
},
degistir() { this.caliyor ? this.duraklat() : this.devam(); },
async atla(yon) {
const x = this.simdiki; if (!x) return;
this.tekrarSay = 1; this.dongu = null;
let j = this.i;
do { j += yon; } while (this.sira[j] && this.sira[j].no === x.no);
if (yon < 0) { const no = this.sira[j] ? this.sira[j].no : null; while (this.sira[j - 1] && this.sira[j - 1].no === no) j--; }
if (this.sira[j]) { this.i = j; this.cal(); return; }
const yeni = this.sayfa + yon;
if (yeni < 1 || yeni > 604) return;
const ay = await kuranSayfaGetir(yeni, "quran-uthmani").catch(() => null);
if (!ay) return bildir("Sayfa indirilemedi.");
await this.baslat(yeni, yon > 0 ? ay[0].no : ay[ay.length - 1].no);
},
async bitti() {
this.hataSay = 0;
if (this.tek) { if (this.i + 1 < this.sira.length) { this.i++; this.cal(); return; } this.tek = false; this.durdur(); return; }
const x = this.simdiki, hedef = this.tekrarHedef;
if (x && hedef !== 1 && (!this.sira[this.i + 1] || this.sira[this.i + 1].no !== x.no)) {
if (hedef === 0 || this.tekrarSay < hedef) {
let j = this.i; while (this.sira[j - 1] && this.sira[j - 1].no === x.no && !this.sira[j - 1].besmele) j--;
this.tekrarSay++; this.i = j; this.cal(); return;
}
this.tekrarSay = 1;
}
if (this.i + 1 < this.sira.length) { this.i++; this.cal(); return; }
if (typeof HATIM !== "undefined") HATIM.sayfaOkundu(this.sayfa, "ses");
if (this.sayfa >= 604) { this.durdur(); bildir("Hatim tamamlandı. Allah kabul etsin."); return; }
await this.baslat(this.sayfa + 1, null);
},
ayetDongu(sayfa, no) { this.baslat(sayfa, no, no); },
donguBitir() { this.dongu = null; this.tekrarSay = 1; this.guncelle(); },
durdur() {
this.surum++; this.tek = false; this.dongu = null; this.tekrarSay = 1;
this.ses.pause(); this.ses.removeAttribute("src"); this.ses.load();
this.sira = []; this.i = -1; this.caliyor = false; this.kilitBirak(); this.guncelle();
},
hizAyarla(h) { KAYAR.hiz = h; kayarSakla(); this.ses.playbackRate = h; this.guncelle(); },
yenidenKur() {
const x = this.simdiki; if (!x || this.tek) return;
const devamEt = this.caliyor, surum = this.surum;
Promise.all([kuranSayfaGetir(this.sayfa, "quran-uthmani"), this.qcHazirla(this.sayfa)]).then(([ay]) => {
if (surum !== this.surum) return;
const [l, k] = this.siraKur(ay, x.no); this.sira = l; this.i = k;
if (devamEt) this.cal(); else { this.ses.removeAttribute("src"); this.guncelle(); }
}).catch(() => { });
},
kilitAl() {
if (this.kilit || !("wakeLock" in navigator) || document.visibilityState !== "visible") return;
navigator.wakeLock.request("screen").then(k => { this.kilit = k; k.addEventListener("release", () => { this.kilit = null; }); }).catch(() => { });
},
kilitBirak() { if (this.kilit) { this.kilit.release().catch(() => { }); this.kilit = null; } },
medya() {
if (!("mediaSession" in navigator)) return;
const x = this.simdiki; if (!x) return;
try {
navigator.mediaSession.metadata = new MediaMetadata({
title: x.besmele ? `${sureAdi(x.s)} • Besmele` : `${sureAdi(x.s)} ${x.a}. ayet`,
artist: x.tur === "tr" ? KURAN_SESLI_MEAL[1] : hafizBilgi(KAYAR.hafiz)[1],
album: `Kur'an-ı Kerim • Sayfa ${this.sayfa}`,
artwork: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
});
navigator.mediaSession.setActionHandler("play", () => this.devam());
navigator.mediaSession.setActionHandler("pause", () => this.duraklat());
navigator.mediaSession.setActionHandler("nexttrack", () => this.atla(1));
navigator.mediaSession.setActionHandler("previoustrack", () => this.atla(-1));
} catch (e) { }
},
guncelle() {
const c = $("kuranCalar"), x = this.simdiki;
document.body.classList.toggle("calar-acik", !!x);
if (!c) return;
c.classList.toggle("gizli", !x);
if (x) {
$("kcBaslik").textContent = x.besmele ? `${sureAdi(x.s)} • Besmele` : `${sureAdi(x.s)} • ${x.a}. ayet`;
const h = this.tek ? 1 : this.tekrarHedef;
$("kcAlt").textContent = (x.tur === "tr" ? "Türkçe meal" : hafizBilgi(KAYAR.hafiz)[1]) + ` • Sayfa ${this.sayfa}`
+ (h === 1 ? "" : ` • 🔁 ${this.tekrarSay}${h ? "/" + h : ""}`);
$("kcOynat").innerHTML = this.caliyor ? KIKON.dur : KIKON.oynat;
$("kcOynat").setAttribute("aria-label", this.caliyor ? "Duraklat" : "Oynat");
$("kcHiz").textContent = String(KAYAR.hiz).replace(".", ",") + "×";
}
const gaCal = !!(x && x.ga);
document.querySelectorAll("[data-gaoku]").forEach(b => { b.textContent = gaCal ? "■ Durdur" : "▶ Oku"; });
document.querySelectorAll(".gunun-ayeti").forEach(e => e.classList.toggle("ga-caliyor", gaCal));
document.querySelectorAll("[data-odinle]").forEach(b => { b.textContent = x && x.ogren === b.dataset.odinle ? "■ Durdur" : "▶ Dinle (hafız)"; });
document.querySelectorAll(".okunan").forEach(e => e.classList.remove("okunan"));
if (typeof kitapVurgu === "function") kitapVurgu(x && !x.besmele ? x.no : null);
if ((!x || x.besmele) && typeof kitapOk === "function") kitapOk(null);
if (x) {
const hepsi = document.querySelectorAll(x.besmele ? `[data-besmele="${x.s}"]` : `[data-ayet="${x.no}"]`), e = hepsi[0];
if (e) {
hepsi.forEach(k => k.classList.add("okunan"));
const r = e.getBoundingClientRect(), alt = window.innerHeight - 150;
if (r.top < 70 || r.bottom > alt) window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 86), behavior: "smooth" });
}
}
if (typeof SAYFA !== "undefined" && SAYFA.okuyucu && YONLENDIR.aktif === "okuyucu") SAYFA.okuyucu.takip();
},
};
KCALAR.ses.addEventListener("ended", () => KCALAR.bitti());
KCALAR.ses.addEventListener("error", () => {
if (!KCALAR.simdiki || !KCALAR.ses.getAttribute("src")) return;
KCALAR.hataSay++;
if (KCALAR.hataSay > 3 || !navigator.onLine) { KCALAR.duraklat(); bildir("Ses indirilemedi. İnternet bağlantınızı kontrol edin."); return; }
bildir("Bu ayetin sesi açılamadı, sonrakine geçiliyor.");
KCALAR.i++; if (KCALAR.simdiki) KCALAR.cal(); else KCALAR.bitti();
});
KCALAR.ses.addEventListener("pause", () => { if (KCALAR.caliyor && !KCALAR.ses.ended) { KCALAR.caliyor = false; KCALAR.guncelle(); } });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && KCALAR.caliyor) KCALAR.kilitAl(); });
const KIKON = {
oynat: '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
dur: '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
geri: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zM9.5 12L18 6v12z" fill="currentColor"/></svg>',
ileri: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 6h2v12h-2zM6 6l8.5 6L6 18z" fill="currentColor"/></svg>',
kapat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};
function kuranCalarBagla() {
if (!$("kuranCalar")) return;
$("kcGeri").innerHTML = KIKON.geri; $("kcIleri").innerHTML = KIKON.ileri; $("kcKapat").innerHTML = KIKON.kapat;
$("kcOynat").onclick = () => KCALAR.degistir();
$("kcGeri").onclick = () => KCALAR.atla(-1);
$("kcIleri").onclick = () => KCALAR.atla(1);
$("kcKapat").onclick = () => KCALAR.durdur();
$("kcHiz").onclick = () => { const i = KURAN_HIZLAR.indexOf(KAYAR.hiz); KCALAR.hizAyarla(KURAN_HIZLAR[(i + 1) % KURAN_HIZLAR.length]); bildir("Okuma hızı: " + String(KAYAR.hiz).replace(".", ",") + "×"); };
$("kcBilgi").onclick = () => { if (KCALAR.simdiki) { SAYFA.okuyucu.ac(KCALAR.sayfa, KCALAR.simdiki.no); } };
KCALAR.guncelle();
}
