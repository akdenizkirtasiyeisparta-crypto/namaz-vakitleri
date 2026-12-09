const ZIKIRLER = ["Sübhânallah", "Elhamdülillah", "Allâhu ekber", "Lâ ilâhe illallah", "Estağfirullah", "Salavat", "Serbest sayım"];
const HEDEFLER = [33, 99, 100, 1000, 0];
SAYFA.zikir = {
sekme: "vakitler",
konumGerekli: false,
v: null,
yukle() {
const k = oku("zikir") || {};
const sayi = n => Number.isInteger(n) && n >= 0 ? n : 0;
this.v = { sayi: sayi(k.sayi), toplam: sayi(k.toplam), tur: sayi(k.tur), zikir: ZIKIRLER[k.zikir] ? k.zikir : 0, hedef: HEDEFLER.includes(k.hedef) ? k.hedef : 33 };
},
ciz() {
if (!this.v) this.yukle();
const v = this.v, oran = v.hedef ? v.sayi / v.hedef : 0, R = 108, C = 2 * Math.PI * R;
return sayfaBasligi("Zikirmatik", "Saymak için büyük daireye dokunun", true)
+ kart("Zikir", `<div class="cipsec">${ZIKIRLER.map((z, i) => `<button class="secim ${i === v.zikir ? "on" : ""}" data-zikir="${i}">${z}</button>`).join("")}</div>`)
+ `<section class="kart" style="text-align:center">
<div class="zikir-ad">${ZIKIRLER[v.zikir]}</div>
<button class="zikir-daire" id="zikirSay" aria-label="Say">
<svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="${R}" fill="none" stroke="#EDE6D6" stroke-width="12"/>
<circle id="zikirHalka" cx="120" cy="120" r="${R}" fill="none" stroke="#0F6E56" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - oran)}" transform="rotate(-90 120 120)"/></svg>
<span class="zikir-sayi tab" id="zikirSayi">${v.sayi}</span>
<span class="zikir-alt" id="zikirAlt">${v.hedef ? "/ " + v.hedef : "Saymak için dokunun"}</span>
</button>
<div class="izgara" style="margin-top:12px"><div class="kutu">Tur<b class="tab" id="zikirTur">${v.tur}</b></div><div class="kutu">Toplam zikir<b class="tab" id="zikirToplam">${v.toplam}</b></div></div>
<div style="margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="dug ikinci" id="zikirGeri">− 1 geri al</button><button class="dug ikinci" id="zikirSifir">Sıfırla</button></div>
<div class="onay gizli" id="zikirOnay"><b>Sıfırlansın mı?</b><div class="kucukyazi">Bu zikrin sayısı ve tur sayısı sıfırlanacak.</div>
<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button class="dug ikinci" id="onayHayir">Vazgeç</button><button class="dug kirmizi" id="onayEvet">Sıfırla</button></div></div>
</section>`
+ kart("Hedef", `<div class="cipsec">${HEDEFLER.map(h => `<button class="secim ${h === v.hedef ? "on" : ""}" data-hedef="${h}">${h ? h : "Hedefsiz"}</button>`).join("")}</div>`);
},
kaydet() { sakla("zikir", this.v); },
goster() {
const v = this.v, R = 108, C = 2 * Math.PI * R;
$("zikirSayi").textContent = v.sayi; $("zikirTur").textContent = v.tur; $("zikirToplam").textContent = v.toplam;
$("zikirHalka").setAttribute("stroke-dashoffset", C * (1 - (v.hedef ? v.sayi / v.hedef : 0)));
},
titret(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } },
sonra() {
const v = this.v;
$("zikirSay").onclick = () => {
v.sayi++; v.toplam++;
if (v.hedef && v.sayi >= v.hedef) { v.tur++; v.sayi = 0; this.titret([80, 60, 80]); bildir(`${v.hedef} tamamlandı • ${v.tur}. tur`); }
else this.titret(15);
this.kaydet(); this.goster();
};
$("zikirGeri").onclick = () => { if (v.sayi > 0) { v.sayi--; v.toplam = Math.max(0, v.toplam - 1); this.kaydet(); this.goster(); } };
$("zikirSifir").onclick = () => $("zikirOnay").classList.remove("gizli");
$("onayHayir").onclick = () => $("zikirOnay").classList.add("gizli");
$("onayEvet").onclick = () => { v.sayi = 0; v.tur = 0; this.kaydet(); YONLENDIR.yenile(); };
document.querySelectorAll("[data-zikir]").forEach(b => b.onclick = () => { v.zikir = +b.dataset.zikir; v.sayi = 0; v.tur = 0; this.kaydet(); YONLENDIR.yenile(); });
document.querySelectorAll("[data-hedef]").forEach(b => b.onclick = () => { v.hedef = +b.dataset.hedef; v.sayi = 0; this.kaydet(); YONLENDIR.yenile(); });
},
};
