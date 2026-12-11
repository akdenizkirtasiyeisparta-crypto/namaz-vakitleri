const ZIKIRLER = ["Sübhânallah", "Elhamdülillah", "Allâhu ekber", "Lâ ilâhe illallah", "Estağfirullah", "Salavat", "Serbest sayım"];
const HEDEFLER = [33, 99, 100, 1000, 0];
const ZIKIR_OKUNUS = ["Sübhanallah", "Elhamdülillah", "Allahu ekber", "Lâ ilahe illallah", "Estağfirullah", "Allahümme salli alâ seyyidina Muhammed", ""];
const ZIKIR_SESLER = [["kapali", "Sessiz"], ["tik", "Tık sesi"], ["soyle", "Zikri sesli söylesin"]];
const ZSES = {
ctx: null,
tik(son) {
try {
this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
const c = this.ctx; if (c.state === "suspended") c.resume();
const o = c.createOscillator(), g = c.createGain(), t = c.currentTime, uzun = son ? 0.5 : 0.07;
o.type = "sine"; o.frequency.value = son ? 880 : 1500;
g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(son ? 0.4 : 0.28, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + uzun);
o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + uzun + 0.02);
} catch (e) { }
},
soyle(metin) {
try {
if (!("speechSynthesis" in window) || !metin) return;
speechSynthesis.cancel();
const u = new SpeechSynthesisUtterance(metin); u.lang = "tr-TR"; u.rate = 1.05;
const tr = speechSynthesis.getVoices().find(v => /^tr/i.test(v.lang)); if (tr) u.voice = tr;
speechSynthesis.speak(u);
} catch (e) { }
},
};
SAYFA.zikir = {
sekme: "vakitler",
konumGerekli: false,
v: null,
yukle() {
const k = oku("zikir") || {};
const sayi = n => Number.isInteger(n) && n >= 0 ? n : 0;
this.v = { sayi: sayi(k.sayi), toplam: sayi(k.toplam), tur: sayi(k.tur), zikir: ZIKIRLER[k.zikir] ? k.zikir : 0, hedef: HEDEFLER.includes(k.hedef) ? k.hedef : 33,
ses: ZIKIR_SESLER.some(s => s[0] === k.ses) ? k.ses : "kapali", titresim: k.titresim !== false };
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
+ kart("Hedef", `<div class="cipsec">${HEDEFLER.map(h => `<button class="secim ${h === v.hedef ? "on" : ""}" data-hedef="${h}">${h ? h : "Hedefsiz"}</button>`).join("")}</div>`)
+ kart("Ses ve titreşim", `<div class="cipsec">${ZIKIR_SESLER.map(([k, a]) => `<button class="secim ${v.ses === k ? "on" : ""}" data-zses="${k}" aria-pressed="${v.ses === k}">${k === "kapali" ? "🔇 " : k === "tik" ? "🔈 " : "🗣 "}${a}</button>`).join("")}</div>
<div class="cipsec" style="margin-top:8px"><button class="secim ${v.titresim ? "on" : ""}" id="zikirTitresim" aria-pressed="${v.titresim}">📳 Titreşim ${v.titresim ? "açık" : "kapalı"}</button></div>
<div class="kucukyazi" style="margin-top:8px">${navigator.vibrate ? "Sessiz + titreşim: namazda ya da kalabalıkta sesi kapatıp yalnızca titreşimle sayabilirsiniz." : "Bu telefon titreşimi desteklemiyor (iPhone tarayıcıları titreşim vermez); sessiz kullanımda yalnızca sayı ilerler."} “Zikri sesli söylesin” seçilince her dokunuşta zikir telefonun sesiyle okunur, hedef tamamlanınca haber verilir.</div>`);
},
kaydet() { sakla("zikir", this.v); },
goster() {
const v = this.v, R = 108, C = 2 * Math.PI * R;
$("zikirSayi").textContent = v.sayi; $("zikirTur").textContent = v.tur; $("zikirToplam").textContent = v.toplam;
$("zikirHalka").setAttribute("stroke-dashoffset", C * (1 - (v.hedef ? v.sayi / v.hedef : 0)));
},
titret(ms) { if (!this.v.titresim) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } },
ses(tamam) {
const v = this.v;
if (v.ses === "tik") ZSES.tik(tamam);
else if (v.ses === "soyle") ZSES.soyle(tamam ? `${v.hedef} tamamlandı` : (ZIKIR_OKUNUS[v.zikir] || String(v.sayi)));
},
sonra() {
const v = this.v;
$("zikirSay").onclick = () => {
v.sayi++; v.toplam++;
if (v.hedef && v.sayi >= v.hedef) { v.tur++; v.sayi = 0; this.titret([80, 60, 80]); this.ses(true); bildir(`${v.hedef} tamamlandı • ${v.tur}. tur`); }
else { this.titret(15); this.ses(false); }
this.kaydet(); this.goster();
};
$("zikirGeri").onclick = () => { if (v.sayi > 0) { v.sayi--; v.toplam = Math.max(0, v.toplam - 1); this.kaydet(); this.goster(); } };
$("zikirSifir").onclick = () => $("zikirOnay").classList.remove("gizli");
$("onayHayir").onclick = () => $("zikirOnay").classList.add("gizli");
$("onayEvet").onclick = () => { v.sayi = 0; v.tur = 0; this.kaydet(); YONLENDIR.yenile(); };
document.querySelectorAll("[data-zikir]").forEach(b => b.onclick = () => { v.zikir = +b.dataset.zikir; v.sayi = 0; v.tur = 0; this.kaydet(); YONLENDIR.yenile(); });
document.querySelectorAll("[data-zses]").forEach(b => b.onclick = () => { v.ses = b.dataset.zses; this.kaydet(); if (v.ses === "tik") ZSES.tik(false); if (v.ses === "soyle") ZSES.soyle(ZIKIR_OKUNUS[v.zikir] || "Bir"); YONLENDIR.yenile(); });
$("zikirTitresim").onclick = () => { v.titresim = !v.titresim; this.kaydet(); this.titret(40); YONLENDIR.yenile(); };
document.querySelectorAll("[data-hedef]").forEach(b => b.onclick = () => { v.hedef = +b.dataset.hedef; v.sayi = 0; this.kaydet(); YONLENDIR.yenile(); });
},
};
