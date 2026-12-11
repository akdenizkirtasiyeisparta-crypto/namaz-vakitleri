const CETELE_AD = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı", "Vitir"];
const CETELE_VAKIT = [0, 2, 3, 4, 5, 5];
SAYFA.cetele = {
sekme: "vakitler",
konumGerekli: false,
gun: null,
onay: false,
v: null,
yukle() {
const k = oku("cetele") || {}, g = {};
if (k.g && typeof k.g === "object") for (const [t, l] of Object.entries(k.g))
if (/^\d{4}-\d{2}-\d{2}$/.test(t) && Array.isArray(l)) g[t] = CETELE_AD.map((_, i) => l[i] ? 1 : 0);
const kaza = CETELE_AD.map((_, i) => Math.max(0, Math.min(99999, Math.round(Number(k.kaza && k.kaza[i]) || 0))));
this.v = { g, kaza, vitir: k.vv === 2 ? k.vitir === true : false, vv: 2 };
},
kaydet() { sakla("cetele", this.v); },
durum(d) { return this.v.g[anahtar(d)] || [0, 0, 0, 0, 0, 0]; },
sayi(d) { const l = this.durum(d), n = this.v.vitir ? 6 : 5; return [l.slice(0, n).reduce((a, b) => a + b, 0), n]; },
seri() {
let d = new Date(), s = 0;
const [b, n] = this.sayi(d); if (b < n) d = gunEkle(d, -1);
for (let i = 0; i < 3650; i++) { const [x, y] = this.sayi(d); if (x < y) break; s++; d = gunEkle(d, -1); }
return s;
},
ciz() {
if (!this.v) this.yukle();
if (!this.gun) this.gun = gunBasi(new Date());
const d = this.gun, bugun = gunFark(d, new Date()) === 0, l = this.durum(d), n = this.v.vitir ? 6 : 5;
const saat = DURUM.yer ? vakitler(d).s : null;
const [kil] = this.sayi(d);
let x = sayfaBasligi("Namaz Çetelesi", "Kıldığın namazları işaretle", true);
x += `<section class="kart">
<div class="aygec"><button class="dug ikinci" data-cg="-1" aria-label="Önceki gün">‹</button>
<b>${bugun ? "Bugün" : gunFark(d, new Date()) === -1 ? "Dün" : `${d.getDate()} ${AYLAR[d.getMonth()]}`}<span class="kucukyazi" style="display:block;font-weight:400">${GUNLER[d.getDay()]}${bugun ? ` • ${d.getDate()} ${AYLAR[d.getMonth()]}` : ""}</span></b>
<button class="dug ikinci" data-cg="1" aria-label="Sonraki gün" ${bugun ? "disabled" : ""}>›</button></div>
<div class="cetele-liste">${CETELE_AD.slice(0, n).map((ad, i) => `
<button class="cetele-satir${l[i] ? " kilindi" : ""}" data-cv="${i}" aria-pressed="${!!l[i]}">
<span class="cetele-kutu" aria-hidden="true">${l[i] ? "✓" : ""}</span>
<span class="cetele-ad"><b>${ad}</b>${saat ? `<small class="tab">${i === 5 ? "yatsıdan sonra" : saat[CETELE_VAKIT[i]]}</small>` : ""}</span>
<span class="cetele-durum">${l[i] ? "Kılındı" : "Kılmadım"}</span></button>`).join("")}</div>
<div class="cetele-ozet"><div class="cetele-bar"><i style="width:${Math.round(kil / n * 100)}%"></i></div><b class="tab">${kil} / ${n}</b></div>
</section>`;
const gunler = []; for (let i = 6; i >= 0; i--) gunler.push(gunEkle(gunBasi(new Date()), -i));
x += kart("Son 7 gün", `<table class="cetele-tablo tab"><tr><th></th>${gunler.map(g => `<th>${GUN_KISA[g.getDay()]}<br><span>${g.getDate()}</span></th>`).join("")}</tr>
${CETELE_AD.slice(0, n).map((ad, i) => `<tr><td>${ad}</td>${gunler.map(g => `<td><span class="nokta${this.durum(g)[i] ? " dolu" : ""}"></span></td>`).join("")}</tr>`).join("")}</table>`);
const simdi = new Date(), ayBas = new Date(simdi.getFullYear(), simdi.getMonth(), 1);
let top = 0, kilinan = 0;
for (let g = ayBas; gunFark(g, simdi) <= 0; g = gunEkle(g, 1)) { const [a, b] = this.sayi(g); kilinan += a; top += b; }
const seri = this.seri();
x += kart(`${AYLAR[simdi.getMonth()]} özeti`, `<div class="izgara">
<div class="kutu">Kılınan namaz<b class="tab">${kilinan} / ${top}</b></div>
<div class="kutu">Oran<b class="tab">%${top ? Math.round(kilinan / top * 100) : 0}</b></div>
<div class="kutu">Tam gün serisi<b class="tab">${seri} gün</b></div>
<div class="kutu">Toplam kaza borcu<b class="tab">${this.v.kaza.slice(0, n).reduce((a, b) => a + b, 0)}</b></div></div>`);
x += kart("Kaza namazı sayacı", `<div class="kucukyazi" style="margin-bottom:8px">Borcunuzu girin; kaza kıldıkça − ile düşün.</div>
${CETELE_AD.slice(0, n).map((ad, i) => `<div class="r kaza-satir"><b>${ad}</b>
<div class="r" style="gap:6px"><button class="secim" data-kz="${i}" data-f="-1" aria-label="${ad} kazası bir azalt">−</button>
<input class="giris kaza-giris tab" type="number" inputmode="numeric" min="0" max="99999" value="${this.v.kaza[i]}" data-kg="${i}" aria-label="${ad} kaza sayısı">
<button class="secim" data-kz="${i}" data-f="1" aria-label="${ad} kazası bir artır">+</button></div></div>`).join("")}`);
x += kart("Ayar", `<div class="cipsec"><button class="secim${this.v.vitir ? " on" : ""}" id="ctVitir" aria-pressed="${this.v.vitir}">Vitir namazını da say</button></div>
<div class="onay${this.onay ? "" : " gizli"}" id="ctOnay"><b>Çetele silinsin mi?</b><div class="kucukyazi">Tüm işaretler ve kaza sayıları silinecek.</div>
<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button class="dug ikinci" id="ctHayir">Vazgeç</button><button class="dug kirmizi" id="ctEvet">Sil</button></div></div>
<div style="margin-top:10px"><button class="bag" id="ctSil">Çeteleyi sıfırla</button></div>`);
return x;
},
sonra() {
const v = this.v;
document.querySelectorAll("[data-cg]").forEach(b => b.onclick = () => {
const y = gunEkle(this.gun, +b.dataset.cg); if (gunFark(y, new Date()) > 0) return;
this.gun = y; YONLENDIR.yenile();
});
document.querySelectorAll("[data-cv]").forEach(b => b.onclick = () => {
const k = anahtar(this.gun), l = (v.g[k] || [0, 0, 0, 0, 0, 0]).slice(), i = +b.dataset.cv;
l[i] = l[i] ? 0 : 1; v.g[k] = l; this.kaydet();
try { if (navigator.vibrate) navigator.vibrate(l[i] ? 25 : 10); } catch (e) { }
const [a, n] = this.sayi(this.gun);
if (l[i] && a === n) bildir("Maşallah, bugünün namazları tamam.");
const y = window.scrollY; YONLENDIR.yenile(); window.scrollTo(0, y);
});
const kazaYaz = (i, d) => { v.kaza[i] = Math.max(0, Math.min(99999, Math.round(d) || 0)); this.kaydet(); };
document.querySelectorAll("[data-kz]").forEach(b => b.onclick = () => {
const i = +b.dataset.kz; kazaYaz(i, v.kaza[i] + Number(b.dataset.f));
const g = document.querySelector(`[data-kg="${i}"]`); if (g) g.value = v.kaza[i];
});
document.querySelectorAll("[data-kg]").forEach(g => g.onchange = () => { kazaYaz(+g.dataset.kg, Number(g.value)); g.value = v.kaza[+g.dataset.kg]; });
$("ctVitir").onclick = () => { v.vitir = !v.vitir; this.kaydet(); YONLENDIR.yenile(); };
$("ctSil").onclick = () => { this.onay = true; $("ctOnay").classList.remove("gizli"); };
$("ctHayir").onclick = () => { this.onay = false; $("ctOnay").classList.add("gizli"); };
$("ctEvet").onclick = () => { this.onay = false; this.v = { g: {}, kaza: [0, 0, 0, 0, 0, 0], vitir: v.vitir, vv: 2 }; this.kaydet(); bildir("Çetele sıfırlandı."); YONLENDIR.yenile(); };
},
cik() { this.gun = null; this.onay = false; },
};
