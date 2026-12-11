const AYAR_BOLUM = {
konum: ["📍", "#E3EEF9", "Konum"],
vakit: ["🕰", "#FDF1E2", "Vakit hesabı"],
bildirim: ["🔔", "#E8F5EE", "Ezan bildirimi"],
ozel: ["🕌", "#F1ECFA", "Cuma • Kandil • Sahur"],
kuran: ["📖", "#FBEFD3", "Kur'an okuma"],
hatim: ["✅", "#EAF4E4", "Hatim hedefi"],
zikir: ["📿", "#E6F0EC", "Zikirmatik"],
ramazan: ["🌙", "#EDEBFA", "Ramazan"],
veri: ["💾", "#EEEEEE", "Kayıtlı veriler"],
hakkinda: ["ℹ️", "#EEEEEE", "Hakkında"],
};
SAYFA.ayarlar = {
konumGerekli: false,
bolum: null,
deger(k) {
const y = DURUM.yer, b = typeof BILDIRIM !== "undefined" ? BILDIRIM : null;
if (k === "konum") return y ? `${y.ad} • ${y.gps ? "GPS" : "il merkezi"}` : "Seçilmedi";
if (k === "vakit") return "Diyanet";
if (k === "bildirim") return b && b.durum() === "acik" ? "Açık" : "Kapalı";
if (k === "ozel") { if (!b || b.durum() !== "acik") return "Kapalı"; const a = b.ayar(); return `${[a.cuma, a.kandil, a.sahur].filter(Boolean).length} açık`; }
if (k === "kuran") return `${hafizBilgi(KAYAR.hafiz)[1].split(" ").slice(-1)[0]} • ${((KURAN_MEAL.find(m => m[0] === KAYAR.meal) || [, ""])[1]).replace(/\s*\(.*\)/, "")}`;
if (k === "hatim") return `${HATIM.veri().hedef} sayfa`;
if (k === "zikir") { const z = SAYFA.zikir; if (!z.v) z.yukle(); return (ZIKIR_SESLER.find(s => s[0] === z.v.ses) || [, ""])[1]; }
if (k === "ramazan") { const r = ramazanBilgi(new Date()); return r ? (r.durum === "icinde" ? `${r.gun}. gün` : `${r.kalan} gün kaldı`) : ""; }
return "";
},
satir(k) {
const [ik, z, ad] = AYAR_BOLUM[k];
return `<button class="ay-sat" data-ayarbolum="${k}"><span class="ay-ik" style="background:${z}">${ik}</span><b>${esc(ad)}</b><i>${esc(this.deger(k))}</i><em aria-hidden="true">›</em></button>`;
},
grup(ad, l) { return `<div class="ay-grup"><div class="ay-gb">${ad}</div><div class="ay-liste">${l.map(k => this.satir(k)).join("")}</div></div>`; },
ciz() {
if (this.bolum) return this.bolumCiz(this.bolum);
return sayfaBasligi("Ayarlar", "Dokunduğunuz ayar ayrı sayfada açılır", false)
+ this.grup("GENEL", ["konum", "vakit"])
+ this.grup("BİLDİRİMLER", ["bildirim", "ozel"])
+ this.grup("İBADET", ["kuran", "hatim", "zikir", "ramazan"])
+ this.grup("DİĞER", ["veri", "hakkinda"]);
},
bolumCiz(k) {
const [ik, , ad] = AYAR_BOLUM[k], y = DURUM.yer;
let x = `<div class="ust kucuk"><div class="r"><button class="geri" data-ayarbolum="" aria-label="Ayarlara dön">${ikon("geri", "#fff")}</button>
<div style="flex:1;min-width:0"><h1>${ik} ${esc(ad)}</h1><div class="altyazi">Ayarlar</div></div></div>${CAMI_SILUET}</div>`;
if (k === "konum") x += kart("Seçili konum", `${y ? `<div class="kutu" style="margin-bottom:10px"><b>${esc(y.ad)}</b>${y.gps ? `GPS • ${y.lat.toFixed(3)}, ${y.lng.toFixed(3)}${y.dogruluk ? ` • ±${y.dogruluk} m` : ""}` : "İl merkezi (yaklaşık)"}</div>` : ""}
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="dug" id="ayGps">📍 Konumumu kullan</button><button class="dug ikinci" id="ayIl">İl seç</button></div>
<div class="kucukyazi" style="margin-top:8px">Konumunuz yalnızca bu cihazda vakitleri ve kıbleyi hesaplamak için kullanılır, hiçbir yere gönderilmez. Konum alınamazsa nasıl izin verileceği adım adım gösterilir.</div>`);
else if (k === "vakit") x += kart("Vakit verisi", `<p class="duz">${y ? esc(DURUM.kaynak || "Yükleniyor…") : "Önce konum seçin."}</p>
<div class="kucukyazi">Diyanet'in vakitlerine ulaşılabilirse onlar gösterilir; ulaşılamazsa vakitler Diyanet'in yöntemiyle bu cihazda hesaplanır (resmi vakitlerden en fazla 1-2 dk fark).</div>`);
else if (k === "bildirim" || k === "ozel") x += BILDIRIM.kart();
else if (k === "kuran") x += kart("Kur'an okuma", `<p class="duz">Hafız: <b>${esc(hafizBilgi(KAYAR.hafiz)[1])}</b><br>Meal: <b>${esc((KURAN_MEAL.find(m => m[0] === KAYAR.meal) || [, ""])[1])}</b><br>Okuma: <b>${esc((KURAN_OKUMA.find(o => o[0] === KAYAR.okuma) || [, ""])[1])}</b> • Hız: <b>${String(KAYAR.hiz).replace(".", ",")}×</b></p>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="dug" id="ayKuran">⚙ Okuma ayarlarını aç</button><button class="dug ikinci" data-git="kuran">Kur'an'a git ›</button></div>
<div class="kucukyazi" style="margin-top:8px">Aynı ayarlar okuma ekranındaki ⚙ düğmesinde de var.</div>`);
else if (k === "hatim") { const v = HATIM.veri();
x += kart("Günlük hedef", `<div class="cipsec">${HATIM_HEDEFLER.map(([n, a]) => `<button class="secim${v.hedef === n ? " on" : ""}" data-ayhedef="${n}">${a}</button>`).join("")}</div>
<div class="kucukyazi" style="margin-top:8px">${v.okunan.length}/604 sayfa okundu${v.tamam ? ` • ${v.tamam} hatim tamamlandı` : ""}.</div>
<button class="dug ikinci" data-git="hatim" style="margin-top:10px">Hatim sayfasına git ›</button>`); }
else if (k === "zikir") { const z = SAYFA.zikir; if (!z.v) z.yukle(); const v = z.v;
x += kart("Ses", `<div class="cipsec">${ZIKIR_SESLER.map(([s, a]) => `<button class="secim${v.ses === s ? " on" : ""}" data-ayzses="${s}">${a}</button>`).join("")}</div>
<div class="kb" style="margin:14px 0 6px">Titreşim</div><div class="cipsec"><button class="secim${v.titresim ? " on" : ""}" id="ayTitresim">📳 Titreşim ${v.titresim ? "açık" : "kapalı"}</button></div>
<button class="dug ikinci" data-git="zikir" style="margin-top:12px">Zikirmatiğe git ›</button>`); }
else if (k === "ramazan") { const b = BILDIRIM.durum() === "acik", a = BILDIRIM.ayar();
x += kart("Ramazan", `<div class="cipsec">${b ? `<button class="secim${a.sahur ? " on" : ""}" id="aySahur">🌙 Sahur bildirimi (imsaktan 45 dk önce)</button>` : `<span class="kucukyazi">Sahur bildirimi için önce Ezan bildirimini açın.</span>`}</div>
<button class="dug ikinci" data-git="ramazan" style="margin-top:12px">Ramazan sayfasına git ›</button>`); }
else if (k === "veri") x += kart("Kayıtlı veriler", `<p class="duz">Konum, zikir sayıları, hatim, çetele, bildirim ve okuma tercihleri bu cihazda saklanır.</p>
<button class="dug ikinci" id="ayarSil">Hepsini sil</button>
<div class="onay gizli" id="silOnay"><b>Bütün kayıtlar silinsin mi?</b><div class="kucukyazi">Konum, zikir sayıları, hatim, çetele ve vakit önbelleği silinir, bildirimler kapanır. Geri alınamaz.</div>
<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button class="dug ikinci" id="silHayir">Vazgeç</button><button class="dug kirmizi" id="silEvet">Sil</button></div></div>`);
else if (k === "hakkinda") x += kart("Hakkında", `<p class="duz">Namaz Vakitleri • web sürümü 1.3</p>
<div class="kucukyazi">Vakitler Diyanet İşleri Başkanlığı yöntemine göredir. Kur'an metni ve sesleri alquran.cloud ve quran.com'dan, tarihi cami bilgileri Vikipedi'den, haritalar OpenStreetMap'ten gelir. Ana ekrana eklemek için tarayıcı menüsünden “Ana ekrana ekle”yi seçebilirsiniz.</div>`);
return x;
},
sonra() {
const i = $("icerik");
i.onclick = e => {
const b = e.target.closest("[data-ayarbolum]"); if (!b) return;
this.bolum = b.dataset.ayarbolum || null; YONLENDIR.yenile(); window.scrollTo(0, 0);
};
const k = this.bolum; if (!k) return;
if (k === "konum") {
$("ayIl").onclick = () => konumPenceresi(true);
$("ayGps").onclick = () => {
const d = $("ayGps"); d.disabled = true; d.textContent = "Konum alınıyor…";
const kullan = p => { const lat = p.coords.latitude, lng = p.coords.longitude, [il, km] = enYakinIl(lat, lng);
yerAyarla({ lat, lng, il: il[0], ad: km < 40 ? baslik(il[0]) : "Konumunuz", gps: true, dogruluk: Math.round(p.coords.accuracy) }); bildir("Konum güncellendi"); };
konumAl().then(kullan, e => { d.disabled = false; d.textContent = "📍 Konumumu kullan"; konumIzinPenceresi(e.code, kullan); });
};
}
if (k === "bildirim" || k === "ozel") BILDIRIM.bagla();
if (k === "kuran") $("ayKuran").onclick = () => SAYFA.okuyucu.ayarPencere();
if (k === "hatim") document.querySelectorAll("[data-ayhedef]").forEach(b => b.onclick = () => { const v = HATIM.veri(); v.hedef = Number(b.dataset.ayhedef); HATIM.kaydet(v); YONLENDIR.yenile(); });
if (k === "zikir") {
const z = SAYFA.zikir;
document.querySelectorAll("[data-ayzses]").forEach(b => b.onclick = () => { z.v.ses = b.dataset.ayzses; z.kaydet(); if (z.v.ses === "tik") ZSES.tik(false); YONLENDIR.yenile(); });
$("ayTitresim").onclick = () => { z.v.titresim = !z.v.titresim; z.kaydet(); z.titret(40); YONLENDIR.yenile(); };
}
if (k === "ramazan" && $("aySahur")) $("aySahur").onclick = async () => {
const s = $("aySahur"); s.disabled = true;
try { const a = BILDIRIM.ayar(); a.sahur = !a.sahur; sakla("bildirim", a); await BILDIRIM.guncelle(false); } catch (e) { bildir(e.message || "Bir sorun oluştu"); }
YONLENDIR.yenile();
};
if (k === "veri") {
$("ayarSil").onclick = () => $("silOnay").classList.remove("gizli");
$("silHayir").onclick = () => $("silOnay").classList.add("gizli");
$("silEvet").onclick = async () => {
if (BILDIRIM.durum() === "acik") await BILDIRIM.kapat();
try { Object.keys(localStorage).filter(k => k.startsWith("nv_")).forEach(k => localStorage.removeItem(k)); } catch (e) { }
DURUM.yer = null; DURUM.resmi = null; DURUM.kaynak = ""; SAYFA.zikir.v = null; this.bolum = null;
bildir("Kayıtlar silindi"); YONLENDIR.git("vakitler");
};
}
},
cik() { this.bolum = null; $("icerik").onclick = null; kuranPencereKapat(); },
};
