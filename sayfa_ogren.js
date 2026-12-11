const OGREN_AYET_SAY = KURAN_SURE_BILGI.map(x => x[0]);
function genelAyetNo(s, a) { let n = 0; for (let i = 0; i < s - 1; i++) n += OGREN_AYET_SAY[i]; return n + a; }
function ogrenAyetler(d) {
if (!d.kuran) return [];
const parca = Array.isArray(d.kuran[0]) ? d.kuran : [d.kuran], l = [];
for (const [s, a1, a2] of parca) for (let a = a1; a <= a2; a++) l.push({ s, a, no: genelAyetNo(s, a) });
return l;
}
SAYFA.ogren = {
sekme: "vakitler",
konumGerekli: false,
bolum: "namaz", adim: 0,
get cins() { return oku("ogren_cins") === "k" ? "k" : "e"; },
cik() { const ic = $("icerik"); ic.onclick = null; ic.ontouchstart = null; ic.ontouchend = null; },
liste() { return this.bolum === "abdest" ? ABDEST_ADIM : NAMAZ_ADIM; },
resim(k, alt) { if (typeof OGREN_RESIM === "undefined") return '<div class="no-yer" aria-hidden="true"></div>'; return OGREN_RESIM[k] ? `<img src="${OGREN_RESIM[k]}" alt="${esc(alt)}" draggable="false">` : ""; },
resimYukle() {
if (typeof OGREN_RESIM !== "undefined" || this.yukleniyor) return;
this.yukleniyor = true;
const s = document.createElement("script"); s.src = "ogren_resim.js";
s.onload = () => { this.yukleniyor = false; if (YONLENDIR.aktif === "ogren") YONLENDIR.yenile(); };
s.onerror = () => { this.yukleniyor = false; const e = $("ogrenIc"); if (e) e.insertAdjacentHTML("afterbegin", '<div class="kucukyazi no-not">Resimler yüklenemedi. İnternet bağlantınızı kontrol edin.</div>'); };
document.head.appendChild(s);
},
ciz() {
this.resimYukle();
let x = sayfaBasligi("Namaz Öğren", "Diyanet'e göre resimli, adım adım", true);
x += `<div class="no-sek" role="tablist">${[["namaz", "Namaz"], ["abdest", "Abdest"], ["dualar", "Dualar"]].map(([k, a]) =>
`<button role="tab" aria-selected="${this.bolum === k}" class="${this.bolum === k ? "on" : ""}" data-obolum="${k}">${a}</button>`).join("")}</div>`;
if (this.bolum !== "dualar") x += `<div class="no-cins">${[["e", "👳 Erkek"], ["k", "🧕 Kadın"]].map(([k, a]) =>
`<button class="${this.cins === k ? "on" : ""}" data-ocins="${k}" aria-pressed="${this.cins === k}">${a}</button>`).join("")}</div>`;
x += `<div id="ogrenIc">${this.bolum === "dualar" ? this.dualar() : this.kart()}</div>`;
return x;
},
kart() {
const l = this.liste(), i = this.adim = Math.max(0, Math.min(l.length - 1, this.adim)), a = l[i], c = this.cins;
let res;
if (this.bolum === "abdest") res = this.resim("a_" + a.k, a.ad);
else if (a.res2) res = `<div class="no-yy">${this.resim(c + "_" + a.res, "Sağa selam")}${this.resim(c + "_" + a.res2, "Sola selam")}</div>`;
else res = this.resim(c + "_" + a.res, a.ad);
let fark = "";
if (this.bolum === "namaz") {
const t = c === "k" ? a.k : a.e;
if (t) fark = `<div class="no-fark"><b>${c === "k" ? "Kadınlar" : "Erkekler"}:</b> ${esc(t)}</div>`;
} else if (a.k2 && c === "k") fark = `<div class="no-fark"><b>Kadınlar:</b> ${esc(a.k2)}</div>`;
let oku = "";
if (a.zikir) oku += `<div class="no-oku"><span>Söylenir: <b>${esc(a.zikir)}</b></span></div>`;
if (a.oku) oku += `<div class="no-okulist"><span>Okunur:</span>${a.oku.map(k => { const d = NAMAZ_DUALAR.find(x => x.k === k); return `<button class="secim" data-odua="${k}">${esc(d.ad.replace(/ \(.*\)/, ""))} ›</button>`; }).join("")}</div>`;
return `<section class="no-kart" id="ogrenKart">${res}
<h3>${i + 1} · ${esc(a.ad)}</h3><p>${esc(a.ort)}</p>${fark}${oku}
<div class="no-nok" aria-label="Adım ${i + 1} / ${l.length}">${l.map((_, j) => `<button class="${j === i ? "on" : ""}" data-oadim="${j}" aria-label="${j + 1}. adım"></button>`).join("")}</div>
<div class="no-git"><button class="of" data-oyon="-1" ${i === 0 ? "disabled" : ""}>‹ Önceki</button>
<button class="on" data-oyon="1" ${i === l.length - 1 ? "disabled" : ""}>${i === l.length - 1 ? (this.bolum === "abdest" ? "Abdest tamam ✓" : "Namaz tamam ✓") : "Sonraki ›"}</button></div></section>
${this.bolum === "namaz" ? `<div class="kucukyazi no-not">Örnek: sabah namazının 2 rekâtlık farzı. 3 ve 4 rekâtlı namazlarda ikinci rekâttan sonra oturulur, yalnız Ettehiyyâtü okunup üçüncü rekâta kalkılır; son oturuşta bütün dualar okunur.</div>` : ""}`;
},
duaKart(d, acik) {
const sesli = d.kuran ? `<button class="dug ikinci no-dinle" data-odinle="${d.k}">▶ Dinle (hafız)</button>` : `<div class="kucukyazi">🎙 Sesli okunuşu yakında eklenecek.</div>`;
return `<section class="kart no-dua"><div class="kb">${esc(d.ad)}</div>
<p class="no-ar" lang="ar" dir="rtl">${esc(d.ar)}</p>
<p class="no-okunus">${esc(d.ok)}</p>
${acik ? `<p class="no-anlam"><b>Anlamı:</b> ${esc(d.an)}</p>` : `<details><summary>Anlamı</summary><p class="no-anlam">${esc(d.an)}</p></details>`}
${sesli}</section>`;
},
dualar() {
return `<div class="kucukyazi no-not" style="margin-top:.6rem">Namazda okunan dualar sırasıyla. Arapçası, Türkçe okunuşu ve anlamı.</div>` + NAMAZ_DUALAR.map(d => this.duaKart(d, false)).join("");
},
dinle(k) {
const d = NAMAZ_DUALAR.find(x => x.k === k); if (!d) return;
if (KCALAR.simdiki && KCALAR.simdiki.ogren === k) { KCALAR.durdur(); return; }
const h = hafizBilgi(KAYAR.hafiz), l = ogrenAyetler(d);
if (!l.length) return;
KCALAR.listeCal(l.map(a => ({ ...a, tur: "ar", url: sesAdresi(h[0], h[2], a.no), seg: null, ga: true, ogren: k })), sayfaBul(l[0].s, l[0].a));
},
git(i) {
this.adim = i; const e = $("ogrenIc"); if (!e) return;
e.innerHTML = this.kart();
const k = $("ogrenKart"); if (k) k.scrollIntoView({ block: "nearest", behavior: "smooth" });
},
sonra() {
if (typeof kuranFontYukle === "function") kuranFontYukle();
const ic = $("icerik");
ic.onclick = e => {
const b = e.target.closest("[data-obolum],[data-ocins],[data-oadim],[data-oyon],[data-odua],[data-odinle]"); if (!b) return;
if (b.dataset.obolum) { this.bolum = b.dataset.obolum; this.adim = 0; YONLENDIR.yenile(); }
else if (b.dataset.ocins) { sakla("ogren_cins", b.dataset.ocins); YONLENDIR.yenile(); }
else if (b.dataset.oadim) this.git(Number(b.dataset.oadim));
else if (b.dataset.oyon) { const n = this.adim + Number(b.dataset.oyon); if (n >= 0 && n < this.liste().length) this.git(n); else bildir("Allah kabul etsin."); }
else if (b.dataset.odua) {
const d = NAMAZ_DUALAR.find(x => x.k === b.dataset.odua);
kuranPencere(`<div class="r"><h2>${esc(d.ad)}</h2><button class="kapat" data-kapat aria-label="Kapat">✕</button></div>${this.duaKart(d, true)}`);
const p = $("kuranPencere"); if (p) p.querySelectorAll("[data-odinle]").forEach(x => x.onclick = () => this.dinle(x.dataset.odinle));
}
else if (b.dataset.odinle) this.dinle(b.dataset.odinle);
};
let bx = null, by = null;
ic.ontouchstart = e => { if (e.target.closest("#ogrenKart")) { bx = e.touches[0].clientX; by = e.touches[0].clientY; } else bx = null; };
ic.ontouchend = e => {
if (bx == null) return; const dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by; bx = null;
if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { const n = this.adim + (dx < 0 ? 1 : -1); if (n >= 0 && n < this.liste().length) this.git(n); }
};
},
};
