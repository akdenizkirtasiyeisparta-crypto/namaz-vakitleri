IKON.hilal = '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z"/><path d="M18 6.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>';
function ramazanBilgi(d) {
const b = gunBasi(d || new Date());
for (const [t, ad] of DINI) {
if (!ad.startsWith("Ramazan Başlangıcı")) continue;
const bas = gunAl(t), bay = DINI.find(([t2, ad2]) => ad2 === "Ramazan Bayramı 1. Gün" && t2 > t);
if (!bay) continue;
const son = gunAl(bay[0]), toplam = gunFark(son, bas);
if (b >= bas && b < son) return { durum: "icinde", bas, son, toplam, gun: gunFark(b, bas) + 1 };
if (b < bas && gunFark(bas, b) <= 60) return { durum: "once", bas, son, toplam, kalan: gunFark(bas, b) };
}
return null;
}
function gunAl(t) { const [y, m, g] = t.split("-").map(Number); return new Date(y, m - 1, g); }
function ramazanHedef(simdi) {
const v = vakitler(simdi).s, imsak = zaman(simdi, v[0]), aksam = zaman(simdi, v[4]);
if (simdi < imsak) return { ad: "Sahur (imsak)", t: imsak };
if (simdi < aksam) return { ad: "İftar", t: aksam };
const y = gunEkle(gunBasi(simdi), 1);
return { ad: "Sahur (imsak)", t: zaman(y, vakitler(y).s[0]), yarin: true };
}
function ramazanKalanYaz(simdi) {
const h = ramazanHedef(simdi), f = Math.max(0, h.t - simdi);
return [h, iki(Math.floor(f / 3600e3)) + ":" + iki(Math.floor(f / 6e4) % 60) + ":" + iki(Math.floor(f / 1e3) % 60)];
}
const ORUC = {
v() { const x = oku("oruc") || {}; return { g: x.g && typeof x.g === "object" ? x.g : {}, kaza: Number.isInteger(x.kaza) && x.kaza >= 0 ? x.kaza : 0 }; },
kaydet(v) { sakla("oruc", v); },
dongu(k) {
const v = this.v(), e = v.g[k] || 0, y = (e + 1) % 3;
if (y) v.g[k] = y; else delete v.g[k];
if (y === 2) v.kaza++; else if (e === 2 && v.kaza > 0) v.kaza--;
this.kaydet(v); return y;
},
};
function ramazanKarti(simdi) {
const r = ramazanBilgi(simdi); if (!r) return "";
if (r.durum === "once")
return `<section class="kart ozel ramazan-kart" data-git="ramazan"><div style="min-width:0"><div class="kb" style="margin:0">🌙 Ramazan yaklaşıyor</div>
<div class="ad">${r.kalan === 1 ? "Yarın ilk oruç" : `Ramazan'a ${r.kalan} gün`}</div>
<div class="kucukyazi">İlk oruç ${r.bas.getDate()} ${AYLAR[r.bas.getMonth()]} ${r.bas.getFullYear()} • ${GUNLER[r.bas.getDay()]}</div></div>
<div class="gunkutu"><b>${r.kalan}</b>gün</div></section>`;
const [h, k] = ramazanKalanYaz(simdi), d = ORUC.v().g[anahtar(simdi)] || 0;
return `<section class="kart ramazan-kart ramazan-ic">
<div class="r"><div class="kb" style="margin:0">🌙 Ramazan'ın ${r.gun}. günü</div><button class="bag" data-git="ramazan">Ramazan ›</button></div>
<div class="rm-sayac"><span id="rmAd">${h.ad}${h.yarin ? " (yarın)" : ""} vaktine</span><b class="tab" id="rmKalan">${k}</b><small id="rmSaat">${ss(h.t)}</small></div>
<button class="dug genis ${d === 1 ? "" : "ikinci"}" data-oruc="${anahtar(simdi)}">${d === 1 ? "✓ Bugün oruç tuttum" : d === 2 ? "Bugün tutamadım (kazaya yazıldı)" : "Bugün oruç tuttum mu? İşaretle"}</button></section>`;
}
function ramazanSaniye(simdi) {
const e = $("rmKalan"); if (!e) return;
const [h, k] = ramazanKalanYaz(simdi);
e.textContent = k; $("rmAd").textContent = `${h.ad}${h.yarin ? " (yarın)" : ""} vaktine`; $("rmSaat").textContent = ss(h.t);
}
document.addEventListener("click", e => {
const b = e.target.closest("[data-oruc]"); if (!b) return;
const y = ORUC.dongu(b.dataset.oruc);
try { if (navigator.vibrate) navigator.vibrate(y === 1 ? 25 : 10); } catch (x) { }
bildir(y === 1 ? "Allah kabul etsin." : y === 2 ? "Kaza orucu olarak yazıldı." : "İşaret kaldırıldı.");
YONLENDIR.yenile();
});
SAYFA.ramazan = {
sekme: "vakitler",
ciz() {
const simdi = new Date();
let r = ramazanBilgi(simdi);
if (!r) for (const [t, ad] of DINI) if (ad.startsWith("Ramazan Başlangıcı") && gunAl(t) > simdi) {
const bas = gunAl(t), bay = DINI.find(([t2, a2]) => a2 === "Ramazan Bayramı 1. Gün" && t2 > t);
if (bay) { r = { durum: "once", bas, son: gunAl(bay[0]), toplam: gunFark(gunAl(bay[0]), bas), kalan: gunFark(bas, gunBasi(simdi)) }; break; }
}
let x = sayfaBasligi("Ramazan", r ? `${r.bas.getFullYear()} • ${r.toplam} gün` : "", true);
if (!r) return x + kart("", `<p class="duz">Takvimde sıradaki Ramazan bilgisi yok.</p>`);
const v = ORUC.v(), tutulan = Object.entries(v.g).filter(([k, d]) => d === 1 && k >= anahtar(r.bas) && k < anahtar(r.son)).length;
if (r.durum === "icinde") x += ramazanKarti(simdi);
else x += `<section class="kart ozel"><div><div class="kb" style="margin:0">İlk oruç</div><div class="ad">${r.bas.getDate()} ${AYLAR[r.bas.getMonth()]} ${r.bas.getFullYear()}, ${GUNLER[r.bas.getDay()]}</div>
<div class="kucukyazi">Bayram ${r.son.getDate()} ${AYLAR[r.son.getMonth()]} • Kadir Gecesi ${(() => { const k = DINI.find(([t, a]) => a === "Kadir Gecesi" && gunAl(t) > r.bas && gunAl(t) < r.son); return k ? `${gunAl(k[0]).getDate()} ${AYLAR[gunAl(k[0]).getMonth()]}` : "—"; })()}</div></div>
<div class="gunkutu"><b>${r.kalan}</b>gün</div></section>`;
let hucre = "";
for (let i = 0; i < r.toplam; i++) {
const d = gunEkle(r.bas, i), k = anahtar(d), s = v.g[k] || 0, gelecek = d > simdi;
hucre += `<button class="oc-gun ${s === 1 ? "tuttu" : s === 2 ? "kaza" : ""}${anahtar(simdi) === k ? " bugun" : ""}" ${gelecek ? "disabled" : `data-oruc="${k}"`} aria-label="${i + 1}. gün ${d.getDate()} ${AYLAR[d.getMonth()]}"><b>${i + 1}</b><small>${d.getDate()} ${AYLAR[d.getMonth()].slice(0, 3)}</small></button>`;
}
x += kart(`Oruç çetelesi • ${tutulan}/${r.toplam}`, `<div class="oc-izgara">${hucre}</div>
<div class="kucukyazi" style="margin-top:8px">Güne dokunun: bir kez <b style="color:var(--tur)">tuttum</b>, iki kez <b style="color:#B3261E">tutamadım</b> (kazaya yazılır), üç kez boş.</div>`);
x += `<button class="kuran-serit" data-git="zekat"><span class="ks-ik" aria-hidden="true" style="font-size:1.3rem">💰</span><span class="ks-yazi"><b>Zekât ve fitre hesapla</b><small>Fitre ${FITRE.tutar} ₺ • güncel altın fiyatıyla zekât</small></span><span class="ks-ok" aria-hidden="true">›</span></button>`;
x += kart("Kaza orucu", `<div class="r"><div class="kucukyazi">Tutulacak kaza orucu</div>
<div class="r" style="gap:8px"><button class="secim" data-okaza="-1" aria-label="Azalt">−</button><b class="tab" style="font-size:1.4rem;min-width:2ch;text-align:center">${v.kaza}</b><button class="secim" data-okaza="1" aria-label="Artır">+</button></div></div>`);
const a = typeof BILDIRIM !== "undefined" ? BILDIRIM.ayar() : null, acik = typeof BILDIRIM !== "undefined" && BILDIRIM.durum() === "acik";
x += kart("Sahur bildirimi", acik
? `<div class="cipsec"><button class="secim${a.sahur ? " on" : ""}" id="rmSahur" aria-pressed="${a.sahur}">🌙 İmsaktan 45 dk önce sahur için uyandır</button></div>`
: `<p class="duz">Sahur hatırlatması için önce bildirimleri açın.</p><button class="dug" data-git="ayarlar" style="margin-top:8px">Bildirim ayarları ›</button>`);
let t = `<tr><th>Gün</th><th>Tarih</th><th>İmsak</th><th>İftar</th></tr>`;
for (let i = 0; i < r.toplam; i++) {
const d = gunEkle(r.bas, i), s = vakitler(d).s;
t += `<tr class="${anahtar(d) === anahtar(simdi) ? "bugun" : ""}${d.getDay() === 5 ? " cuma" : ""}"><td>${i + 1}</td><td>${d.getDate()} ${AYLAR[d.getMonth()].slice(0, 3)} ${GUN_KISA[d.getDay()]}</td><td>${s[0]}</td><td>${s[4]}</td></tr>`;
}
x += kart(`Ramazan imsakiyesi • ${esc(DURUM.yer.ad)}`, `<table class="vtablo tab rm-tablo">${t}</table>`);
return x;
},
sonra() {
document.querySelectorAll("[data-okaza]").forEach(b => b.onclick = () => { const v = ORUC.v(); v.kaza = Math.max(0, v.kaza + Number(b.dataset.okaza)); ORUC.kaydet(v); YONLENDIR.yenile(); });
const s = $("rmSahur");
if (s) s.onclick = async () => {
s.disabled = true;
try { const a = BILDIRIM.ayar(); a.sahur = !a.sahur; sakla("bildirim", a); await BILDIRIM.guncelle(false); bildir(a.sahur ? "Sahur bildirimi açıldı." : "Sahur bildirimi kapatıldı."); }
catch (e) { bildir(e.message || "Bir sorun oluştu"); }
YONLENDIR.yenile();
};
},
saniye() { ramazanSaniye(new Date()); },
};
