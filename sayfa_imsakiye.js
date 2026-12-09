SAYFA.imsakiye = {
ay: null,
ciz() {
const bugun = gunBasi(new Date());
if (!this.ay) this.ay = new Date(bugun.getFullYear(), bugun.getMonth(), 1);
const a = this.ay, son = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
const diniler = new Set(DINI.filter(d => d[2]).map(d => d[0]));
let resmiVar = false;
let t = `<tr><th class="tcol">Tarih</th>${AD.map((x, i) => `<th><span class="uzun">${x}</span><span class="kisa">${AD_KISA[i]}</span></th>`).join("")}</tr>`;
for (let g = 1; g <= son; g++) {
const d = new Date(a.getFullYear(), a.getMonth(), g), v = vakitler(d), k = anahtar(d);
if (v.resmi) resmiVar = true;
const sinif = [gunFark(d, bugun) === 0 ? "bugun" : "", diniler.has(k) ? "dinigun" : ""].join(" ");
t += `<tr class="${sinif}" ${gunFark(d, bugun) === 0 ? 'id="bugunSatir"' : ""}><td class="tcol ${d.getDay() === 5 ? "cuma" : ""}">${g} ${GUN_KISA[d.getDay()]}</td>${v.s.map(s => `<td>${s}</td>`).join("")}</tr>`;
}
const ayAdi = `${AYLAR[a.getMonth()]} ${a.getFullYear()}`;
return sayfaBasligi("İmsakiye", `${DURUM.yer.ad} • ${ayAdi}`, false)
+ `<section class="kart"><div class="aygec">
<button class="dug ikinci" id="ayGeri" aria-label="Önceki ay">‹ Önceki</button>
<b>${ayAdi}</b>
<button class="dug ikinci" id="ayIleri" aria-label="Sonraki ay">Sonraki ›</button></div>
<table class="vtablo imsakiye tab">${t}</table>
<div class="kucukyazi" style="margin-top:10px">${resmiVar ? "Kaynak: Diyanet İşleri Başkanlığı vakitleri (bulunmayan günler hesaplandı)." : "Vakitler Diyanet yöntemiyle hesaplandı; resmi vakitlerden 1-2 dk farklı olabilir."}
Kırmızı satır: kandil/bayram, yeşil gün: cuma.</div>
${gunFark(a, new Date(bugun.getFullYear(), bugun.getMonth(), 1)) !== 0 ? `<div style="text-align:center;margin-top:10px"><button class="dug" id="ayBugun">Bu aya dön</button></div>` : ""}</section>`;
},
sonra() {
const kay = n => { this.ay = new Date(this.ay.getFullYear(), this.ay.getMonth() + n, 1); YONLENDIR.yenile(); };
$("ayGeri").onclick = () => kay(-1);
$("ayIleri").onclick = () => kay(1);
if ($("ayBugun")) $("ayBugun").onclick = () => { this.ay = null; YONLENDIR.yenile(); };
},
};
