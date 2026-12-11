SAYFA.okuyucu = {
sekme: "vakitler",
konumGerekli: false,
sayfa: (KAYAR.son && KAYAR.son.sayfa) || 1,
hedef: null,
veri: null,
istek: 0,
oto: false,
kaydir: false,
ac(sayfa, hedef) {
this.sayfa = Math.min(604, Math.max(1, Math.round(Number(sayfa) || 1)));
this.hedef = hedef; this.oto = !!(KCALAR.simdiki && KCALAR.sayfa === this.sayfa);
if (YONLENDIR.aktif === "okuyucu") YONLENDIR.yenile(); else YONLENDIR.git("okuyucu");
},
ciz() {
const [s, a] = KURAN_SAYFA[this.sayfa - 1];
const gorunumler = [["mushaf", "Kitap"], ["ayet", "Meal'li"]], kitap = KAYAR.gorunum === "mushaf";
return `<div class="ust kucuk"><div class="r">
<button class="geri" data-git="kuran" aria-label="Kur'an sayfasına dön">${ikon("geri", "#fff")}</button>
<div style="flex:1;min-width:0"><h1 id="okBaslik">${esc(sureAdi(s))}</h1><div class="altyazi" id="okAlt">Sayfa ${this.sayfa} • ${cuzBul(s, a)}. cüz</div></div>
<button class="geri" id="okAyar" aria-label="Okuma ayarları">${ikon("ayar", "#fff")}</button>
</div>${CAMI_SILUET}</div>
<section class="kart kuran-arac">
<div class="cipsec" role="group" aria-label="Görünüm">${gorunumler.map(([k, ad]) => `<button class="secim${KAYAR.gorunum === k ? " on" : ""}" data-gorunum="${k}">${ad}</button>`).join("")}</div>
${kitap ? '<span class="kucukyazi" style="align-self:center">Sayfayı kaydırarak çevirin</span>' : '<div class="r" style="gap:6px"><button class="secim" id="okKucult" aria-label="Yazıyı küçült">A−</button><button class="secim" id="okBuyut" aria-label="Yazıyı büyüt">A+</button></div>'}
<div class="ok-sekli" role="group" aria-label="Okuma şekli"><span>Dinle:</span>${[["ar", "Arapça"], ["artr", "Arapça + Meal"], ["tr", "Meal"]].map(([k, ad]) => `<button class="secim${KAYAR.okuma === k ? " on" : ""}" data-okuma="${k}">${ad}</button>`).join("")}</div>
<button class="dug genis" id="okDinle">▶ Bu sayfayı dinle</button>
</section>
<section class="mushaf${kitap ? " kitap-kap" : " meal-gorunum"}" id="mushaf" style="--kboy:${KAYAR.boy}px" aria-live="off">
<div class="kucukyazi" style="text-align:center;padding:2rem 0">Sayfa yükleniyor…</div>
</section>
<div class="sayfa-gec">
<button class="dug ikinci" id="okOnceki" ${this.sayfa <= 1 ? "disabled" : ""}>‹ Önceki</button>
<button class="hatim-isaret${HATIM.okundu(this.sayfa) ? " on" : ""}" id="okOkudum" aria-pressed="${HATIM.okundu(this.sayfa)}" title="Hatim takibine işle"><span class="tab">${this.sayfa} / 604</span><small id="okOkudumYazi">${HATIM.okundu(this.sayfa) ? "✓ okundu" : "okudum ✓"}</small></button>
<button class="dug ikinci" id="okSonraki" ${this.sayfa >= 604 ? "disabled" : ""}>Sonraki ›</button>
</div>`;
},
yerlestir(html, yon) {
const m = $("mushaf"); if (!m) return;
m.classList.remove("gec-yukle", "gec-ileri", "gec-geri");
m.innerHTML = html;
if (yon) { void m.offsetWidth; m.classList.add(yon > 0 ? "gec-ileri" : "gec-geri"); }
},
async yukle(yon) {
const n = this.sayfa, id = ++this.istek, ayet = KAYAR.gorunum === "ayet";
const bekle = yon ? setTimeout(() => { const m = $("mushaf"); if (m && id === this.istek) m.classList.add("gec-yukle"); }, 180) : 0;
if (!ayet) {
try {
const [kv] = await Promise.all([kitapSayfaGetir(n), kitapFont(n)]);
if (id !== this.istek || YONLENDIR.aktif !== "okuyucu") return;
this.veri = kv;
clearTimeout(bekle);
this.baslikAyarla(kv);
this.yerlestir(kitapCiz(n, kv), yon);
kitapSigdir(); kitapIzle();
this.hedefeGit();
KCALAR.guncelle();
kitapOnYukle(n + 1); kitapOnYukle(n - 1);
return;
} catch (e) {
if (id !== this.istek || YONLENDIR.aktif !== "okuyucu") return;
}
}
try {
const [ar, meal, okunus] = await Promise.all([
kuranSayfaGetir(n, "quran-uthmani"),
ayet ? kuranSayfaGetir(n, KAYAR.meal) : null,
ayet && KAYAR.okunus ? kuranSayfaGetir(n, "tr.transliteration") : null,
]);
if (id !== this.istek || YONLENDIR.aktif !== "okuyucu") return;
this.veri = ar;
clearTimeout(bekle);
this.baslikAyarla(ar);
this.yerlestir(ayet ? this.mealCiz(ar, meal, okunus) : this.mushafCiz(ar), yon);
if (yon) { const m = $("mushaf"); if (m && m.getBoundingClientRect().top < 0) window.scrollTo({ top: m.getBoundingClientRect().top + window.scrollY - 8 }); }
this.hedefeGit();
KCALAR.guncelle();
if (n < 604) kuranSayfaGetir(n + 1, "quran-uthmani").catch(() => { });
if (n > 1) kuranSayfaGetir(n - 1, "quran-uthmani").catch(() => { });
} catch (e) {
clearTimeout(bekle);
if (id !== this.istek || !$("mushaf")) return;
$("mushaf").classList.remove("gec-yukle");
$("mushaf").innerHTML = `<div class="uyari" style="direction:ltr;text-align:left">Sayfa indirilemedi. İnternet bağlantınızı kontrol edin.<div style="margin-top:8px"><button class="dug" id="okTekrar">Tekrar dene</button></div></div>`;
$("okTekrar").onclick = () => this.yukle();
}
},
sureBasi(s) {
const [ayet, tip] = KURAN_SURE_BILGI[s - 1];
return `<div class="sure-bas" data-sure-bas="${s}"><div class="sure-ar" lang="ar">${esc(KURAN_SURE_AR[s - 1])}</div><div class="sure-tr">${s}. ${esc(sureAdi(s))} Suresi • ${ayet} ayet • ${tip}</div></div>`
+ (s !== 1 && s !== 9 ? `<div class="besmele" data-besmele="${s}" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>` : "");
},
ayetSonu(ay) {
return (KURAN_SECDE.has(kAnahtar(ay.s, ay.a)) ? '<span class="secde" title="Secde ayeti">۩</span>' : "")
+ `<span class="ayetno" aria-label="${ay.a}. ayet">${arapRakam(ay.a)}</span>`;
},
mushafCiz(ar) {
let x = "", acik = false;
ar.forEach((ay, i) => {
if (ay.a === 1) { if (acik) x += "</p>"; x += this.sureBasi(ay.s); x += '<p class="mushaf-metin" lang="ar" dir="rtl">'; acik = true; }
if (!acik) { x += '<p class="mushaf-metin" lang="ar" dir="rtl">'; acik = true; }
x += `<span class="ayet" data-ayet="${ay.no}" data-i="${i}" role="button" tabindex="0">${kelimeSar(besmeleAyir(ay))} ${this.ayetSonu(ay)}</span> `;
});
return x + (acik ? "</p>" : "");
},
mealCiz(ar, meal, okunus) {
return ar.map((ay, i) => {
const m = meal && meal[i] && meal[i].no === ay.no ? meal[i].metin : "";
const o = okunus && okunus[i] && okunus[i].no === ay.no ? okunus[i].metin : "";
return (ay.a === 1 ? this.sureBasi(ay.s) : "")
+ `<div class="ayetblok" data-ayet="${ay.no}" data-i="${i}">
<div class="r ayet-ust"><span class="kb" style="margin:0">${esc(sureAdi(ay.s))} ${ay.a}</span>
<button class="ayet-dinle" data-dinle="${ay.no}" aria-label="${esc(sureAdi(ay.s))} ${ay.a}. ayetten dinle">▶</button></div>
<p class="arapca" lang="ar" dir="rtl">${kelimeSar(besmeleAyir(ay))} ${this.ayetSonu(ay)}</p>
${o ? `<p class="okunus">${esc(o)}</p>` : ""}
${m ? `<p class="meal">${esc(m)}</p>` : ""}
</div>`;
}).join("");
},
hedefeGit() {
const h = this.hedef, kaydir = this.kaydir; this.hedef = null; this.kaydir = false;
if ($("kitapSatirlar")) {
if (h || kaydir) { const m = $("mushaf"); if (m) window.scrollTo({ top: m.getBoundingClientRect().top + window.scrollY - 8 }); }
return;
}
if (!h || !this.veri) return;
const ay = typeof h === "number" ? this.veri.find(x => x.no === h) : this.veri.find(x => x.s === h.s && x.a === h.a);
if (!ay) return;
if (ay.a === 1 && typeof h !== "number") {
const b = document.querySelector(`[data-sure-bas="${ay.s}"]`), m = $("mushaf");
if (b && m && b.previousElementSibling) window.scrollTo({ top: b.getBoundingClientRect().top + window.scrollY - 12 });
return;
}
const e = document.querySelector(`[data-ayet="${ay.no}"]`);
if (e) e.scrollIntoView({ block: "center" });
},
baslikAyarla(ar) {
const say = {}; ar.forEach(x => { say[x.s] = (say[x.s] || 0) + 1; });
let s = Number(Object.keys(say).sort((a, b) => say[b] - say[a])[0]);
if (this.hedef && typeof this.hedef === "object" && say[this.hedef.s]) s = this.hedef.s;
const b = $("okBaslik"); if (b && s) b.textContent = sureAdi(s);
},
takip() {
if (this.oto && KCALAR.simdiki && KCALAR.sayfa !== this.sayfa) {
this.sayfaDegis(KCALAR.sayfa);
}
},
async ayetPencere(i) {
const ay = this.veri && this.veri[i]; if (!ay) return;
const n = this.sayfa, mealAd = (KURAN_MEAL.find(m => m[0] === KAYAR.meal) || KURAN_MEAL[0])[1];
kuranPencere(`<div class="r"><h2>${esc(sureAdi(ay.s))} • ${ay.a}. ayet</h2><button class="kapat" data-kapat aria-label="Kapat">✕</button></div>
<p class="arapca" lang="ar" dir="rtl" style="--kboy:${Math.min(KAYAR.boy, 32)}px">${esc(besmeleAyir(ay))} ${this.ayetSonu(ay)}</p>
<div id="apOkunus"></div>
<div class="kb" style="margin-top:.6rem">Meal • ${esc(mealAd)}</div>
<p class="meal" id="apMeal">Meal yükleniyor…</p>
<div class="ap-dug">
<button class="dug" id="apDinle">▶ Buradan dinle</button>
<button class="dug ikinci" id="apMealDinle">🔊 Meali dinle</button>
<button class="dug ikinci" id="apPaylas">Paylaş</button>
</div>
<button class="dug ikinci genis" id="apTekrar" style="margin-top:8px">${KCALAR.dongu === ay.no ? "⏹ Tekrarı bitir" : "🔁 Bu ayeti sürekli tekrarla (ezber)"}</button>`);
$("apTekrar").onclick = () => { kuranPencereKapat(); if (KCALAR.dongu === ay.no) KCALAR.donguBitir(); else { this.oto = true; KCALAR.ayetDongu(n, ay.no); bildir("Ayet durmadan tekrarlanacak. Bitirmek için ayete dokunun ya da ileri geçin."); } };
$("apDinle").onclick = () => { kuranPencereKapat(); this.oto = true; KCALAR.baslat(n, ay.no); };
$("apMealDinle").onclick = () => { kuranPencereKapat(); KCALAR.tekCal({ ...ay, tur: "tr", url: sesAdresi(KURAN_SESLI_MEAL[0], KURAN_SESLI_MEAL[2], ay.no) }, n); };
let mealMetni = "";
$("apPaylas").onclick = async () => {
const t = `${sureAdi(ay.s)} Suresi ${ay.a}. ayet: "${mealMetni}" (${mealAd} meali)`;
try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); bildir("Meal kopyalandı."); } } catch (e) { }
};
try {
const [meal, ok] = await Promise.all([kuranSayfaGetir(n, KAYAR.meal), KAYAR.okunus ? kuranSayfaGetir(n, "tr.transliteration") : null]);
const m = meal.find(x => x.no === ay.no), o = ok && ok.find(x => x.no === ay.no);
mealMetni = m ? m.metin : "";
if ($("apMeal")) $("apMeal").textContent = mealMetni || "Meal bulunamadı.";
if (o && $("apOkunus")) $("apOkunus").innerHTML = `<p class="okunus">${esc(o.metin)}</p>`;
} catch (e) { if ($("apMeal")) $("apMeal").textContent = "Meal indirilemedi. İnternet bağlantınızı kontrol edin."; }
},
ayarPencere() {
const sec = (ad, liste, deger) => `<div class="cipsec">${liste.map(([k, a]) => `<button class="secim${String(deger) === String(k) ? " on" : ""}" data-ayar="${ad}" data-deger="${k}">${a}</button>`).join("")}</div>`;
kuranPencere(`<div class="r"><h2>Okuma ayarları</h2><button class="kapat" data-kapat aria-label="Kapat">✕</button></div>
<div class="ayar-blok"><label class="kb" for="ayHafiz">Hafız</label>
<select class="giris" id="ayHafiz">${KURAN_HAFIZ.map(([k, a]) => `<option value="${k}"${KAYAR.hafiz === k ? " selected" : ""}>${esc(a)}</option>`).join("")}</select></div>
<div class="ayar-blok"><div class="kb">Okuma şekli</div>${sec("okuma", KURAN_OKUMA, KAYAR.okuma)}</div>
<div class="ayar-blok"><label class="kb" for="ayMeal">Yazılı meal</label>
<select class="giris" id="ayMeal">${KURAN_MEAL.map(([k, a]) => `<option value="${k}"${KAYAR.meal === k ? " selected" : ""}>${esc(a)}</option>`).join("")}</select>
<div class="kucukyazi" style="margin-top:4px">Sesli Türkçe meal Diyanet Vakfı mealidir. Başka bir meal seçerseniz yazı ile okunan farklı olur.</div></div>
<div class="ayar-blok"><div class="kb">Görünüm</div>${sec("gorunum", [["mushaf", "Mushaf (meal dokununca)"], ["ayet", "Ayet ayet meal'li"]], KAYAR.gorunum)}</div>
<div class="ayar-blok"><div class="kb">Kitap sayfası</div>${sec("sigdir", [["true", "Ekrana sığdır (kaydırmadan)"], ["false", "Ekran genişliğinde"]], KAYAR.sigdir !== false)}</div>
<div class="ayar-blok"><div class="kb">Türkçe okunuş</div>${sec("okunus", [["true", "Göster"], ["false", "Gösterme"]], KAYAR.okunus)}</div>
<div class="ayar-blok"><div class="kb">Ezber: her ayeti kaç kez okusun</div>${sec("tekrar", KURAN_TEKRAR, KAYAR.tekrar)}</div>
<div class="ayar-blok"><div class="kb">Okuma hızı</div>${sec("hiz", KURAN_HIZLAR.map(h => [h, String(h).replace(".", ",") + "×"]), KAYAR.hiz)}</div>
<div class="ayar-blok"><div class="kb">Yazı boyutu</div><div class="r"><button class="secim" data-ayar="boy" data-deger="-2">A−</button><span class="tab" id="ayBoy">${KAYAR.boy}</span><button class="secim" data-ayar="boy" data-deger="2">A+</button></div></div>
<button class="dug genis" data-kapat style="margin-top:.8rem">Tamam</button>`);
$("ayHafiz").onchange = e => { KAYAR.hafiz = e.target.value; kayarSakla(); KCALAR.yenidenKur(); bildir("Hafız: " + hafizBilgi(KAYAR.hafiz)[1]); };
$("ayMeal").onchange = e => { KAYAR.meal = e.target.value; kayarSakla(); if (KAYAR.gorunum === "ayet") this.yukle(); };
$("kuranPencere").querySelector(".pencere").addEventListener("click", e => {
const b = e.target.closest("[data-ayar]"); if (!b) return;
const ad = b.dataset.ayar, d = b.dataset.deger;
if (ad === "boy") { this.boyAyarla(Number(d)); $("ayBoy").textContent = KAYAR.boy; return; }
b.parentElement.querySelectorAll(".secim").forEach(x => x.classList.toggle("on", x === b));
if (ad === "okuma") { KAYAR.okuma = d; kayarSakla(); KCALAR.yenidenKur(); }
else if (ad === "gorunum") { this.gorunumAyarla(d); }
else if (ad === "okunus") { KAYAR.okunus = d === "true"; kayarSakla(); if (KAYAR.gorunum === "ayet") this.yukle(); }
else if (ad === "hiz") { KCALAR.hizAyarla(Number(d)); }
else if (ad === "sigdir") { KAYAR.sigdir = d === "true"; kayarSakla(); if (typeof kitapSigdir === "function") kitapSigdir(); }
else if (ad === "tekrar") { KAYAR.tekrar = Number(d); kayarSakla(); KCALAR.tekrarSay = 1; KCALAR.guncelle(); }
});
},
boyAyarla(fark) {
KAYAR.boy = Math.min(44, Math.max(18, KAYAR.boy + fark)); kayarSakla();
const m = $("mushaf"); if (m) m.style.setProperty("--kboy", KAYAR.boy + "px");
},
gorunumAyarla(g) {
if (KAYAR.gorunum === g) return;
KAYAR.gorunum = g; kayarSakla();
this.kaydir = true; YONLENDIR.yenile();
},
sayfaDegis(y, elle) {
y = Math.min(604, Math.max(1, Math.round(Number(y) || 1)));
if (y === this.sayfa || !$("mushaf")) return;
const yon = y > this.sayfa ? 1 : -1;
if (elle && yon > 0 && this.sayfa === this.sayfa0 && Date.now() - this.acilis >= 30000) HATIM.sayfaOkundu(this.sayfa, "oto");
this.sayfa = y; this.sayfa0 = y; this.acilis = Date.now();
if (elle) this.oto = false;
const [s, a] = KURAN_SAYFA[y - 1];
if ($("okAlt")) $("okAlt").textContent = `Sayfa ${y} • ${cuzBul(s, a)}. cüz`;
$("okOnceki").disabled = y <= 1; $("okSonraki").disabled = y >= 604;
const on = HATIM.okundu(y), b = $("okOkudum");
b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
b.querySelector(".tab").textContent = `${y} / 604`;
$("okOkudumYazi").textContent = on ? "✓ okundu" : "okudum ✓";
kuranPencereKapat();
this.yukle(yon);
},
sonra() {
kuranFontYukle();
document.body.classList.add("okuyucu-acik");
this.acilis = Date.now(); this.sayfa0 = this.sayfa;
const git = d => this.sayfaDegis(this.sayfa + d, true);
$("okOkudum").onclick = () => {
const on = HATIM.degistir(this.sayfa), b = $("okOkudum");
b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
$("okOkudumYazi").textContent = on ? "✓ okundu" : "okudum ✓";
};
$("okOnceki").onclick = () => git(-1);
$("okSonraki").onclick = () => git(1);
$("okAyar").onclick = () => this.ayarPencere();
if ($("okKucult")) { $("okKucult").onclick = () => this.boyAyarla(-2); $("okBuyut").onclick = () => this.boyAyarla(2); }
$("okDinle").onclick = () => { this.oto = true; KCALAR.baslat(this.sayfa, null); };
document.querySelectorAll("[data-okuma]").forEach(b => {
b.onclick = () => {
KAYAR.okuma = b.dataset.okuma; kayarSakla(); KCALAR.yenidenKur();
document.querySelectorAll("[data-okuma]").forEach(x => x.classList.toggle("on", x === b));
};
});
document.querySelectorAll("[data-gorunum]").forEach(b => { b.onclick = () => this.gorunumAyarla(b.dataset.gorunum); });
const m = $("mushaf");
m.onclick = e => {
const d = e.target.closest("[data-dinle]");
if (d) { this.oto = true; KCALAR.baslat(this.sayfa, Number(d.dataset.dinle)); return; }
const a = e.target.closest(".ayet,.ayetblok,.kk");
if (a) this.ayetPencere(Number(a.dataset.i));
};
let bx = null, by = null;
m.ontouchstart = e => { if (e.touches.length === 1) { bx = e.touches[0].clientX; by = e.touches[0].clientY; } };
m.ontouchend = e => {
if (bx == null) return;
const dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by; bx = null;
if (Math.abs(dx) > 60 && Math.abs(dy) < 50) git(dx > 0 ? 1 : -1);
};
m.onkeydown = e => { const a = e.target.closest(".ayet"); if (a && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); this.ayetPencere(Number(a.dataset.i)); } };
if (!this.hedef && KCALAR.simdiki && KCALAR.sayfa === this.sayfa) this.hedef = KCALAR.simdiki.no;
this.yukle();
},
cik() { this.istek++; kuranPencereKapat(); document.body.classList.remove("okuyucu-acik"); },
};
function kuranPencere(icerik) {
let p = $("kuranPencere");
if (!p) {
p = document.createElement("div");
p.className = "perde gizli"; p.id = "kuranPencere";
p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true");
p.innerHTML = '<div class="pencere kuran-pencere"></div>';
p.addEventListener("click", e => { if (e.target === p || e.target.closest("[data-kapat]")) kuranPencereKapat(); });
document.body.appendChild(p);
}
const yeni = document.createElement("div"); yeni.className = "pencere kuran-pencere"; yeni.innerHTML = icerik;
p.replaceChild(yeni, p.firstElementChild);
p.classList.remove("gizli");
const k = p.querySelector("[data-kapat]"); if (k) k.focus();
}
function kuranPencereKapat() { const p = $("kuranPencere"); if (p) p.classList.add("gizli"); }
document.addEventListener("keydown", e => { if (e.key === "Escape") kuranPencereKapat(); });
