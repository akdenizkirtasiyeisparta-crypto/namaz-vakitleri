IKON.hatim = '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/><path d="M7 10l1.5 1.5L11 9"/>';
const HATIM_KOD = /^[A-HJ-NP-Z2-9]{6}$/;
const HATIM_HEDEFLER = [[5, "5 sayfa"], [10, "10 sayfa"], [20, "1 cüz (20 sf)"], [40, "2 cüz"]];
const HATIM = {
veri() {
const v = oku("hatim") || {};
return {
hedef: HATIM_HEDEFLER.some(h => h[0] === v.hedef) ? v.hedef : 20,
okunan: Array.isArray(v.okunan) ? v.okunan.filter(n => Number.isInteger(n) && n >= 1 && n <= 604) : [],
gun: v.gun && typeof v.gun === "object" ? v.gun : {},
bas: typeof v.bas === "string" ? v.bas : anahtar(new Date()),
tamam: Number.isInteger(v.tamam) ? v.tamam : 0,
};
},
kaydet(v) {
const sinir = anahtar(gunEkle(new Date(), -60));
for (const k of Object.keys(v.gun)) if (k < sinir) delete v.gun[k];
sakla("hatim", v);
},
okundu(n) { return this.veri().okunan.includes(n); },
bugun() { return this.veri().gun[anahtar(new Date())] || 0; },
sayfaOkundu(n, kaynak) {
const v = this.veri();
if (v.okunan.includes(n)) return false;
v.okunan.push(n);
const g = anahtar(new Date()); v.gun[g] = (v.gun[g] || 0) + 1;
if (v.okunan.length >= 604) {
v.tamam++; v.okunan = []; v.bas = g; this.kaydet(v);
bildir("🎉 Hatim tamamlandı. Allah kabul etsin.");
return true;
}
this.kaydet(v);
if (v.gun[g] === v.hedef) bildir("✓ Bugünkü hedefinizi tamamladınız. Allah kabul etsin.");
else if (kaynak === "oto") bildir(`Sayfa ${n} hatim takibine işlendi.`);
return true;
},
degistir(n) {
const v = this.veri(), i = v.okunan.indexOf(n);
if (i < 0) { this.sayfaOkundu(n, "el"); return true; }
v.okunan.splice(i, 1);
const g = anahtar(new Date()); if (v.gun[g] > 0) v.gun[g]--;
this.kaydet(v); return false;
},
sonrakiSayfa() {
const o = new Set(this.veri().okunan);
for (let n = 1; n <= 604; n++) if (!o.has(n)) return n;
return 1;
},
cuzDurum(v) {
const o = new Set(v.okunan);
return KURAN_CUZ.map((_, i) => {
const bas = cuzSayfasi(i + 1), son = i < 29 ? cuzSayfasi(i + 2) - 1 : 604;
let say = 0; for (let n = bas; n <= son; n++) if (o.has(n)) say++;
return [say, son - bas + 1];
});
},
uid() {
let u = oku("uid");
if (typeof u !== "string" || !/^[a-z0-9]{12,24}$/.test(u)) {
const b = new Uint8Array(16); crypto.getRandomValues(b);
u = [...b].map(x => "abcdefghijklmnopqrstuvwxyz0123456789"[x % 36]).join(""); sakla("uid", u);
}
return u;
},
ortaklar() { const l = oku("ortak_hatim"); return Array.isArray(l) ? l.filter(x => x && HATIM_KOD.test(x.kod)).slice(0, 10) : []; },
ortakEkle(kod, ad) {
const l = this.ortaklar().filter(x => x.kod !== kod);
l.unshift({ kod, ad: String(ad || "").slice(0, 40) }); sakla("ortak_hatim", l.slice(0, 10));
},
ortakCikar(kod) { sakla("ortak_hatim", this.ortaklar().filter(x => x.kod !== kod)); },
async istek(yontem, govde, kod) {
const u = yontem === "GET" ? `/api/hatim?kod=${encodeURIComponent(kod)}&uid=${this.uid()}` : "/api/hatim";
const r = await fetch(u, yontem === "GET" ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...govde, uid: this.uid() }) });
let j = {}; try { j = await r.json(); } catch (e) { }
if (!r.ok) throw new Error(j.hata || "Sunucuya ulaşılamadı");
return j;
},
};
SAYFA.hatim = {
sekme: "vakitler",
konumGerekli: false,
bilgi: {},
ciz() {
const v = HATIM.veri(), oku_ = v.okunan.length, yuzde = Math.round(oku_ / 6.04), bugun = v.gun[anahtar(new Date())] || 0;
const kalanGun = Math.ceil((604 - oku_) / v.hedef), bitis = gunEkle(new Date(), Math.max(0, kalanGun - (bugun >= v.hedef ? 0 : 1)));
const cuz = HATIM.cuzDurum(v), sonraki = HATIM.sonrakiSayfa();
let x = `<div class="ust kucuk"><div class="r"><button class="geri" data-git="kuran" aria-label="Kur'an sayfasına dön">${ikon("geri", "#fff")}</button>
<div style="flex:1;min-width:0"><h1>Hatim takibi</h1><div class="altyazi">${v.tamam ? `${v.tamam} hatim tamamlandı • ` : ""}Kendi hatminiz ve ortak hatim</div></div></div>${CAMI_SILUET}</div>`;
x += `<section class="kart"><div class="r"><div class="kb" style="margin:0">Hatmim</div><b class="tab">%${yuzde}</b></div>
<div class="hcubuk" role="progressbar" aria-valuemin="0" aria-valuemax="604" aria-valuenow="${oku_}"><i style="width:${(oku_ / 6.04).toFixed(1)}%"></i></div>
<div class="kucukyazi">${oku_} / 604 sayfa okundu • ${v.bas.split("-").reverse().join(".")} tarihinde başladı</div>
<div class="r" style="margin-top:12px"><div class="kb" style="margin:0">Bugün</div><b class="tab">${bugun} / ${v.hedef} sayfa</b></div>
<div class="hcubuk gun"><i style="width:${Math.min(100, bugun / v.hedef * 100).toFixed(1)}%"></i></div>
<div class="kucukyazi">${oku_ >= 604 ? "" : `Bu hızla hatminiz ${bitis.getDate()} ${AYLAR[bitis.getMonth()]} ${bitis.getFullYear()} civarı biter (${kalanGun} gün).`}</div>
<button class="dug genis" id="hOku" style="margin-top:12px">▶ Sıradaki sayfadan oku • Sayfa ${sonraki}</button></section>`;
x += kart("Günlük hedef", `<div class="cipsec">${HATIM_HEDEFLER.map(([n, a]) => `<button class="secim${v.hedef === n ? " on" : ""}" data-hedef="${n}">${a}</button>`).join("")}</div>
<div class="kucukyazi" style="margin-top:8px">Sayfa; dinleyerek sonuna gelince, okuma ekranında en az 30 saniye kalıp sonrakine geçince ya da sayfa numarasının altındaki “okudum ✓” düğmesiyle işlenir.</div>`);
x += kart("Cüzler", `<div class="hcuz">${cuz.map(([say, top], i) =>
`<button data-hcuz="${i + 1}" class="${say >= top ? "tam" : say ? "yarim" : ""}" aria-label="${i + 1}. cüz, ${say}/${top} sayfa"><b>${i + 1}</b><i style="height:${(say / top * 100).toFixed(0)}%"></i></button>`).join("")}</div>`);
x += `<section class="kart"><div class="kb">Ortak hatim</div>
<div class="kucukyazi">Arkadaşlarınızla 30 cüzü paylaşın: herkes bir cüz alır, okuyunca “okudum” der. Kodu ya da bağlantıyı paylaşmanız yeterli.</div>
<label class="kucukyazi" for="hAd" style="display:block;margin-top:10px">Adınız (listede görünür)</label>
<input class="giris" id="hAd" maxlength="24" autocomplete="nickname" placeholder="Ör. Ahmet" value="${esc(oku("ortak_ad") || "")}">
<div class="r" style="gap:8px;margin-top:8px"><input class="giris" id="hYeniAd" maxlength="40" placeholder="Hatim adı (ör. Annem için)" style="margin:0">
<button class="dug" id="hOlustur" style="flex:none">Başlat</button></div>
<div class="r" style="gap:8px;margin-top:8px"><input class="giris" id="hKod" maxlength="6" autocapitalize="characters" placeholder="Katılma kodu (6 harf)" style="margin:0;text-transform:uppercase">
<button class="dug ikinci" id="hKatil" style="flex:none">Katıl</button></div></section>`;
x += HATIM.ortaklar().map(o => `<section class="kart ortak" id="o_${o.kod}" data-okod="${o.kod}"><div class="kucukyazi">Yükleniyor…</div></section>`).join("");
return x;
},
ortakCiz(kod) {
const k = $("o_" + kod); if (!k) return;
const b = this.bilgi[kod];
if (!b) { k.innerHTML = `<div class="r"><b>${kod}</b><button class="secim" data-ocikar="${kod}">Listeden çıkar</button></div><div class="kucukyazi">Hatim bulunamadı ya da süresi dolmuş.</div>`; return; }
if (b.hata) { k.innerHTML = `<div class="r"><b>${kod}</b><button class="secim" data-oyenile="${kod}">Yenile</button></div><div class="kucukyazi">${esc(b.hata)}</div>`; return; }
const c = b.cuzler || {}, biten = Object.values(c).filter(x => x.durum === "bitti").length, alinan = Object.keys(c).length;
k.innerHTML = `<div class="r"><div style="min-width:0"><b>${esc(b.ad)}</b><div class="kucukyazi">Kod: <b class="tab">${kod}</b> • başlatan ${esc(b.kuran)}</div></div>
<button class="secim" data-opaylas="${kod}">Paylaş</button></div>
<div class="hcubuk"><i style="width:${(biten / 30 * 100).toFixed(1)}%"></i></div>
<div class="kucukyazi">${biten}/30 cüz okundu • ${alinan - biten} cüz okunuyor • ${30 - alinan} cüz boşta</div>
<div class="ocuz">${Array.from({ length: 30 }, (_, i) => {
const v = c[i + 1], s = !v ? "bos" : v.durum === "bitti" ? "bitti" : v.ben ? "benim" : "dolu";
return `<button class="${s}" data-ocuz="${i + 1}" data-kod="${kod}"><b>${i + 1}</b><small>${v ? esc(v.kisi) : "boş"}</small></button>`;
}).join("")}</div>
<div class="r" style="margin-top:8px"><span class="kucukyazi">Boş cüze dokunup alın; sarı olanlar sizin.</span><button class="secim" data-oyenile="${kod}">↻ Yenile</button></div>`;
},
async ortakYukle(kod) {
try { this.bilgi[kod] = await HATIM.istek("GET", null, kod); }
catch (e) { this.bilgi[kod] = /bulunamadı/i.test(e.message) ? null : { hata: e.message }; }
this.ortakCiz(kod);
},
ad() {
const a = ($("hAd").value || "").trim().slice(0, 24);
if (!a) { bildir("Önce adınızı yazın."); $("hAd").focus(); return ""; }
sakla("ortak_ad", a); return a;
},
async cuzIslem(kod, n) {
const b = this.bilgi[kod]; if (!b || !b.cuzler) return;
const v = b.cuzler[n], kisi = this.ad(); if (!kisi) return;
let islem = null;
if (!v) islem = "al";
else if (v.ben && v.durum !== "bitti") {
kuranPencere(`<div class="r"><h2>${n}. cüz • ${esc(b.ad)}</h2><button class="kapat" data-kapat aria-label="Kapat">✕</button></div>
<p class="duz">Bu cüz sizde. Okumaya başlayabilir, bitince “okudum” diyebilirsiniz.</p>
<div class="ap-dug"><button class="dug" id="ocOku">▶ Cüzü aç</button><button class="dug" id="ocBitir">✓ Okudum</button><button class="dug ikinci" id="ocBirak">Cüzü bırak</button></div>`);
$("ocOku").onclick = () => { kuranPencereKapat(); const [s, a] = KURAN_CUZ[n - 1]; SAYFA.okuyucu.ac(cuzSayfasi(n), { s, a }); };
$("ocBitir").onclick = () => { kuranPencereKapat(); this.gonder(kod, n, "bitir", kisi); };
$("ocBirak").onclick = () => { kuranPencereKapat(); this.gonder(kod, n, "birak", kisi); };
return;
} else { bildir(v.durum === "bitti" ? `${n}. cüz okundu (${v.kisi}).` : `${n}. cüzü ${v.kisi} okuyor.`); return; }
this.gonder(kod, n, islem, kisi);
},
async gonder(kod, n, islem, kisi) {
try {
this.bilgi[kod] = await HATIM.istek("POST", { islem, kod, cuz: n, kisi });
this.ortakCiz(kod);
bildir(islem === "al" ? `${n}. cüz sizde. Hayırlı okumalar.` : islem === "bitir" ? "Allah kabul etsin." : "Cüz bırakıldı.");
} catch (e) { bildir(e.message); this.ortakYukle(kod); }
},
async paylas(kod) {
const b = this.bilgi[kod] || {}, u = `${location.origin}/?hatim=${kod}`;
const t = `“${b.ad || "Ortak hatim"}” hatmine katılın, bir cüz alın. Katılma kodu: ${kod}\n${u}`;
try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); bildir("Davet metni kopyalandı."); } } catch (e) { }
},
sonra() {
kuranFontYukle();
HATIM.ortaklar().forEach(o => this.ortakYukle(o.kod));
$("hOku").onclick = () => { const n = HATIM.sonrakiSayfa(); SAYFA.okuyucu.ac(n, null); };
$("hOlustur").onclick = async () => {
const kisi = this.ad(); if (!kisi) return;
const ad = ($("hYeniAd").value || "").trim().slice(0, 40) || `${kisi} hatmi`;
$("hOlustur").disabled = true;
try { const j = await HATIM.istek("POST", { islem: "olustur", ad, kisi }); HATIM.ortakEkle(j.kod, ad); YONLENDIR.yenile(); bildir("Hatim başladı. Kodu arkadaşlarınızla paylaşın."); }
catch (e) { bildir(e.message); $("hOlustur").disabled = false; }
};
$("hKatil").onclick = () => {
const kod = ($("hKod").value || "").trim().toUpperCase();
if (!HATIM_KOD.test(kod)) { bildir("Kod 6 karakter olmalı."); return; }
HATIM.ortakEkle(kod, ""); YONLENDIR.yenile();
};
$("icerik").onclick = e => {
const b = e.target.closest("[data-hedef],[data-hcuz],[data-ocuz],[data-oyenile],[data-opaylas],[data-ocikar]"); if (!b) return;
if (b.dataset.hedef) { const v = HATIM.veri(); v.hedef = Number(b.dataset.hedef); HATIM.kaydet(v); YONLENDIR.yenile(); }
else if (b.dataset.hcuz) {
const c = Number(b.dataset.hcuz), bas = cuzSayfasi(c), son = c < 30 ? cuzSayfasi(c + 1) - 1 : 604, o = new Set(HATIM.veri().okunan);
let n = bas; while (n < son && o.has(n)) n++;
SAYFA.okuyucu.ac(n, null);
}
else if (b.dataset.ocuz) this.cuzIslem(b.dataset.kod, Number(b.dataset.ocuz));
else if (b.dataset.oyenile) this.ortakYukle(b.dataset.oyenile);
else if (b.dataset.opaylas) this.paylas(b.dataset.opaylas);
else if (b.dataset.ocikar) { HATIM.ortakCikar(b.dataset.ocikar); YONLENDIR.yenile(); }
};
},
cik() { $("icerik").onclick = null; kuranPencereKapat(); },
};
function hatimKarti() {
const v = HATIM.veri(), b = v.gun[anahtar(new Date())] || 0;
return `<section class="kart ozel" data-git="hatim" role="button" tabindex="0"><div style="min-width:0;flex:1"><div class="kb" style="margin:0">Hatim takibi</div>
<div class="hcubuk"><i style="width:${(v.okunan.length / 6.04).toFixed(1)}%"></i></div>
<div class="kucukyazi">${v.okunan.length}/604 sayfa • Bugün ${b}/${v.hedef} sayfa${HATIM.ortaklar().length ? ` • ${HATIM.ortaklar().length} ortak hatim` : ""}</div></div>
<span class="gunkutu"><b>%${Math.round(v.okunan.length / 6.04)}</b>hatim</span></section>`;
}
