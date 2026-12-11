const ZIKIRLER = ["Sübhânallah", "Elhamdülillah", "Allâhu ekber", "Lâ ilâhe illallah", "Estağfirullah", "Salavat", "Serbest sayım"];
const HEDEFLER = [33, 99, 100, 1000, 0];
const ZIKIR_OKUNUS = ["Sübhanallah", "Elhamdülillah", "Allahu ekber", "Lâ ilahe illallah", "Estağfirullah", "Allahümme salli alâ seyyidina Muhammed", ""];
const ZIKIR_AR = ["سُبْحَانَ اللّٰهِ", "اَلْحَمْدُ لِلّٰهِ", "اَللّٰهُ أَكْبَرُ", "لَا إِلٰهَ إِلَّا اللّٰهُ", "أَسْتَغْفِرُ اللّٰهَ", "اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ", ""];
const ZIKIR_SESLER = [["kapali", "Sessiz"], ["tik", "Tık sesi"], ["soyle", "Sesli okusun"]];
const ZIKIR_KELIME = [["037_159_001", "037_159_002"], ["001_002_001", "001_002_002"], ["112_002_001", "040_010_007"],
["047_019_003", "047_019_004", "047_019_005", "047_019_006"], ["012_098_003", "073_020_067"], null, null];
const ZINSAN = {
hazir: {}, yukleniyor: {}, kaynak: null,
ctx() { ZSES.ctx = ZSES.ctx || new (window.AudioContext || window.webkitAudioContext)(); return ZSES.ctx; },
var(i) { return !!ZIKIR_KELIME[i]; },
hazirla(i) {
if (!ZIKIR_KELIME[i] || this.hazir[i] || this.yukleniyor[i]) return this.yukleniyor[i] || Promise.resolve(this.hazir[i]);
const c = this.ctx();
this.yukleniyor[i] = Promise.all(ZIKIR_KELIME[i].map(f => fetch(`https://audio.qurancdn.com/wbw/${f}.mp3`)
.then(r => { if (!r.ok) throw new Error("ses"); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b))))
.then(parcalar => {
const sr = c.sampleRate, ara = Math.round(sr * 0.05), kes = parcalar.map(ab => {
const d = ab.getChannelData(0); let mx = 0; for (let k = 0; k < d.length; k++) if (Math.abs(d[k]) > mx) mx = Math.abs(d[k]);
const e = mx * 0.03, pay = Math.round(ab.sampleRate * 0.03); let a = 0, z = d.length - 1;
while (a < z && Math.abs(d[a]) < e) a++; while (z > a && Math.abs(d[z]) < e) z--;
return [ab, Math.max(0, a - pay), Math.min(d.length, z + pay)];
});
const boy = kes.reduce((t, [, a, z]) => t + (z - a), 0) + ara * (kes.length - 1);
const out = c.createBuffer(1, boy, sr), o = out.getChannelData(0); let p = 0;
kes.forEach(([ab, a, z], j) => { o.set(ab.getChannelData(0).subarray(a, z), p); p += z - a + (j < kes.length - 1 ? ara : 0); });
this.hazir[i] = out; delete this.yukleniyor[i]; return out;
}).catch(e => { delete this.yukleniyor[i]; throw e; });
return this.yukleniyor[i];
},
cal(i) {
const b = this.hazir[i]; if (!b) { this.hazirla(i).catch(() => { }); return false; }
try {
const c = this.ctx(); if (c.state === "suspended") c.resume();
if (this.kaynak) { try { this.kaynak.stop(); } catch (e) { } }
const s = c.createBufferSource(), g = c.createGain(); g.gain.value = 1.4;
s.buffer = b; s.connect(g); g.connect(c.destination); s.start(); this.kaynak = s;
return true;
} catch (e) { return false; }
},
};
const ZKAYIT = {
kayitci: null, parca: [], ses: {}, zaman: null,
al(i) { const v = oku("zikir_ses_" + i); return typeof v === "string" && v.startsWith("data:audio/") ? v : null; },
cal(i) {
const v = this.al(i); if (!v) return false;
try { const a = this.ses[i] && this.ses[i].src === v ? this.ses[i] : (this.ses[i] = new Audio(v)); a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { return false; }
return true;
},
sil(i) { try { localStorage.removeItem("nv_zikir_ses_" + i); } catch (e) { } delete this.ses[i]; },
kayitta() { return !!(this.kayitci && this.kayitci.state === "recording"); },
async baslat(i, bitince) {
if (!navigator.mediaDevices || !window.MediaRecorder) { bildir("Bu tarayıcı ses kaydını desteklemiyor."); return; }
let akis;
try { akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
catch (e) { bildir("Mikrofon izni verilmedi."); return; }
const tur = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
this.parca = [];
this.kayitci = new MediaRecorder(akis, tur ? { mimeType: tur, audioBitsPerSecond: 48000 } : undefined);
this.kayitci.ondataavailable = e => { if (e.data && e.data.size) this.parca.push(e.data); };
this.kayitci.onstop = () => {
akis.getTracks().forEach(t => t.stop()); clearTimeout(this.zaman);
const blob = new Blob(this.parca, { type: this.kayitci.mimeType || tur || "audio/webm" });
if (blob.size < 800) { bildir("Kayıt çok kısa oldu, tekrar deneyin."); bitince(); return; }
if (blob.size > 300000) { bildir("Kayıt çok uzun; 6 saniyeyi geçmesin."); bitince(); return; }
const fr = new FileReader();
fr.onload = () => { sakla("zikir_ses_" + i, fr.result); delete this.ses[i]; bildir("Kaydedildi. Artık her dokunuşta bu ses çalacak."); bitince(); };
fr.readAsDataURL(blob);
};
this.kayitci.start();
this.zaman = setTimeout(() => this.bitir(), 6000);
},
bitir() { if (this.kayitta()) this.kayitci.stop(); },
};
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
soyle(metin, arapca) {
try {
if (!("speechSynthesis" in window) || !metin) return;
speechSynthesis.cancel();
const sesler = speechSynthesis.getVoices(), ar = arapca && sesler.find(v => /^ar/i.test(v.lang));
const u = new SpeechSynthesisUtterance(ar ? arapca : metin);
u.lang = ar ? ar.lang : "tr-TR"; u.rate = ar ? 0.9 : 1.05;
const s = ar || sesler.find(v => /^tr/i.test(v.lang)); if (s) u.voice = s;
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
${v.ses === "soyle" ? `<div class="zkayit">
<b>${esc(ZIKIRLER[v.zikir])} — ${ZKAYIT.al(v.zikir) ? "kendi kaydınız çalıyor" : "henüz kayıt yok"}</b>
<div class="kucukyazi">${ZKAYIT.al(v.zikir) ? "Her dokunuşta sizin kaydınız çalar." : ZINSAN.var(v.zikir) ? "Her dokunuşta zikir, Kur'an hafızının gerçek sesinden okunur (Kur'an'daki kelime kayıtlarından). İsterseniz kendi sesinizi de kaydedebilirsiniz." : "Bu zikrin hazır sesi yok; kendi sesinizle bir kez kaydedin, her dokunuşta o çalsın. Kayıt yokken tık sesi çalar."}</div>
<div class="cipsec" style="margin-top:8px"><button class="dug" id="zkKaydet">🎙 ${ZKAYIT.al(v.zikir) ? "Yeniden kaydet" : "Kendi sesimle kaydet"}</button>
${ZKAYIT.al(v.zikir) ? '<button class="dug ikinci" id="zkDinle">▶ Dinle</button><button class="dug ikinci" id="zkSil">Sil</button>' : ""}</div></div>` : ""}
<div class="kucukyazi" style="margin-top:8px">${navigator.vibrate ? "Sessiz + titreşim: namazda ya da kalabalıkta sesi kapatıp yalnızca titreşimle sayabilirsiniz." : "Bu telefon titreşimi desteklemiyor (iPhone tarayıcıları titreşim vermez); sessiz kullanımda yalnızca sayı ilerler."}</div>`);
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
else if (v.ses === "soyle") {
if (tamam) { ZSES.tik(true); return; }
if (ZKAYIT.cal(v.zikir)) return;
if (ZINSAN.cal(v.zikir)) return;
ZSES.tik(false);
}
},
sonra() {
const v = this.v;
if (v.ses === "soyle" && !ZKAYIT.al(v.zikir)) ZINSAN.hazirla(v.zikir).catch(() => { });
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
document.querySelectorAll("[data-zses]").forEach(b => b.onclick = () => { v.ses = b.dataset.zses; this.kaydet(); if (v.ses === "tik") ZSES.tik(false); if (v.ses === "soyle") this.ses(false); YONLENDIR.yenile(); });
const kk = $("zkKaydet");
if (kk) kk.onclick = () => {
if (ZKAYIT.kayitta()) { ZKAYIT.bitir(); return; }
ZKAYIT.baslat(v.zikir, () => YONLENDIR.yenile()).then(() => { if (ZKAYIT.kayitta()) { kk.textContent = "⏺ Kaydediliyor… bitirmek için dokunun"; kk.classList.add("kirmizi"); } });
};
const kd = $("zkDinle"); if (kd) kd.onclick = () => ZKAYIT.cal(v.zikir);
const ks = $("zkSil"); if (ks) ks.onclick = () => { ZKAYIT.sil(v.zikir); YONLENDIR.yenile(); };
$("zikirTitresim").onclick = () => { v.titresim = !v.titresim; this.kaydet(); this.titret(40); YONLENDIR.yenile(); };
document.querySelectorAll("[data-hedef]").forEach(b => b.onclick = () => { v.hedef = +b.dataset.hedef; v.sayi = 0; this.kaydet(); YONLENDIR.yenile(); });
},
};
