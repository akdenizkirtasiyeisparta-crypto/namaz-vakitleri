const GUNUN_AYETLERI = ["2:152", "2:153", "2:186", "2:286", "3:139", "3:159", "3:173", "3:200", "8:46", "9:51", "11:88", "12:87",
"13:28", "14:7", "16:97", "17:23", "20:114", "21:87", "29:69", "31:17", "33:41", "39:53", "40:60", "49:10", "49:13",
"57:4", "59:18", "64:16", "65:3", "67:2", "93:5", "94:5", "94:6", "2:45", "2:155", "3:8", "6:162", "7:23", "18:10", "25:74"];
const GUNUN_AYETI = {
ref(d) {
const g = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
return GUNUN_AYETLERI[((g * 7) % GUNUN_AYETLERI.length + GUNUN_AYETLERI.length) % GUNUN_AYETLERI.length];
},
kayitli(d) { const k = oku("gunun_ayeti"); return k && k.v === 2 && k.t === anahtar(d) && k.ar && k.no ? k : null; },
icerik(k) {
return `<p class="ga-ar" lang="ar" dir="rtl">${esc(k.ar)} ${arapRakam(k.a)}</p><p class="ga-meal">${esc(k.m)}</p>
<div class="r"><span class="kucukyazi">${esc(sureAdi(k.s))} Suresi, ${k.a}. ayet</span><span class="r" style="gap:10px"><button class="bag" data-gapaylas>Paylaş</button><button class="bag ga-oku" data-gaoku>▶ Oku</button></span></div>`;
},
kart(d) {
const k = this.kayitli(d);
return `<section class="kart gunun-ayeti"><div class="kb">📖 Günün ayeti</div><div id="gaIcerik">${k ? this.icerik(k) : '<div class="kucukyazi">Yükleniyor…</div>'}</div></section>`;
},
async doldur(d) {
const e = $("gaIcerik"); if (!e) return;
if (typeof kuranFontYukle === "function") kuranFontYukle();
let k = this.kayitli(d);
if (!k) {
try {
const r = await fetch(`https://api.alquran.cloud/v1/ayah/${this.ref(d)}/editions/quran-uthmani,tr.vakfi`);
const j = await r.json();
if (!j || j.code !== 200 || !Array.isArray(j.data) || j.data.length < 2) throw 0;
const [ar, m] = j.data, s = ar.surah.number, a = ar.numberInSurah;
k = { v: 2, t: anahtar(d), s, a, no: Number(ar.number) | 0, ar: besmeleAyir({ s, a, metin: ar.text }), m: m.text };
sakla("gunun_ayeti", k);
} catch (x) { if (e.isConnected) e.closest(".gunun-ayeti").remove(); return; }
}
if (e.isConnected) e.innerHTML = this.icerik(k);
},
dinle(k) {
if (KCALAR.simdiki && KCALAR.simdiki.ga) { KCALAR.durdur(); return; }
const h = hafizBilgi(KAYAR.hafiz), [med, , mbr] = KURAN_SESLI_MEAL, ay = { s: k.s, a: k.a, no: k.no, ga: true };
KCALAR.listeCal([{ ...ay, tur: "ar", url: sesAdresi(h[0], h[2], k.no), seg: null }, { ...ay, tur: "tr", url: sesAdresi(med, mbr, k.no) }], sayfaBul(k.s, k.a));
},
async gorsel(k) {
if (typeof kuranFontYukle === "function") kuranFontYukle();
try { await Promise.race([document.fonts.load('60px "Amiri Quran"', "بسم"), new Promise(r => setTimeout(r, 3000))]); } catch (e) { }
const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
const g = c.getContext("2d");
const z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, "#1B2D58"); z.addColorStop(1, "#0C1733");
g.fillStyle = z; g.fillRect(0, 0, W, H);
const isik = g.createRadialGradient(W / 2, 260, 20, W / 2, 260, 700); isik.addColorStop(0, "rgba(232,196,106,.16)"); isik.addColorStop(1, "rgba(232,196,106,0)");
g.fillStyle = isik; g.fillRect(0, 0, W, H);
g.fillStyle = "rgba(6,12,28,.55)";
g.beginPath(); g.moveTo(0, H); g.lineTo(0, H - 70); g.lineTo(300, H - 70); g.lineTo(300, H - 110);
g.ellipse(W / 2, H - 110, 240, 150, 0, Math.PI, 0); g.lineTo(780, H - 70); g.lineTo(W, H - 70); g.lineTo(W, H); g.fill();
for (const x of [230, 850]) { g.fillRect(x - 14, H - 330, 28, 260); g.beginPath(); g.moveTo(x - 18, H - 330); g.lineTo(x, H - 390); g.lineTo(x + 18, H - 330); g.fill(); }
const yuv = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
g.strokeStyle = "#C9A24A"; g.lineWidth = 4; yuv(44, 44, W - 88, H - 88, 36); g.stroke();
g.strokeStyle = "rgba(201,162,74,.45)"; g.lineWidth = 1.5; yuv(60, 60, W - 120, H - 120, 28); g.stroke();
const yildiz = (x, y, r, renk) => {
g.fillStyle = renk;
for (const a of [0, Math.PI / 4]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore(); }
};
yildiz(W / 2, 128, 22, "#E8C46A"); yildiz(W / 2, 128, 9, "#152447");
g.textAlign = "center"; g.textBaseline = "alphabetic";
g.fillStyle = "#E8C46A"; g.font = "700 34px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif";
if ("letterSpacing" in g) g.letterSpacing = "6px";
g.fillText("GÜNÜN AYETİ", W / 2, 200);
if ("letterSpacing" in g) g.letterSpacing = "0px";
g.fillStyle = "rgba(255,255,255,.6)"; g.font = "26px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif";
g.fillText(uzunTarih(new Date()), W / 2, 244);
const sar = (metin, font, en) => {
g.font = font; const l = []; let s = "";
for (const k of metin.split(/\s+/)) { const d = s ? s + " " + k : k; if (s && g.measureText(d).width > en) { l.push(s); s = k; } else s = d; }
if (s) l.push(s); return l;
};
const arMetin = `${k.ar} ${arapRakam(k.a)}`, trMetin = `“${k.m}”`, EN = W - 220;
const AR_FONT = b => `${b}px "Amiri Quran","Amiri","Noto Naskh Arabic",serif`, TR_FONT = b => `italic ${b}px Georgia,"Times New Roman",serif`;
let ab = 64, tb = 42, al, tl, yuk;
for (; ;) {
al = sar(arMetin, AR_FONT(ab), EN); tl = sar(trMetin, TR_FONT(tb), EN);
yuk = al.length * ab * 1.85 + 90 + tl.length * tb * 1.42;
if (yuk <= 760 || (ab <= 26 && tb <= 20)) break;
ab = Math.max(26, ab - 3); tb = Math.max(20, tb - 2);
}
let y = 290 + Math.max(0, (760 - yuk) / 2);
g.fillStyle = "#FFFFFF"; g.font = AR_FONT(ab); g.direction = "rtl";
for (const s of al) { y += ab * 1.85; g.fillText(s, W / 2, y - ab * .45); }
g.direction = "ltr";
y += 45;
g.strokeStyle = "rgba(232,196,106,.7)"; g.lineWidth = 2;
g.beginPath(); g.moveTo(W / 2 - 200, y); g.lineTo(W / 2 - 30, y); g.moveTo(W / 2 + 30, y); g.lineTo(W / 2 + 200, y); g.stroke();
yildiz(W / 2, y, 10, "#E8C46A");
y += 45;
g.fillStyle = "#F3EAD3"; g.font = TR_FONT(tb);
for (const s of tl) { y += tb * 1.42; g.fillText(s, W / 2, y - tb * .3); }
g.fillStyle = "#E8C46A"; g.font = "600 32px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif";
g.fillText(`${sureAdi(k.s)} Suresi, ${k.a}. ayet`, W / 2, Math.min(y + 80, 1120));
g.fillStyle = "rgba(255,255,255,.75)"; g.font = "600 28px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif";
g.fillText("Namaz Vakitleri", W / 2, H - 120);
g.fillStyle = "rgba(255,255,255,.5)"; g.font = "24px system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif";
g.fillText(location.host || "namaz-vakitleri-rho.vercel.app", W / 2, H - 84);
return await new Promise(r => c.toBlob(r, "image/png"));
},
metin(k) { return `“${k.m}” (${sureAdi(k.s)} Suresi, ${k.a}. ayet)`; },
async paylasPenceresi(k) {
kuranPencere(`<div class="r"><h2>Günün ayetini paylaş</h2><button class="kapat" data-kapat aria-label="Kapat">✕</button></div>
<div class="ga-onizle" id="gaOnizle"><div class="kucukyazi">Görsel hazırlanıyor…</div></div>
<button class="dug genis" id="gaGorselPay" disabled>🖼️ Görsel olarak paylaş</button>
<div class="r" style="gap:8px;margin-top:8px"><button class="secim" id="gaYaziPay" style="flex:1">Yazı olarak paylaş</button><button class="secim" id="gaKaydet" style="flex:1" disabled>Görseli kaydet</button></div>`);
$("gaYaziPay").onclick = async () => { kuranPencereKapat(); bildir(await paylas(this.metin(k))); };
let blob;
try { blob = await this.gorsel(k); } catch (e) { blob = null; }
const on = $("gaOnizle"); if (!on) return;
if (!blob) { on.innerHTML = '<div class="kucukyazi">Görsel hazırlanamadı. Yazı olarak paylaşabilirsiniz.</div>'; return; }
const url = URL.createObjectURL(blob), ad = `gunun-ayeti-${anahtar(new Date())}.png`;
on.innerHTML = `<img src="${url}" alt="Günün ayeti görseli">`;
const dosya = new File([blob], ad, { type: "image/png" });
const kaydet = () => { const a = document.createElement("a"); a.href = url; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); bildir("Görsel indirildi"); };
$("gaGorselPay").disabled = false; $("gaKaydet").disabled = false;
$("gaKaydet").onclick = kaydet;
$("gaGorselPay").onclick = async () => {
try {
if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: this.metin(k) }); kuranPencereKapat(); return; }
} catch (e) { if (e && e.name === "AbortError") return; }
kaydet(); bildir("Bu tarayıcı görsel paylaşamıyor; görsel indirildi, oradan paylaşabilirsiniz.");
};
},
bagla() {
document.addEventListener("click", ev => {
const o = ev.target.closest("[data-gaoku]"), p = ev.target.closest("[data-gapaylas]");
const k = (o || p) && this.kayitli(new Date()); if (!k) return;
if (o) this.dinle(k);
if (p) this.paylasPenceresi(k);
});
},
};
GUNUN_AYETI.bagla();
