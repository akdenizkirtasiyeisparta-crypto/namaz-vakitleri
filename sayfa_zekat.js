const FITRE = { tutar: 240, donem: "2026 Ramazanı – 2027 Ramazanı", kaynak: "Diyanet İşleri Başkanlığı" };
const NISAP_GRAM = 80.18;
const ZEKAT_ALAN = [
["nakit", "💵", "Nakit ve banka", "₺", null, 1],
["usd", "💲", "Dolar", "$", "USD", 1],
["eur", "💶", "Euro", "€", "EUR", 1],
["gram", "🥇", "Gram altın (24 ayar)", "gr", "GRA", 1],
["bilezik", "📿", "Bilezik (22 ayar)", "gr", "YIA", 1],
["ceyrek", "🪙", "Çeyrek altın", "adet", "CEYREKALTIN", 1],
["yarim", "🪙", "Yarım altın", "adet", "YARIMALTIN", 1],
["tam", "🪙", "Tam altın", "adet", "TAMALTIN", 1],
["cumhuriyet", "🪙", "Cumhuriyet altını", "adet", "CUMHURIYETALTINI", 1],
["gumus", "🥈", "Gümüş", "gr", "GUMUS", 1],
["ticari", "📦", "Ticari mal", "₺", null, 1],
["alacak", "🤝", "Tahsili umulan alacak", "₺", null, 1],
["borc", "🧾", "Borçlar", "₺", null, -1],
];
const FIYAT_AD = { GRA: "Gram altın", USD: "Dolar", EUR: "Euro", YIA: "22 ayar (gr)", CEYREKALTIN: "Çeyrek", YARIMALTIN: "Yarım", TAMALTIN: "Tam", CUMHURIYETALTINI: "Cumhuriyet", GUMUS: "Gümüş (gr)" };
const zSayi = s => { const t = String(s || "").replace(/\s/g, "").replace(/\./g, "").replace(",", "."); const n = Number(t); return isFinite(n) && n > 0 ? n : 0; };
const zTL = n => Math.round(n).toLocaleString("tr-TR") + " ₺";
const zFiyatYaz = n => n.toLocaleString("tr-TR", { maximumFractionDigits: n < 100 ? 2 : 0 });
SAYFA.zekat = {
sekme: "vakitler",
konumGerekli: false,
d: {}, kisi: 1, gun: 0, elle: {},
fiyat: null, fiyatZaman: null, fiyatDurum: "",
cik() { this.d = {}; this.kisi = 1; this.gun = 0; this.elle = {}; $("icerik").onclick = null; $("icerik").oninput = null; },
fiyatlar() {
if (!this.fiyat) { const k = oku("zekat_fiyat"); if (k && k.f) { this.fiyat = k.f; this.fiyatZaman = k.t; } }
return Object.assign({}, this.fiyat || {}, this.elle);
},
async fiyatGetir() {
try {
const ctl = new AbortController(), z = setTimeout(() => ctl.abort(), 10000);
const j = await fetch("https://finans.truncgil.com/v4/today.json", { signal: ctl.signal, cache: "no-store" }).then(r => r.json());
clearTimeout(z);
const f = {};
for (const k of Object.keys(FIYAT_AD)) { const v = j && j[k] && Number(j[k].Selling); if (v > 0 && isFinite(v)) f[k] = v; }
if (!f.GRA) throw 0;
this.fiyat = f; this.fiyatZaman = String(j.Update_Date || "").slice(0, 16);
sakla("zekat_fiyat", { f, t: this.fiyatZaman });
this.fiyatDurum = "";
} catch (e) {
this.fiyatDurum = this.fiyat ? "Güncel fiyat alınamadı, son kaydedilen fiyatlar kullanılıyor." : "Fiyatlar alınamadı. Aşağıdan gram altın, dolar ve euro fiyatını girin.";
}
if (YONLENDIR.aktif === "zekat") this.hesapla(true);
},
hesap() {
const f = this.fiyatlar();
let net = 0, eksik = false;
for (const [k, , , , fk, isaret] of ZEKAT_ALAN) {
const m = zSayi(this.d[k]); if (!m) continue;
if (fk && !f[fk]) { eksik = true; continue; }
net += isaret * m * (fk ? f[fk] : 1);
}
const nisap = f.GRA ? NISAP_GRAM * f.GRA : 0;
return { net, nisap, eksik, zekat: nisap && net >= nisap ? net / 40 : 0, oran: nisap ? Math.max(0, net / nisap) : 0 };
},
ciz() {
const f = this.fiyatlar();
const satir = ([k, e, ad, birim, fk]) => `<div class="zk-sat"><span class="e" aria-hidden="true">${e}</span>
<label for="zk_${k}">${ad}<small id="zkf_${k}">${fk ? (f[fk] ? `1 ${birim === "adet" ? "adet" : birim === "gr" ? "gr" : birim} = ${zFiyatYaz(f[fk])} ₺` : "fiyat bekleniyor") : k === "borc" ? "toplamdan çıkarılır" : "TL"}</small></label>
<input id="zk_${k}" data-zk="${k}" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(this.d[k] || "")}"><span class="b">${birim}</span></div>`;
let x = sayfaBasligi("Zekât ve Fitre", "Güncel altın ve döviz fiyatlarıyla", true);
x += `<div class="zk-gizli">🔒 Girdiğiniz bilgiler <b>hiçbir şekilde kaydedilmez veya başka bir yere gönderilmez.</b> Hesap yalnızca telefonunuzda yapılır, sayfadan çıkınca silinir.</div>`;
x += `<div class="zk-iki">
<section class="kart"><div class="ad">Fitre</div><div class="zk-sayac"><button data-zkisi="-1" aria-label="Kişi azalt">−</button><b id="zkKisi">${this.kisi} kişi</b><button data-zkisi="1" aria-label="Kişi artır">+</button></div>
<div class="tl" id="zkFitre">${zTL(this.kisi * FITRE.tutar)}</div><div class="kucukyazi">Kişi başı ${FITRE.tutar} ₺</div></section>
<section class="kart"><div class="ad">Fidye</div><div class="zk-sayac"><button data-zgun="-1" aria-label="Gün azalt">−</button><b id="zkGun">${this.gun} gün</b><button data-zgun="1" aria-label="Gün artır">+</button></div>
<div class="tl" id="zkFidye">${zTL(this.gun * FITRE.tutar)}</div><div class="kucukyazi">Günlük ${FITRE.tutar} ₺</div></section></div>
<div class="kucukyazi zk-not">Fitre ve fidye: ${FITRE.kaynak}, ${FITRE.donem} için ${FITRE.tutar} ₺. Fitre, kendiniz ve bakmakla yükümlü olduğunuz kişiler için verilir; fidye, oruç tutamayacak durumdakilerin her gün için verdiği bedeldir.</div>`;
x += `<section class="kart"><div class="kb">Zekât</div>
<div class="r"><span class="kucukyazi">Nisaba göre durumunuz</span><b id="zkOran">%0</b></div><div class="zk-bar"><i id="zkBar" style="width:0"></i></div>
${ZEKAT_ALAN.map(satir).join("")}</section>`;
x += `<div class="zk-sonuc" id="zkSonuc"></div>`;
x += kart("Fiyatlar", `<div class="kucukyazi" id="zkFDurum">${this.fiyatZaman ? `Son güncelleme: ${esc(this.fiyatZaman)} • Kaynak: Truncgil Finans` : "Fiyatlar yükleniyor…"}</div>
<div class="zk-fiyat">${["GRA", "USD", "EUR"].map(k => `<label>${FIYAT_AD[k]}<input data-zfiyat="${k}" inputmode="decimal" autocomplete="off" placeholder="${f[k] ? zFiyatYaz(f[k]) : "fiyat girin"}" value="${this.elle[k] ? esc(String(this.elle[k]).replace(".", ",")) : ""}"></label>`).join("")}</div>
<div class="kucukyazi" style="margin-top:6px">Kuyumcu fiyatınız farklıysa buraya yazabilirsiniz; boş bırakırsanız güncel fiyat kullanılır.</div>`);
x += kart("Bilmeniz gerekenler", `<ul class="zk-bilgi">
<li>Zekât, temel ihtiyaçlar ve borçlar dışında <b>nisap miktarı (80,18 gr altın değerinde)</b> mala sahip olan ve bu mal üzerinden bir kamerî yıl geçen Müslümana farzdır. Miktarı malın <b>kırkta biridir</b>.</li>
<li>Zekât ve fitre; anne-baba, dede-nine, çocuk ve torunlara, eşe ve nisap miktarı mala sahip olana <b>verilmez</b>.</li>
<li>Kardeş, amca, dayı, hala, teyze ve yeğenlerden ihtiyaç sahibi olanlara verilebilir.</li>
<li>Bu sayfa bilgi amaçlıdır. Özel durumunuz için müftülüğe ya da <b>Alo Fetva 190</b> hattına danışabilirsiniz.</li></ul>
<a class="dug genis zk-fetva" href="tel:190">${ikonResim("fetva", 26)} Alo Fetva 190'ı ara</a>`);
return x;
},
hesapla(fiyatlarDegisti) {
const h = this.hesap(), f = this.fiyatlar(), s = $("zkSonuc"); if (!s) return;
$("zkOran").textContent = "%" + Math.round(h.oran * 100);
$("zkBar").style.width = Math.min(100, h.oran * 100) + "%";
$("zkBar").classList.toggle("tamam", h.oran >= 1);
if (!h.nisap) s.innerHTML = `<small>ZEKÂT</small><div class="y">Hesap için gram altın fiyatı gerekiyor.</div>`;
else if (h.net <= 0) s.innerHTML = `<small>ZEKÂT</small><div class="y">Varlıklarınızı yazın, zekâtınız burada çıkar.</div><div class="r2"><span>Nisap: ${zTL(h.nisap)}</span></div>`;
else if (!h.zekat) s.innerHTML = `<small>ZEKÂT</small><div class="y">Nisaba ulaşmıyor, zekât düşmez.</div><div class="r2"><span>Net varlık ${zTL(h.net)}</span><span>Nisap ${zTL(h.nisap)}</span></div>`;
else s.innerHTML = `<small>VERMENİZ GEREKEN ZEKÂT</small><div class="b">${zTL(h.zekat)}</div><div class="r2"><span>Net varlık ${zTL(h.net)}</span><span>Nisap ${zTL(h.nisap)} ✓</span></div>`;
if (h.eksik) s.insertAdjacentHTML("beforeend", `<div class="r2"><span>Bazı kalemlerin fiyatı alınamadı, toplama eklenmedi.</span></div>`);
if (fiyatlarDegisti) {
for (const [k, , , birim, fk] of ZEKAT_ALAN) if (fk) { const e = $("zkf_" + k); if (e) e.textContent = f[fk] ? `1 ${birim} = ${zFiyatYaz(f[fk])} ₺` : "fiyat alınamadı"; }
const d = $("zkFDurum"); if (d) d.textContent = this.fiyatDurum || (this.fiyatZaman ? `Son güncelleme: ${this.fiyatZaman} • Kaynak: Truncgil Finans` : "");
document.querySelectorAll("[data-zfiyat]").forEach(i => { const v = (this.fiyat || {})[i.dataset.zfiyat]; i.placeholder = v ? zFiyatYaz(v) : "fiyat girin"; });
}
},
sonra() {
this.hesapla(true);
this.fiyatGetir();
const ic = $("icerik");
ic.oninput = e => {
const i = e.target;
if (i.dataset.zk) { this.d[i.dataset.zk] = i.value; this.hesapla(false); }
if (i.dataset.zfiyat) { const v = zSayi(i.value); if (v) this.elle[i.dataset.zfiyat] = v; else delete this.elle[i.dataset.zfiyat]; this.hesapla(true); }
};
ic.onclick = e => {
const k = e.target.closest("[data-zkisi]"), g = e.target.closest("[data-zgun]");
if (k) { this.kisi = Math.max(1, Math.min(50, this.kisi + Number(k.dataset.zkisi))); $("zkKisi").textContent = this.kisi + " kişi"; $("zkFitre").textContent = zTL(this.kisi * FITRE.tutar); }
if (g) { this.gun = Math.max(0, Math.min(365, this.gun + Number(g.dataset.zgun))); $("zkGun").textContent = this.gun + " gün"; $("zkFidye").textContent = zTL(this.gun * FITRE.tutar); }
};
},
};
