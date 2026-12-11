const KITAP_API = "https://api.quran.com/api/v4/verses/by_page/";
const KITAP_FONT = "https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p";
const KITAP_ONBELLEK = new Map();
const KITAP_FONTLAR = new Map();
function kitapFont(n) {
if (KITAP_FONTLAR.has(n)) return KITAP_FONTLAR.get(n);
const f = new FontFace("QCF_P" + n, `url(${KITAP_FONT}${n}.woff2)`, { display: "block" });
const p = f.load().then(ff => { document.fonts.add(ff); return true; });
KITAP_FONTLAR.set(n, p);
p.catch(() => KITAP_FONTLAR.delete(n));
return p;
}
function kitapSayfaGetir(n) {
n = Math.min(604, Math.max(1, Math.round(Number(n) || 1)));
if (KITAP_ONBELLEK.has(n)) return KITAP_ONBELLEK.get(n);
const is = (async () => {
const r = await fetch(`${KITAP_API}${n}?words=true&word_fields=code_v2,line_number&fields=text_uthmani&per_page=50`);
if (!r.ok) throw new Error("Sunucu yanıtı: " + r.status);
const j = await r.json();
if (!j || !Array.isArray(j.verses) || !j.verses.length) throw new Error("Beklenmeyen veri");
return j.verses.map(v => {
const [s, a] = String(v.verse_key || "").split(":").map(Number);
const kelimeler = (Array.isArray(v.words) ? v.words : []).map(w => ({
kod: String(w.code_v2 || "").slice(0, 4),
satir: Number(w.line_number) | 0,
son: w.char_type_name === "end",
})).filter(w => w.kod && w.satir >= 1 && w.satir <= 15);
return { no: Number(v.id) | 0, s: s | 0, a: a | 0, metin: String(v.text_uthmani || ""), kelimeler };
}).filter(x => x.no > 0 && x.no <= 6236 && x.s >= 1 && x.s <= 114 && x.a >= 1 && x.kelimeler.length);
})();
KITAP_ONBELLEK.set(n, is);
is.catch(() => KITAP_ONBELLEK.delete(n));
if (KITAP_ONBELLEK.size > 60) KITAP_ONBELLEK.delete(KITAP_ONBELLEK.keys().next().value);
return is;
}
function kitapOnYukle(n) {
if (n < 1 || n > 604) return;
kitapSayfaGetir(n).catch(() => { });
kitapFont(n).catch(() => { });
}
function kitapCiz(n, ayetler) {
const satirlar = {}, ozel = {};
ayetler.forEach((ay, i) => {
let sira = 0;
ay.kelimeler.forEach(w => {
(satirlar[w.satir] = satirlar[w.satir] || []).push(
`<span class="kk${w.son ? " kk-son" : ""}" data-ayet="${ay.no}" data-i="${i}"${w.son ? "" : ` data-w="${++sira}"`}>${esc(w.kod)}</span>`);
});
if (ay.a === 1) {
const L = ay.kelimeler[0].satir;
if (ay.s === 1 || ay.s === 9) ozel[L - 1] = ["bas", ay.s];
else { ozel[L - 1] = ["besmele", ay.s]; ozel[L - 2] = ["bas", ay.s]; }
}
});
const toplam = n <= 2 ? 8 : 15, aile = `font-family:QCF_P${n}`;
let x = "";
for (let L = 1; L <= toplam; L++) {
if (satirlar[L]) x += `<div class="k-satir" style="${aile}">${satirlar[L].join("")}</div>`;
else if (ozel[L] && ozel[L][0] === "bas") {
const s = ozel[L][1];
x += `<div class="k-satir k-bas" data-sure-bas="${s}"><div class="k-bas-ic"><span class="k-bas-ar" lang="ar">${esc(KURAN_SURE_AR[s - 1])}</span><span class="k-bas-tr">${s}. ${esc(sureAdi(s))}</span></div></div>`;
} else if (ozel[L]) x += `<div class="k-satir k-besmele" data-besmele="${ozel[L][1]}" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
else x += `<div class="k-satir"></div>`;
}
const [s0, a0] = KURAN_SAYFA[n - 1];
const say = {}; ayetler.forEach(a => { say[a.s] = (say[a.s] || 0) + 1; });
const anaSure = Number(Object.keys(say).sort((a, b) => say[b] - say[a])[0]) || s0;
return `<div class="kitap${n <= 2 ? " kitap-ilk" : ""}">
<div class="kitap-ust"><span>${cuzBul(s0, a0)}. Cüz</span><span>${esc(sureAdi(anaSure))} Suresi</span></div>
<div class="kitap-satirlar" id="kitapSatirlar" dir="rtl">${x}<div class="kitap-ok gizli" id="kitapOk" aria-hidden="true"></div></div>
<div class="kitap-alt tab">${arapRakam(n)}</div>
</div>`;
}
function kitapSigdir() {
const el = $("kitapSatirlar"); if (!el) return;
const kitap = el.closest(".kitap"); if (kitap) kitap.style.maxWidth = "";
el.style.setProperty("--kf", "100px");
const W = el.clientWidth; if (!W) return;
let enGenis = 0;
el.querySelectorAll(".k-satir:not(.k-bas):not(.k-besmele)").forEach(s => {
let t = 0; s.querySelectorAll(".kk").forEach(k => { t += k.getBoundingClientRect().width; });
if (t > enGenis) enGenis = t;
});
if (!enGenis) return;
let f = Math.max(12, Math.min(64, 100 * W * 0.97 / enGenis));
el.style.setProperty("--kf", f.toFixed(2) + "px");
if (kitap && KAYAR.sigdir !== false) {
const satir = el.querySelectorAll(".k-satir").length || 15;
const ek = kitap.getBoundingClientRect().height - el.getBoundingClientRect().height;
const H = window.innerHeight - 165 - ek - 12;
const fH = H / (satir * 1.72);
if (fH >= 14 && fH < f * 0.97) {
const kw = kitap.getBoundingClientRect().width;
kitap.style.maxWidth = Math.floor(kw - W + W * fH / f) + "px";
f = fH; el.style.setProperty("--kf", f.toFixed(2) + "px");
}
}
let k = f;
for (let d = 0; d < 3; d++) {
let oran = 1;
el.querySelectorAll(".k-satir").forEach(s => { if (s.scrollWidth > s.clientWidth + 1) oran = Math.min(oran, s.clientWidth / s.scrollWidth); });
if (oran >= 1) break;
k = k * oran * 0.99; el.style.setProperty("--kf", k.toFixed(2) + "px");
}
if (kitapVurgu.no != null) kitapVurgu(kitapVurgu.no);
kitapOk.son = "";
}
function kitapVurgu(no) {
const el = $("kitapSatirlar"); if (!el) return;
el.querySelectorAll(".k-vurgu").forEach(v => v.remove());
kitapVurgu.no = no;
if (no == null) return;
const kr = el.getBoundingClientRect();
el.querySelectorAll(".k-satir").forEach(s => {
const k = s.querySelectorAll(`.kk[data-ayet="${no}"]`); if (!k.length) return;
let sol = 1e9, sag = -1e9;
k.forEach(w => { const r = w.getBoundingClientRect(); sol = Math.min(sol, r.left); sag = Math.max(sag, r.right); });
const v = document.createElement("div"); v.className = "k-vurgu";
v.style.cssText = `top:${s.offsetTop}px;height:${s.offsetHeight}px;left:${(sol - kr.left - 3).toFixed(1)}px;width:${(sag - sol + 6).toFixed(1)}px`;
el.insertBefore(v, el.firstChild);
});
}
function kitapOk(no, p) {
const ok = $("kitapOk"), el = $("kitapSatirlar"); if (!ok || !el) return;
if (no == null || p == null) { ok.classList.add("gizli"); kitapOk.son = ""; return; }
const kelimeler = [...el.querySelectorAll(`.kk[data-ayet="${no}"][data-w]`)];
if (!kelimeler.length) { ok.classList.add("gizli"); return; }
let w;
if (typeof p === "number") w = kelimeler.find(k => +k.dataset.w === p) || kelimeler[kelimeler.length - 1];
else {
const gen = kelimeler.map(k => k.getBoundingClientRect().width), top = gen.reduce((a, b) => a + b, 0);
let t = 0, hedef = Math.min(0.999, Math.max(0, p.oran)) * top; w = kelimeler[kelimeler.length - 1];
for (let i = 0; i < kelimeler.length; i++) { t += gen[i]; if (t >= hedef) { w = kelimeler[i]; break; } }
}
const anahtar = no + ":" + w.dataset.w + ":" + el.clientWidth;
if (kitapOk.son === anahtar) return;
kitapOk.son = anahtar;
const kr = el.getBoundingClientRect(), r = w.getBoundingClientRect(), s = w.parentElement;
const alt = Math.min(r.bottom - kr.top + 1, s.offsetTop + s.offsetHeight - 3);
ok.style.width = Math.max(8, r.width - 2).toFixed(1) + "px";
ok.style.transform = `translate(${(r.left - kr.left + 1).toFixed(1)}px, ${alt.toFixed(1)}px)`;
ok.classList.remove("gizli");
}
const KITAP_GOZ = typeof ResizeObserver !== "undefined" ? new ResizeObserver(g => { const w = Math.round(g[0].contentRect.width); if (w === KITAP_GOZ.w) return; KITAP_GOZ.w = w; clearTimeout(kitapSigdir.z); kitapSigdir.z = setTimeout(kitapSigdir, 60); }) : null;
function kitapIzle() { const el = $("mushaf"); if (KITAP_GOZ && el) { KITAP_GOZ.disconnect(); KITAP_GOZ.observe(el); } }
window.addEventListener("resize", () => { clearTimeout(kitapSigdir.z); kitapSigdir.z = setTimeout(kitapSigdir, 150); });
