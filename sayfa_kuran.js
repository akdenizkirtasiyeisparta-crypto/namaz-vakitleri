const KURAN_SIK = [36, 67, 18, 55, 56, 48, 78, 1];
function kuranFontYukle() {
if (document.getElementById("kuranFont")) return;
const l = document.createElement("link");
l.id = "kuranFont"; l.rel = "stylesheet";
l.href = "https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap";
document.head.appendChild(l);
}
IKON.mushafAc = '<path d="M2.5 5.5C5.5 4 9 4 12 6.5c3-2.5 6.5-2.5 9.5-1v13c-3-1.5-6.5-1.5-9.5 1-3-2.5-6.5-2.5-9.5-1z"/><path d="M12 6.5v13"/><path d="M5.5 9h3.5M5.5 12h3.5M15 9h3.5M15 12h3.5"/>';
IKON.sureler = '<rect x="5.5" y="5.5" width="13" height="13" rx="1"/><rect x="5.5" y="5.5" width="13" height="13" rx="1" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2.6"/>';
IKON.cuzler = '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>';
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
x += hatimKarti();
x += kart("Sık okunanlar", `<div class="cipsec">${KURAN_SIK.map(s => `<button class="secim" data-sure="${s}">${esc(sureAdi(s))}</button>`).join("")}</div>`);
const sonSayfa = (son && son.sayfa) || 1;
x += `<section class="kart"><div class="k-secim" role="tablist">
<button class="k-tas k-kitap" id="kKitap"><span class="k-ik">${ikon("mushafAc", "#E8C46A", 34)}</span><b>Kitaptan oku</b><small>${son && son.sayfa ? "Sayfa " + sonSayfa + "'den devam" : "1. sayfadan başla"}</small></button>
${[["sure", "sureler", "Sureler", "114 sure"], ["cuz", "cuzler", "Cüzler", "30 cüz"]].map(([k, ik, a, alt]) =>
`<button class="k-tas${this.bolum === k ? " on" : ""}" role="tab" aria-selected="${this.bolum === k}" data-bolum="${k}"><span class="k-ik">${ikon(ik, this.bolum === k ? "#fff" : "#0F6E56", 30)}</span><b>${a}</b><small>${alt}</small></button>`).join("")}
</div><div id="kBolum" style="margin-top:.9rem"></div></section>`;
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
const n = (KAYAR.son && KAYAR.son.sayfa) || 1;
k.innerHTML = `<div class="cuzizgara">${KURAN_CUZ.map(([s, a], i) =>
`<button data-cuz="${i + 1}"><b>${i + 1}. Cüz</b><span>${esc(sureAdi(s))} ${a}</span><span>Sayfa ${cuzSayfasi(i + 1)}</span></button>`).join("")}</div>
<label class="kucukyazi" for="kSayfaNo" style="display:block;margin-top:14px">Belli bir mushaf sayfasını aç (1–604)</label>
<div class="r" style="margin-top:.3rem"><input class="giris" id="kSayfaNo" type="number" inputmode="numeric" min="1" max="604" value="${n}" style="margin:0">
<button class="dug" id="kSayfaGit" style="flex:none">Aç</button></div>`;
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
const b = e.target.closest("[data-bolum],[data-sure],[data-cuz],#kDevam,#kKitap");
if (!b) return;
if (b.id === "kKitap") {
if (KAYAR.gorunum !== "mushaf") { KAYAR.gorunum = "mushaf"; kayarSakla(); }
const son = KAYAR.son; SAYFA.okuyucu.ac((son && son.sayfa) || 1, son && son.sayfa ? { s: son.s, a: son.a } : null); return;
}
if (b.dataset.bolum) { this.bolum = b.dataset.bolum; YONLENDIR.yenile(); setTimeout(() => { const k = $("kBolum"); if (k) k.scrollIntoView({ block: "start", behavior: "smooth" }); }, 30); }
else if (b.dataset.sure) { const s = Number(b.dataset.sure); SAYFA.okuyucu.ac(sureSayfasi(s), { s, a: 1 }); }
else if (b.dataset.cuz) { const c = Number(b.dataset.cuz); const [s, a] = KURAN_CUZ[c - 1]; SAYFA.okuyucu.ac(cuzSayfasi(c), { s, a }); }
else if (b.id === "kDevam") { const son = KAYAR.son; SAYFA.okuyucu.ac(son.sayfa, { s: son.s, a: son.a }); }
};
},
cik() { $("icerik").onclick = null; },
};
