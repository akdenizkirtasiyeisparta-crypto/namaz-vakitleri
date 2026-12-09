function ezani(d, s) {
const dk = mod(Math.round((zaman(d, s) - zaman(d, vakitler(d).s[4])) / 6e4), 720);
const sa = Math.floor(dk / 60);
return (sa === 0 ? 12 : sa) + ":" + iki(dk % 60);
}
SAYFA.takvim = {
gun: null,
ciz() {
const bugun = gunBasi(new Date());
if (!this.gun) this.gun = bugun;
const g = this.gun, v = vakitler(g), ol = olaylar(g), h = hicri(g);
const ozel = ol.some(o => o.dini), anaRenk = ozel || g.getDay() === 5 ? "var(--kir)" : "var(--lac)";
const yilGunu = gunFark(g, new Date(g.getFullYear(), 0, 1)) + 1;
const yilSonu = gunFark(new Date(g.getFullYear(), 11, 31), g);
const satir = (a, b) => `<div class="bsatir"><span>${a}</span><b>${esc(b)}</b></div>`;
const soz = sozSec(g, 2);
let x = sayfaBasligi("Takvim", "Takvim yaprağı • Dini günler • Halk takvimi", false);
x += `<section class="kart yaprak-kart">
<div class="yaprak-ay" style="background:${anaRenk}">${AYLAR[g.getMonth()].toLocaleUpperCase("tr")} ${g.getFullYear()}</div>
<div class="yaprak" id="yaprak">
<div class="yaprak-gun serif" style="color:${anaRenk}">${g.getDate()}</div>
<div class="yaprak-gunadi" style="background:${anaRenk}">${GUNLER[g.getDay()].toLocaleUpperCase("tr")}</div>
${ol.length ? `<div class="yaprak-olay" style="color:${ozel ? "var(--kir)" : "var(--tur)"}">${ol.map(o => esc(o.ad)).join(" • ")}</div>` : ""}
<div class="bsatirlar">${satir("Hicrî", h.metin || "—")}${satir("Rumî", rumi(g))}${satir("Gün sayısı", `${kasimHizir(g)} • ${devre(g)}`)}${satir("Yılın", `${yilGunu}. günü • ${yilSonu} gün kaldı`)}</div>
<div class="yvakit tab">${v.s.map((s, i) => `<div><span>${AD[i]}</span><b>${s}</b><i>Ezanî ${ezani(g, s)}</i></div>`).join("")}</div>
${v.resmi ? "" : `<div class="kucukyazi" style="text-align:center;margin-top:4px">Bu günün vakitleri hesaplandı (1-2 dk fark olabilir).</div>`}
</div>
<div class="yaprak-gec"><button class="dug ikinci" id="gunGeri">‹ Önceki gün</button>${gunFark(g, bugun) !== 0 ? `<button class="dug" id="gunBugun">Bugün</button>` : ""}<button class="dug ikinci" id="gunIleri">Sonraki gün ›</button></div>
<div class="kucukyazi" style="text-align:center;margin-top:8px">Günler arasında geçmek için yaprağı sağa sola kaydırın.</div></section>`;
x += kart(`Yaprağın arkası • ${TUR_ADI[soz.tur]}`, `<blockquote class="soz">“${esc(soz.metin)}”</blockquote><div class="kucukyazi">— ${esc(soz.kaynak)}</div>`);
x += SAYFA.dini.liste(bugun, true);
const halk = yaklasanlar(bugun, 90).filter(o => !o.dini);
x += kart("Halk takvimi (90 gün)", `<ul class="olaylar">${halk.map(o => {
const k = gunFark(o.tarih, bugun);
return `<li><div><b>${esc(o.ad)}</b><span>${kisaTarih(o.tarih)}</span></div><em>${k === 0 ? "Bugün" : k + " gün"}</em></li>`;
}).join("")}</ul><div class="kucukyazi">Fırtına, cemre ve mevsim günleri geleneksel halk takvimidir; tarihler 1-2 gün sapabilir.</div>`);
return x;
},
sonra() {
const kay = n => { this.gun = gunEkle(this.gun, n); YONLENDIR.yenile(); window.scrollTo(0, 0); };
$("gunGeri").onclick = () => kay(-1);
$("gunIleri").onclick = () => kay(1);
if ($("gunBugun")) $("gunBugun").onclick = () => { this.gun = null; YONLENDIR.yenile(); };
const y = $("yaprak"); let x0 = null, y0 = null;
y.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
y.addEventListener("touchend", e => {
if (x0 == null) return;
const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) kay(dx < 0 ? 1 : -1);
}, { passive: true });
},
};
SAYFA.dini = {
sekme: "vakitler",
liste(bugun, kisa) {
const l = DINI.map(([t, ad, tur]) => [tarihOku(t), ad, tur]).filter(([t]) => gunFark(t, bugun) >= 0);
const goster = kisa ? l.slice(0, 8) : l;
return kart("Dini günler", `<ul class="olaylar">${goster.map(([t, ad, tur]) => {
const k = gunFark(t, bugun);
return `<li class="${tur}"><div><b>${esc(ad)}</b><span>${kisaTarih(t)} ${t.getFullYear()}</span></div><em>${k === 0 ? "Bugün" : k + " gün"}</em></li>`;
}).join("")}</ul>
${kisa && l.length > 8 ? `<div style="text-align:right"><button class="bag" data-git="dini">Tümü ›</button></div>` : ""}
<div class="kucukyazi">Kaynak: Diyanet İşleri Başkanlığı dinî günler takvimi. Kandil tarihleri, gecenin başladığı akşamın tarihidir.</div>`);
},
ciz() { return sayfaBasligi("Dini Günler", "Kandiller, bayramlar ve mübarek günler", true) + this.liste(gunBasi(new Date()), false); },
};
