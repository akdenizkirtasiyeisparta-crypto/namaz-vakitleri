const KURAN_SIK = [36, 67, 18, 55, 56, 48, 78, 1];
function kuranFontYukle() {
if (document.getElementById("kuranFont")) return;
const l = document.createElement("link");
l.id = "kuranFont"; l.rel = "stylesheet";
l.href = "https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap";
document.head.appendChild(l);
}
const kuranSade = s => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019\-\s]/g, "");
SAYFA.kuran = {
sekme: "vakitler",
konumGerekli: false,
bolum: "sure",
ara: "",
ciz() {
const son = KAYAR.son;
let x = sayfaBasligi("Kur'an-ı Kerim", "Oku, dinle, meali takip et", true);
if (son && son.sayfa) {
x += `<section class="kart ozel" id="kDevam"><div style="min-width:0"><div class="kb" style="margin:0">Kaldığın yer</div>
<div class="ad">${esc(sureAdi(son.s))} • ${son.a}. ayet</div>
<div class="kucukyazi">Sayfa ${son.sayfa} • ${cuzBul(son.s, son.a)}. cüz</div></div>
<span class="gunkutu"><b>▶</b>devam</span></section>`;
}
x += kart("Sık okunanlar", `<div class="cipsec">${KURAN_SIK.map(s => `<button class="secim" data-sure="${s}">${esc(sureAdi(s))}</button>`).join("")}</div>`);
x += `<section class="kart"><div class="cipsec" role="tablist">
${[["sure", "Sureler"], ["cuz", "Cüzler"], ["sayfa", "Sayfa"]].map(([k, a]) =>
`<button class="secim${this.bolum === k ? " on" : ""}" role="tab" aria-selected="${this.bolum === k}" data-bolum="${k}">${a}</button>`).join("")}
</div><div id="kBolum" style="margin-top:.75rem"></div></section>`;
x += `<section class="kart"><div class="kucukyazi">Metin ve sesler internetten anlık gelir (alquran.cloud). Hafız, meal, okuma hızı ve yazı boyutunu okuma ekranındaki ⚙ düğmesinden seçebilirsiniz.</div></section>`;
return x;
},
bolumCiz() {
const k = $("kBolum"); if (!k) return;
if (this.bolum === "sure") {
k.innerHTML = `<input class="giris" id="sureAra" type="search" autocomplete="off" placeholder="Sure adı ya da numarası (ör. Yâsîn, 36)" value="${esc(this.ara)}" aria-label="Sure ara">
<ul class="sureliste" id="sureListe"></ul><div class="kucukyazi gizli" id="sureBos">Aramanıza uyan sure yok.</div>`;
$("sureAra").oninput = e => { this.ara = e.target.value; this.sureDoldur(); };
this.sureDoldur();
} else if (this.bolum === "cuz") {
k.innerHTML = `<div class="cuzizgara">${KURAN_CUZ.map(([s, a], i) =>
`<button data-cuz="${i + 1}"><b>${i + 1}. Cüz</b><span>${esc(sureAdi(s))} ${a}</span><span>Sayfa ${cuzSayfasi(i + 1)}</span></button>`).join("")}</div>`;
} else {
const n = (KAYAR.son && KAYAR.son.sayfa) || 1;
k.innerHTML = `<label class="kucukyazi" for="kSayfaNo">Mushaf sayfası (1–604)</label>
<div class="r" style="margin-top:.3rem"><input class="giris" id="kSayfaNo" type="number" inputmode="numeric" min="1" max="604" value="${n}" style="margin:0">
<button class="dug" id="kSayfaGit" style="flex:none">Aç</button></div>
<div class="kucukyazi" style="margin-top:8px">Sayfa numaraları Diyanet'in de kullandığı 604 sayfalık Medine mushafına göredir.</div>`;
const git = () => { const v = Math.round(Number($("kSayfaNo").value)); if (v >= 1 && v <= 604) SAYFA.okuyucu.ac(v, null); else bildir("1 ile 604 arasında bir sayfa yazın."); };
$("kSayfaGit").onclick = git;
$("kSayfaNo").onkeydown = e => { if (e.key === "Enter") git(); };
}
},
sureDoldur() {
const q = kuranSade(this.ara.trim());
const l = KURAN_SURE_TR.map((ad, i) => i + 1).filter(n => !q || String(n) === q || kuranSade(sureAdi(n)).includes(q));
$("sureListe").innerHTML = l.map(n => {
const [ayet, tip] = KURAN_SURE_BILGI[n - 1];
return `<li><button data-sure="${n}"><span class="no tab">${n}</span>
<span class="sad"><b>${esc(sureAdi(n))}</b><small>${ayet} ayet • ${tip} • s. ${sureSayfasi(n)}</small></span>
<span class="sar" lang="ar" dir="rtl">${esc(KURAN_SURE_AR[n - 1].replace("سُورَةُ ", ""))}</span></button></li>`;
}).join("");
$("sureBos").classList.toggle("gizli", l.length > 0);
},
sonra() {
kuranFontYukle();
this.bolumCiz();
const i = $("icerik");
i.onclick = e => {
const b = e.target.closest("[data-bolum],[data-sure],[data-cuz],#kDevam");
if (!b) return;
if (b.dataset.bolum) { this.bolum = b.dataset.bolum; document.querySelectorAll("[data-bolum]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); }); this.bolumCiz(); }
else if (b.dataset.sure) { const s = Number(b.dataset.sure); SAYFA.okuyucu.ac(sureSayfasi(s), { s, a: 1 }); }
else if (b.dataset.cuz) { const c = Number(b.dataset.cuz); const [s, a] = KURAN_CUZ[c - 1]; SAYFA.okuyucu.ac(cuzSayfasi(c), { s, a }); }
else if (b.id === "kDevam") { const son = KAYAR.son; SAYFA.okuyucu.ac(son.sayfa, { s: son.s, a: son.a }); }
};
},
cik() { $("icerik").onclick = null; },
};
