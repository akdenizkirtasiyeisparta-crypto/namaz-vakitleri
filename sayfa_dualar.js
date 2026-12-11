IKON.dua = '<path d="M8 21v-5l-3-4V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M16 21v-5l3-4V6.5a1.5 1.5 0 0 0-3 0V11"/><path d="M8 11l2.5 3V8a1.5 1.5 0 0 1 3 0v6L16 11"/>';
const DUA_GRUPLAR = [["namaz", "Namaz sonrası"], ["sabah", "Sabah-akşam"], ["gunluk", "Günlük"], ["kuran", "Kur'an'dan dualar"]];
const DUALAR = [
{ g: "namaz", b: "Selam verince", ar: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
ok: "Allâhümme ente's-selâmu ve minke's-selâm, tebârekte yâ ze'l-celâli ve'l-ikrâm.",
m: "Allah'ım! Sen selamsın (her türlü eksiklikten uzaksın), selamet ancak sendendir. Ey celal ve ikram sahibi, Sen yücesin.", k: "Müslim" },
{ g: "namaz", b: "Âyetü'l-Kürsî", ayet: ["2:255"] },
{ g: "namaz", b: "Sübhânallah", ar: "سُبْحَانَ اللَّهِ", ok: "Sübhânallah", m: "Allah her türlü eksiklikten uzaktır.", adet: 33 },
{ g: "namaz", b: "Elhamdülillah", ar: "الْحَمْدُ لِلَّهِ", ok: "Elhamdülillâh", m: "Hamd Allah'a mahsustur.", adet: 33 },
{ g: "namaz", b: "Allâhu ekber", ar: "اللَّهُ أَكْبَرُ", ok: "Allâhu ekber", m: "Allah en büyüktür.", adet: 33 },
{ g: "namaz", b: "Tevhid (tesbihatın sonu)", ar: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
ok: "Lâ ilâhe illallâhu vahdehû lâ şerîke leh, lehü'l-mülkü ve lehü'l-hamdü ve hüve alâ külli şey'in kadîr.",
m: "Allah'tan başka ilah yoktur, O tektir, ortağı yoktur. Mülk O'nundur, hamd O'na aittir. O her şeye gücü yetendir.", k: "Müslim" },
{ g: "namaz", b: "Rabbenâ âtinâ", ayet: ["2:201"] },
{ g: "namaz", b: "Rabbenağfirlî", ayet: ["14:41"] },
{ g: "sabah", b: "İhlâs Suresi", ayet: ["112:1", "112:2", "112:3", "112:4"], adet: 3 },
{ g: "sabah", b: "Felak Suresi", ayet: ["113:1", "113:2", "113:3", "113:4", "113:5"], adet: 3 },
{ g: "sabah", b: "Nâs Suresi", ayet: ["114:1", "114:2", "114:3", "114:4", "114:5", "114:6"], adet: 3 },
{ g: "sabah", b: "Korunma duası", ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
ok: "Bismillâhillezî lâ yedurru mea'smihî şey'ün fi'l-ardı ve lâ fi's-semâi ve hüve's-semîu'l-alîm.",
m: "İsmi anıldığında yerde ve gökte hiçbir şeyin zarar veremediği Allah'ın adıyla. O her şeyi işiten, her şeyi bilendir.", k: "Ebû Dâvûd, Tirmizî", adet: 3 },
{ g: "sabah", b: "Hasbiyallâh", ayet: ["9:129"], adet: 7 },
{ g: "sabah", b: "Âmene'r-Resûlü (yatmadan)", ayet: ["2:285", "2:286"] },
{ g: "gunluk", b: "Yemeğe başlarken", ar: "بِسْمِ اللَّهِ", ok: "Bismillâh", m: "Allah'ın adıyla.", not: "Başta unutulursa hatırlayınca: “Bismillâhi evvelehû ve âhirehû” (Başında da sonunda da Allah'ın adıyla).", k: "Ebû Dâvûd, Tirmizî" },
{ g: "gunluk", b: "Yemekten sonra", ar: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
ok: "Elhamdülillâhillezî et'amenâ ve sekânâ ve cealenâ müslimîn.",
m: "Bizi yediren, içiren ve bizi Müslümanlardan kılan Allah'a hamdolsun.", k: "Ebû Dâvûd, Tirmizî" },
{ g: "gunluk", b: "Evden çıkarken", ar: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
ok: "Bismillâhi tevekkeltü alallâh, lâ havle ve lâ kuvvete illâ billâh.",
m: "Allah'ın adıyla çıkıyorum, Allah'a güvendim. Güç ve kuvvet ancak Allah'tandır.", k: "Ebû Dâvûd, Tirmizî" },
{ g: "gunluk", b: "Yolculuğa çıkarken (binince)", ayet: ["43:13", "43:14"] },
{ g: "gunluk", b: "Yatarken", ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", ok: "Bismikellâhümme emûtu ve ahyâ.", m: "Allah'ım! Senin adınla ölür (uyur), Senin adınla dirilirim (uyanırım).", k: "Buhârî" },
{ g: "gunluk", b: "Uyanınca", ar: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
ok: "Elhamdülillâhillezî ahyânâ ba'de mâ emâtenâ ve ileyhi'n-nüşûr.",
m: "Bizi öldürdükten (uyuttuktan) sonra dirilten Allah'a hamdolsun. Dönüş O'nadır.", k: "Buhârî" },
{ g: "gunluk", b: "Salavat", ar: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ", ok: "Allâhümme salli alâ Muhammedin ve alâ âli Muhammed.", m: "Allah'ım! Muhammed'e ve Muhammed'in ailesine rahmet eyle." },
{ g: "kuran", b: "Fâtiha", ayet: ["1:1", "1:2", "1:3", "1:4", "1:5", "1:6", "1:7"] },
{ g: "kuran", b: "Rabbenâ lâ tüâhiznâ", ayet: ["2:286"] },
{ g: "kuran", b: "Rabbenâ lâ tüziğ kulûbenâ", ayet: ["3:8"] },
{ g: "kuran", b: "Rabbi zidnî ilmâ", ayet: ["20:114"] },
{ g: "kuran", b: "Rabbişrah lî sadrî", ayet: ["20:25", "20:26", "20:27", "20:28"] },
{ g: "kuran", b: "Hz. Yûnus'un duası", ayet: ["21:87"] },
{ g: "kuran", b: "Rabbenâ heb lenâ", ayet: ["25:74"] },
{ g: "kuran", b: "Rabbirhamhümâ (anne-baba için)", ayet: ["17:24"] },
];
const DUA_ONBELLEK = "dua_ayet_v2";
async function duaAyetleriGetir(refs) {
const [s, a] = refs[0].split(":").map(Number), n = refs.length, k = `${s}:${a}:${n}`;
const ob = oku(DUA_ONBELLEK) || {};
if (Array.isArray(ob[k]) && ob[k].length === n) return ob[k];
let son;
for (let d = 0; d < 3; d++) {
try {
const c = new AbortController(), z = setTimeout(() => c.abort(), 12000);
const r = await fetch(`https://api.alquran.cloud/v1/surah/${s}/editions/quran-uthmani,tr.transliteration,tr.diyanet?offset=${a - 1}&limit=${n}`, { signal: c.signal }).finally(() => clearTimeout(z));
if (!r.ok) throw new Error("durum " + r.status);
const j = await r.json();
if (!j || j.code !== 200 || !Array.isArray(j.data) || j.data.length < 3) throw new Error("veri");
const [ar, ok, m] = j.data.map(e => e.ayahs);
if (!ar || ar.length !== n) throw new Error("veri");
const l = ar.map((x, i) => ({ ar: besmeleAyir({ s, a: x.numberInSurah, metin: String(x.text).replace(/^\uFEFF/, "") }), ok: ok[i].text, m: m[i].text, n: x.numberInSurah }));
const yeni = oku(DUA_ONBELLEK) || {}; yeni[k] = l; sakla(DUA_ONBELLEK, yeni);
return l;
} catch (e) { son = e; await new Promise(r => setTimeout(r, 800 * (d + 1))); }
}
throw son;
}
SAYFA.dualar = {
sekme: "vakitler",
konumGerekli: false,
grup: "namaz",
say: {},
ciz() {
let x = sayfaBasligi("Dualar", "Arapça, okunuş ve anlamıyla", true);
x += `<section class="kart"><div class="cipsec" role="tablist">${DUA_GRUPLAR.map(([k, a]) =>
`<button class="secim${this.grup === k ? " on" : ""}" role="tab" aria-selected="${this.grup === k}" data-dgrup="${k}">${a}</button>`).join("")}</div></section>`;
x += DUALAR.map((d, i) => d.g !== this.grup ? "" : `<section class="kart dua" id="dua${i}">
<div class="r"><b>${esc(d.b)}</b>${d.adet ? `<button class="dua-say tab" data-dsay="${i}" aria-label="Sayaç">${this.say[i] || 0}/${d.adet}</button>` : ""}</div>
<div class="dua-govde" data-dgovde="${i}">${d.ayet ? `<div class="kucukyazi">Yükleniyor…</div>` : this.govde(d.ar, d.ok, d.m)}</div>
${d.not ? `<div class="kucukyazi" style="margin-top:6px">${esc(d.not)}</div>` : ""}
<div class="kucukyazi dua-kaynak">${d.ayet ? `Kur'an-ı Kerim, ${esc(sureAdi(Number(d.ayet[0].split(":")[0])))} ${d.ayet.map(r => r.split(":")[1]).join(", ")} • Diyanet meali` : d.k ? "Kaynak: " + esc(d.k) : ""}</div>
</section>`).join("");
x += `<section class="kart"><div class="kucukyazi">Okunuşlar okumayı kolaylaştırmak içindir; doğru telaffuz için Arapçasını bir hocadan dinlemeniz tavsiye edilir. Sayaca dokundukça bir artar.</div></section>`;
return x;
},
govde(ar, ok, m) {
return `<p class="dua-ar" lang="ar" dir="rtl">${esc(ar)}</p><p class="okunus">${esc(ok)}</p><p class="meal">${esc(m)}</p>`;
},
async ayetleriDoldur() {
for (const [i, d] of DUALAR.entries()) {
if (d.g !== this.grup || !d.ayet) continue;
const k = document.querySelector(`[data-dgovde="${i}"]`); if (!k) continue;
try {
const l = await duaAyetleriGetir(d.ayet);
if (!k.isConnected) return;
k.innerHTML = this.govde(l.map(a => a.ar + " " + arapRakam(a.n)).join(" "), l.map(a => a.ok).join(" "), l.map(a => a.m).join(" "));
} catch (e) { if (k.isConnected) k.innerHTML = `<div class="r"><span class="kucukyazi">İndirilemedi. İnternet bağlantınızı kontrol edin.</span><button class="secim" data-dtekrar>Tekrar dene</button></div>`; }
}
},
sonra() {
kuranFontYukle();
this.ayetleriDoldur();
$("icerik").onclick = e => {
const b = e.target.closest("[data-dgrup],[data-dsay],[data-dtekrar]"); if (!b) return;
if (b.dataset.dtekrar !== undefined) { b.closest("[data-dgovde]").innerHTML = `<div class="kucukyazi">Yükleniyor…</div>`; this.ayetleriDoldur(); return; }
if (b.dataset.dgrup) { this.grup = b.dataset.dgrup; YONLENDIR.yenile(); return; }
const i = Number(b.dataset.dsay), d = DUALAR[i];
this.say[i] = ((this.say[i] || 0) + 1) % (d.adet + 1);
b.textContent = `${this.say[i]}/${d.adet}`;
b.classList.toggle("tamam", this.say[i] === d.adet);
if (navigator.vibrate) navigator.vibrate(this.say[i] === d.adet ? [60, 60, 60] : 15);
};
},
cik() { $("icerik").onclick = null; },
};
