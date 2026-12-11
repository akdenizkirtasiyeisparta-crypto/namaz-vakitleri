const BILDIRIM = {
ayar() {
const a = oku("bildirim") || {};
const v = Array.isArray(a.vakitler) && a.vakitler.length === 6 ? a.vakitler.map(Boolean) : [true, false, true, true, true, true];
return { acik: a.acik === true, vakitler: v, once: [0, 5, 10, 15, 20, 30, 45, 60].includes(a.once) ? a.once : 0, kandil: a.kandil !== false, geri: a.geri !== false, cuma: a.cuma !== false, sahur: a.sahur !== false };
},
durum() {
if (!PWA.destekli) return "dosya";
if (PWA.ios && !PWA.anaEkranda()) return "ios";
if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "desteksiz";
if (Notification.permission === "denied") return "engelli";
return this.ayar().acik ? "acik" : "kapali";
},
anahtarCevir(b64) {
const p = (b64 + "=".repeat((4 - b64.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/");
const h = atob(p), d = new Uint8Array(h.length);
for (let i = 0; i < h.length; i++) d[i] = h.charCodeAt(i);
return d;
},
async sunucuyaYaz(abonelik, deneme) {
const a = this.ayar(), y = DURUM.yer;
const r = await fetch("/api/abone", {
method: "POST", headers: { "Content-Type": "application/json" },
body: JSON.stringify({ abonelik: abonelik.toJSON(), yer: { lat: y.lat, lng: y.lng, il: y.il }, tz: -new Date().getTimezoneOffset(), ayar: { vakitler: a.vakitler, once: a.once, kandil: a.kandil, geri: a.geri, cuma: a.cuma, sahur: a.sahur }, deneme: !!deneme }),
});
const j = await r.json().catch(() => ({}));
if (!r.ok) throw new Error(j.hata || "Sunucuya ulaşılamadı");
return j;
},
async abonelik(olustur) {
const reg = PWA.sw || await PWA.kaydet();
if (!reg) throw new Error("Bu tarayıcı arka plan bildirimini desteklemiyor");
await navigator.serviceWorker.ready;
let s = await reg.pushManager.getSubscription();
if (!s && olustur) {
const k = await fetch("/api/anahtar").then(r => r.json());
if (!k.publicKey) throw new Error(k.hata || "Bildirim sunucusu hazır değil");
try { s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.anahtarCevir(k.publicKey) }); }
catch (e) { throw new Error("Bildirim kaydı yapılamadı. Gizli sekmede çalışmaz; normal sekmede ya da ana ekrandaki simgeden açıp tekrar deneyin."); }
}
return s;
},
async ac() {
if (!DURUM.yer) { konumPenceresi(true); return; }
const izin = await Notification.requestPermission();
if (izin !== "granted") { bildir("Bildirim izni verilmedi"); YONLENDIR.yenile(); return; }
const s = await this.abonelik(true);
sakla("bildirim", { ...this.ayar(), acik: true });
const j = await this.sunucuyaYaz(s, true);
bildir(j.deneme === "ok" ? "Bildirimler açıldı, deneme bildirimi gönderildi" : "Bildirimler açıldı");
},
async kapat() {
try {
const s = await this.abonelik(false);
if (s) { await fetch("/api/abone", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: s.endpoint }) }); await s.unsubscribe(); }
} catch (e) { }
sakla("bildirim", { ...this.ayar(), acik: false });
bildir("Bildirimler kapatıldı");
},
async guncelle(deneme) {
if (this.durum() !== "acik") return null;
const s = await this.abonelik(true);
return this.sunucuyaYaz(s, deneme);
},
kart() {
const d = this.durum(), a = this.ayar();
const yazi = {
dosya: "Bildirimler yalnızca site adresinden açıldığında çalışır (dosyadan açılan sayfada çalışmaz).",
ios: "iPhone'da bildirim için önce siteyi ana ekrana ekleyin: Safari'de alttaki <b>Paylaş</b> düğmesi › <b>Ana Ekrana Ekle</b>. Sonra ana ekrandaki simgeden açıp buradan bildirimleri açın.",
desteksiz: "Bu tarayıcı arka plan bildirimini desteklemiyor. Android'de Chrome, iPhone'da ana ekrana eklenmiş Safari kullanın.",
engelli: "Bildirim izni bu site için kapatılmış. Tarayıcı ayarlarından (site ayarları › Bildirimler) izin verip sayfayı yenileyin.",
}[d];
if (yazi) return kart("Ezan bildirimi", `<p class="duz">${yazi}</p>`);
const acik = d === "acik";
return kart("Ezan bildirimi", `
<div class="r" style="align-items:center"><div><b>${acik ? "Bildirimler açık" : "Bildirimler kapalı"}</b>
<div class="kucukyazi">${acik ? `${esc(DURUM.yer ? DURUM.yer.ad : "")} vakitlerine göre gelir. Telefon kilitliyken de çalışır.` : "Vakit girince ve vakitten önce telefonunuza bildirim gelsin."}</div></div>
<button class="dug ${acik ? "ikinci" : ""}" id="bldAcKapa" style="flex:none">${acik ? "Kapat" : "Aç"}</button></div>
${acik ? `
<div class="kb" style="margin:14px 0 6px">Hangi vakitler</div>
<div class="cipsec">${AD.map((x, i) => `<button class="secim ${a.vakitler[i] ? "on" : ""}" data-bv="${i}" aria-pressed="${a.vakitler[i]}">${x}</button>`).join("")}</div>
<div class="kb" style="margin:14px 0 6px">Ezandan önce geri sayım</div>
<div class="cipsec"><button class="secim ${a.geri ? "on" : ""}" id="bldGeri" aria-pressed="${a.geri}">⏳ 10, 5 ve 1 dakika kala haber ver</button></div>
<div class="kucukyazi" style="margin-top:6px">Açıkken bildirim “10 dk kaldı → 5 dk kaldı → 1 dk kaldı” diye kendini günceller, vakit girince ezan bildirimine dönüşür.</div>
${a.geri ? "" : `<div class="kb" style="margin:14px 0 6px">Vakitten önce tek hatırlatma</div>
<div class="cipsec">${[0, 5, 10, 15, 30, 45].map(n => `<button class="secim ${a.once === n ? "on" : ""}" data-bo="${n}">${n ? n + " dk" : "Hatırlatma yok"}</button>`).join("")}</div>`}
<div class="kb" style="margin:14px 0 6px">Dini günler</div>
<div class="cipsec"><button class="secim ${a.kandil ? "on" : ""}" id="bldKandil" aria-pressed="${a.kandil}">Kandil ve bayram sabahı haber ver</button>
<button class="secim ${a.cuma ? "on" : ""}" id="bldCuma" aria-pressed="${a.cuma}">🕌 Cuma hatırlatması + Kehf</button>
<button class="secim ${a.sahur ? "on" : ""}" id="bldSahur" aria-pressed="${a.sahur}">🌙 Ramazan'da sahur (imsaktan 45 dk önce)</button></div>
<div class="kucukyazi" style="margin-top:6px">Cuma: Perşembe akşamı 20:00'de “yarın Cuma”, Cuma sabahı 09:30'da Kehf Suresi hatırlatması (dokununca sure açılır).</div>
<div style="margin-top:14px"><button class="dug ikinci" id="bldDeneme">Deneme bildirimi gönder</button></div>
<div class="kucukyazi" style="margin-top:8px">Bildirim sesi telefonun kendi bildirim sesidir; ezan sesi telefona kurulan uygulamada olacak. Vakit girdikten sonra en geç 1 dakika içinde gelir.</div>` : ""}`);
},
oneriKarti() {
if (!DURUM.yer || this.durum() !== "kapali" || oku("bld_oneri_kapat")) return "";
const l = logoDurumu();
return `<section class="kart ekle-kart"><div style="flex:none">${logoSvg(l.akt, l.oran, 52)}</div><div style="min-width:0;flex:1">
<b>Ezan vakitlerinde haber verelim mi?</b>
<div class="kucukyazi" style="color:#2b2b2b">Vakit girince ve isterseniz vakitten önce telefonunuza bildirim gelir. Telefon kilitliyken de çalışır.</div>
<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="dug" data-bld-ac>Bildirimleri aç</button><button class="dug ikinci" data-bld-sonra>Daha sonra</button></div></div></section>`;
},
oneriBagla() {
const a = document.querySelector("[data-bld-ac]");
if (a) a.onclick = async () => { a.disabled = true; zilHazirla(); try { await this.ac(); } catch (e) { bildir(e.message || "Bir sorun oluştu"); } YONLENDIR.yenile(); };
const s = document.querySelector("[data-bld-sonra]");
if (s) s.onclick = () => { sakla("bld_oneri_kapat", true); YONLENDIR.yenile(); };
},
bagla() {
const calis = async (is, dugme) => {
if (dugme) dugme.disabled = true;
try { await is(); } catch (e) { bildir(e.message || "Bir sorun oluştu"); }
YONLENDIR.yenile();
};
const ak = $("bldAcKapa");
if (ak) ak.onclick = () => calis(() => this.durum() === "acik" ? this.kapat() : this.ac(), ak);
const degis = f => calis(async () => { const a = this.ayar(); f(a); sakla("bildirim", a); await this.guncelle(false); });
document.querySelectorAll("[data-bv]").forEach(b => b.onclick = () => degis(a => { a.vakitler[+b.dataset.bv] = !a.vakitler[+b.dataset.bv]; }));
document.querySelectorAll("[data-bo]").forEach(b => b.onclick = () => degis(a => { a.once = +b.dataset.bo; }));
const kn = $("bldKandil"); if (kn) kn.onclick = () => degis(a => { a.kandil = !a.kandil; });
const cu = $("bldCuma"); if (cu) cu.onclick = () => degis(a => { a.cuma = !a.cuma; });
const sh = $("bldSahur"); if (sh) sh.onclick = () => degis(a => { a.sahur = !a.sahur; });
const gr = $("bldGeri"); if (gr) gr.onclick = () => degis(a => { a.geri = !a.geri; });
const dn = $("bldDeneme");
if (dn) dn.onclick = () => calis(async () => {
const j = await this.guncelle(true);
bildir(j && j.deneme === "ok" ? "Deneme bildirimi gönderildi" : j && j.deneme === "bekle" ? "Bir dakika sonra tekrar deneyin" : "Gönderilemedi");
}, dn);
},
};
let ZIL = null;
function zilHazirla() {
try {
if (!ZIL) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ZIL = new AC(); }
if (ZIL && ZIL.state === "suspended") ZIL.resume();
} catch (e) { ZIL = null; }
}
document.addEventListener("pointerdown", zilHazirla, { passive: true });
document.addEventListener("keydown", zilHazirla);
function zilCal() {
if (!ZIL || ZIL.state !== "running") return false;
const t0 = ZIL.currentTime + .05;
[[880, 0], [1175, .45], [1568, .9]].forEach(([f, gec]) => {
for (const [kat, guc] of [[1, .32], [2.01, .08]]) {
const o = ZIL.createOscillator(), g = ZIL.createGain();
o.type = "sine"; o.frequency.value = f * kat;
g.gain.setValueAtTime(0, t0 + gec);
g.gain.linearRampToValueAtTime(guc, t0 + gec + .02);
g.gain.exponentialRampToValueAtTime(.0001, t0 + gec + 1.6);
o.connect(g).connect(ZIL.destination);
o.start(t0 + gec); o.stop(t0 + gec + 1.7);
}
});
return true;
}
const VAKIT_IZLE = { son: null };
setInterval(() => {
if (!DURUM.yer) return;
const simdi = new Date(), vd = vakitDurumu(simdi);
const anahtarV = anahtar(simdi) + "|" + vd.akt;
if (VAKIT_IZLE.son === null) { VAKIT_IZLE.son = anahtarV; return; }
if (anahtarV === VAKIT_IZLE.son) return;
VAKIT_IZLE.son = anahtarV;
const giris = zaman(simdi, vd.bugun.s[vd.akt]);
if (simdi - giris > 90e3 || simdi < giris) return;
if (!BILDIRIM.ayar().vakitler[vd.akt] || document.visibilityState !== "visible") return;
zilCal();
try { if (navigator.vibrate) navigator.vibrate([300, 120, 300]); } catch (e) { }
bildir(`${AD[vd.akt]} vakti girdi • ${vd.bugun.s[vd.akt]}`);
}, 1000);
