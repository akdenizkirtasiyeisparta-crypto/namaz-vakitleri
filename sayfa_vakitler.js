const KISA_KUCUK = [
["Zikirmatik", "zikir", "zikir"], ["Camiler", "camiler", "camiler"], ["Ramazan", "ramazan", "ramazan"],
["Dini Günler", "dini", "dini"], ["Esma", "esma", "esma"], ["Sözler", "sozler", "sozler"],
];
function kerahatAraliklari(d, s) {
const g = zaman(d, s[1]), o = zaman(d, s[2]), a = zaman(d, s[4]);
return [
[g, new Date(+g + 45 * 6e4), "Güneş doğarken"],
[new Date(o - 10 * 6e4), o, "Güneş tepedeyken"],
[new Date(a - 45 * 6e4), a, "Güneş batarken"],
];
}
function vakitlerMetni(d) {
const v = vakitler(d).s;
return `${DURUM.yer.ad} • ${uzunTarih(d)}\n` + AD.map((a, i) => `${a}: ${v[i]}`).join("\n") + "\n\nNamaz Vakitleri";
}
SAYFA.vakitler = {
durum: "",
ciz() {
const simdi = new Date(), b = gunBasi(simdi), vd = vakitDurumu(simdi), s = vd.bugun.s;
this.durum = anahtar(simdi) + "|" + vd.akt;
const h = hicri(simdi);
let x = `<header class="ust">
<div class="r"><button class="yer" data-konum aria-label="Konumu değiştir">${ikon("konum", "#fff", 20)} <span>${esc(DURUM.yer.ad)}</span> ▾</button>
<span class="ust-sag"><a class="pay-ust fetva-ust" href="tel:190" aria-label="Alo Fetva 190: dini sorular için ara">${ikonResim("fetva", 24)}<b>190</b></a><button class="pay-ust" data-paylas aria-label="Vakitleri paylaş">${renkliIkon("paylas", "#E8C46A", "transparent", 20)}</button></span></div>
<div class="tarih">${uzunTarih(simdi)} • ${esc(h.metin)} • ${rumi(simdi)}</div>
<div class="sayac"><span class="buyuk-logo" id="ustLogo" role="img" aria-label="Vakit halkası: ${AD[vd.akt]} vakti">${logoSvg(vd.akt, logoDurumu(simdi).oran, 100, true, false, true)}</span>
<div class="sayac-metin"><div class="bas">Sıradaki vakit: <b id="siradaki"></b></div>
<div class="sn tab" id="sn">--:--:--</div><div class="yazi" id="kalanYazi"></div></div></div>
<div class="cipler tab">${s.map((t, i) => `<div class="cip ${i === vd.akt ? "akt" : ""}"><span>${AD[i]}</span><b>${t}</b></div>`).join("")}</div>
${this.ceteleSatiri(simdi, vd)}
${this.yaklasanSatiri(simdi)}
<div class="kaynak">${esc(DURUM.kaynak)}</div>${CAMI_SILUET}</header>`;
const hv = typeof HATIM !== "undefined" ? HATIM.veri() : null;
x += `<div class="kisa"><button class="kb2" data-git="dualar" style="--a:#FFF0D6">${ikonResim("dualar", 46)}<span>Dualar<small>Namaz sonrası tesbihat</small></span></button>
<button class="kb2" data-git="hatim" style="--a:#E3F3DC">${ikonResim("hatim", 46)}<span>Hatim<small>${hv ? `Bugün ${HATIM.bugun()}/${hv.hedef} sayfa` : "Hatim takibi"}</small></span></button>
<div class="kk">${KISA_KUCUK.map(([a, ik, git]) => `<button data-git="${git}">${ikonResim(ik, 30)}<span>${a}</span></button>`).join("")}</div></div>`;
const son = typeof KAYAR !== "undefined" && KAYAR.son;
x += `<button class="kuran-serit" data-git="kuran"><span class="ks-ik" aria-hidden="true">${ikon("kuran", "#E8C46A", 26)}</span>
<span class="ks-yazi"><b>Kur'an-ı Kerim</b><small>${son && son.sayfa ? `Kaldığın yer: ${esc(sureAdi(son.s))} ${son.a}. ayet` : "Oku • Dinle • Meal • Kitap sayfası"}</small></span>
<span class="ks-ok" aria-hidden="true">›</span></button>`;
x += `<button class="ogren-serit" data-git="ogren"><span class="os-ik" aria-hidden="true">🕌</span><span class="ks-yazi"><b>Namaz ve Abdest Öğren</b><small>Erkek ve kadın için resimli, adım adım</small></span><span class="ks-ok" aria-hidden="true">›</span></button>`;
const rb = typeof ramazanBilgi === "function" ? ramazanBilgi(simdi) : null;
if (rb && rb.durum === "icinde") x += ramazanKarti(simdi);
x += GUNUN_AYETI.kart(simdi);
x += BILDIRIM.oneriKarti() || PWA.oneriKarti();
const ker = kerahatAraliklari(simdi, s).find(([a, c]) => simdi >= a && simdi < c);
if (ker) x += `<section class="kart uyari-kart"><b>Kerahat vakti</b> (${ker[2].toLocaleLowerCase("tr")}): ${ss(ker[0])}–${ss(ker[1])}. Bu sürede namaz kılınmaz.</section>`;
const soz = sozSec(simdi, vd.akt);
x += kart(`Vaktin sözü • ${TUR_ADI[soz.tur]}`, `<blockquote class="soz">“${esc(soz.metin)}”</blockquote>
<div class="r"><span class="kucukyazi">— ${esc(soz.kaynak)}</span><button class="bag" data-sozpaylas>Paylaş ›</button></div>`);
const yarin = gunEkle(b, 1), notlar = [`${kasimHizir(simdi)} • ${devre(simdi)}`];
const hy = hicri(yarin); if (hy.gun === 1) notlar.push(`Yarın ${HICRI_AY[hy.ay]} ayı başlıyor`);
const halkSonraki = yaklasanlar(yarin, 30).find(o => !o.dini);
x += `<section class="kart yaprak-mini" data-git="takvim">
<div class="yaprak-kucuk"><div class="ay">${AYLAR[simdi.getMonth()].toLocaleUpperCase("tr")}</div><div class="gun serif">${simdi.getDate()}</div><div class="hg">${GUNLER[simdi.getDay()].toLocaleUpperCase("tr")}</div></div>
<div style="min-width:0"><div class="kb" style="margin:0">Takvim yaprağı</div>${notlar.map(esc).join("<br>")}
${halkSonraki ? `<br><span style="color:var(--tur)">${halkSonraki.tarih.getDate()} ${AYLAR[halkSonraki.tarih.getMonth()]}: ${esc(halkSonraki.ad)}</span>` : ""}</div></section>`;
const dogus = new Date(+zaman(simdi, s[1]) + 7 * 6e4), batis = new Date(zaman(simdi, s[4]) - 7 * 6e4), uz = batis - dogus;
x += kart("Günün bilgileri", `<div class="izgara">${[
["Güneş doğuşu", ss(dogus)], ["Güneş batışı", ss(batis)],
["Kıble açısı", Math.round(kibleAcisi(DURUM.yer.lat, DURUM.yer.lng)) + "°"],
["Gün uzunluğu", Math.floor(uz / 3600e3) + " sa " + Math.floor(uz / 6e4) % 60 + " dk"]]
.map(([a, v]) => `<div class="kutu">${a}<b class="tab">${v}</b></div>`).join("")}</div>
<div class="kucukyazi" style="color:var(--altK);margin-top:8px">Kerahat vakitleri (yaklaşık): ${kerahatAraliklari(simdi, s).map(([a, c]) => ss(a) + "–" + ss(c)).join(" • ")}</div>`);
let t = `<tr><th>Gün</th>${AD_KISA.map(a => `<th>${a}</th>`).join("")}</tr>`;
for (let i = 0; i < 7; i++) {
const d = gunEkle(b, i), cuma = d.getDay() === 5;
t += `<tr class="${i ? "" : "bugun"}"><td class="${cuma ? "cuma" : ""}">${GUN_KISA[d.getDay()]}</td>${vakitler(d).s.map(v => `<td>${v}</td>`).join("")}</tr>`;
}
x += kart("Bu hafta", `<table class="vtablo tab">${t}</table><div style="text-align:right;margin-top:8px"><button class="bag" data-git="imsakiye">Aylık imsakiye ›</button></div>`);
return x;
},
yaklasanSatiri(simdi) {
const b = gunBasi(simdi), l = [], yaprak = (tarih, ad, alt, git) => `<button class="yg4" data-git="${git}"><span class="yap" aria-hidden="true"><small>${AYLAR[tarih.getMonth()].slice(0, 3).toLocaleUpperCase("tr")}</small><b>${tarih.getDate()}</b></span>
<span class="m"><b>${esc(ad)}</b><span>${esc(alt)}</span></span></button>`;
const oz = enYakinOzelGun(simdi), rb = typeof ramazanBilgi === "function" ? ramazanBilgi(simdi) : null;
if (oz && !(rb && rb.durum === "once" && /^Ramazan Başlangıcı/.test(oz.ad))) l.push(yaprak(oz.tarih, oz.ad, kalanYazi(gunFark(oz.tarih, b)), "dini"));
if (rb && rb.durum === "once") l.push(yaprak(rb.bas, "Ramazan", rb.kalan === 1 ? "Yarın ilk oruç" : `${rb.kalan} gün sonra`, "ramazan"));
return l.length ? `<div class="yg-sira${l.length > 1 ? " iki" : ""}">${l.join("")}</div>` : "";
},
ceteleSatiri(simdi, vd) {
if (typeof SAYFA.cetele === "undefined") return "";
const c = SAYFA.cetele; if (!c.v) c.yukle();
const l = c.durum(simdi), [say, n] = c.sayi(simdi), seri = c.seri();
return `<div class="cz2"><button class="halka" data-git="cetele" style="--o:${(say / n * 360).toFixed(1)}deg" aria-label="Bugün ${say}/${n} kılındı${seri ? `, ${seri} gün seri` : ""}. Çeteleyi aç"><i>${say}/${n}</i>${seri ? `<em>🔥${seri}</em>` : ""}</button>
<div class="d" style="--n:${n}">${CETELE_AD.slice(0, n).map((ad, i) => `<button data-chiz="${i}" aria-pressed="${!!l[i]}" aria-label="${ad} namazını ${l[i] ? "kılınmadı yap" : "kıldım olarak işaretle"}"><span class="${l[i] ? "k" : ""}">${l[i] ? "✓" : ""}</span>${ad}</button>`).join("")}</div></div>`;
},
sonra() {
this.saniye();
GUNUN_AYETI.doldur(new Date());
document.querySelectorAll("[data-chiz]").forEach(b => b.onclick = () => {
const c = SAYFA.cetele, k = anahtar(new Date()), i = +b.dataset.chiz, l = (c.v.g[k] || [0, 0, 0, 0, 0, 0]).slice();
l[i] = l[i] ? 0 : 1; c.v.g[k] = l; c.kaydet();
try { if (navigator.vibrate) navigator.vibrate(l[i] ? 25 : 10); } catch (e) { }
if (l[i]) bildir(`${CETELE_AD[i]} namazı kılındı olarak işaretlendi`);
YONLENDIR.yenile();
});
PWA.oneriBagla();
BILDIRIM.oneriBagla();
const k = document.querySelector("[data-konum]"); if (k) k.onclick = () => konumPenceresi(true);
const p = document.querySelector("[data-paylas]"); if (p) p.onclick = async () => bildir(await paylas(vakitlerMetni(new Date())));
const sp = document.querySelector("[data-sozpaylas]");
if (sp) sp.onclick = async () => { const s = sozSec(new Date(), vakitDurumu(new Date()).akt); bildir(await paylas(`“${s.metin}”\n— ${s.kaynak}`)); };
},
saniye() {
const simdi = new Date(), vd = vakitDurumu(simdi);
if (anahtar(simdi) + "|" + vd.akt !== this.durum) { YONLENDIR.yenile(); return; }
const fark = Math.max(0, vd.hedef - simdi), sa = Math.floor(fark / 3600e3), dk = Math.floor(fark / 6e4) % 60, sn = Math.floor(fark / 1e3) % 60;
$("siradaki").textContent = AD[vd.sir] + " " + ss(vd.hedef);
ramazanSaniye(simdi);
$("sn").textContent = iki(sa) + ":" + iki(dk) + ":" + iki(sn);
$("kalanYazi").textContent = sa || dk ? `${KALAN[vd.sir]} ${sa ? sa + " saat " : ""}${dk} dakika kaldı` : `${KALAN[vd.sir]} 1 dakikadan az kaldı`;
if (sn === 0 || !this.logoKuruldu) { this.logoKuruldu = true; const l = logoDurumu(simdi); $("ustLogo").innerHTML = logoSvg(l.akt, l.oran, 100, true, false, true); PWA.faviconGuncelle(); }
},
};
