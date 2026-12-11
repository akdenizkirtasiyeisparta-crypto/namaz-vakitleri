const VIKI = "https://tr.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&";
async function vikiIste(q) {
const c = new AbortController(), z = setTimeout(() => c.abort(), 15000);
try {
const r = await fetch(VIKI + q, { signal: c.signal });
if (!r.ok) throw new Error("Vikipedi yanıtı: " + r.status);
return await r.json();
} finally { clearTimeout(z); }
}
async function tarihiCamilerGetir(il) {
const ak = "tarihi_" + il, ob = oku(ak);
if (ob && Array.isArray(ob.l) && Date.now() - ob.t < 7 * 864e5) return ob.l;
const kat = `Kategori:${il} ilindeki camiler`;
const ilk = await vikiIste(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(kat)}&cmtype=page|subcat&cmlimit=60`);
const uyeler = (ilk.query && ilk.query.categorymembers) || [];
let sayfalar = uyeler.filter(m => m.ns === 0).map(m => m.title);
for (const alt of uyeler.filter(m => m.ns === 14).slice(0, 4)) {
try {
const j = await vikiIste(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(alt.title)}&cmtype=page&cmlimit=20`);
sayfalar.push(...((j.query && j.query.categorymembers) || []).map(m => m.title));
} catch (e) { }
}
sayfalar = [...new Set(sayfalar)].slice(0, 40);
const l = [];
for (let i = 0; i < sayfalar.length; i += 20) {
const j = await vikiIste(`action=query&prop=pageimages|extracts|coordinates|info&inprop=url&piprop=thumbnail&pithumbsize=480&exintro=1&explaintext=1&exsentences=4&exlimit=20&redirects=1&titles=${encodeURIComponent(sayfalar.slice(i, i + 20).join("|"))}`);
for (const p of (j.query && j.query.pages) || []) {
if (p.missing || !p.extract) continue;
const res = p.thumbnail && /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(p.thumbnail.source) ? p.thumbnail.source : "";
const k = p.coordinates && p.coordinates[0];
l.push({ ad: p.title.replace(/\s*\([^)]*\)$/, ""), alt: (p.title.match(/\(([^)]*)\)$/) || [])[1] || "", metin: p.extract.trim(), res,
url: /^https:\/\/tr\.wikipedia\.org\//.test(p.fullurl || "") ? p.fullurl : `https://tr.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
lat: k ? k.lat : null, lng: k ? k.lon : null });
}
}
l.sort((a, b) => (b.res ? 1 : 0) - (a.res ? 1 : 0) || b.metin.length - a.metin.length);
const son = l.slice(0, 15);
sakla(ak, { t: Date.now(), l: son });
return son;
}
function tarihiCamilerKart() {
if (!DURUM.yer || !DURUM.yer.il) return "";
const il = baslik(DURUM.yer.il);
return `<section class="kart" id="tarihiCamiler"><div class="kb">🏛 ${esc(il)} ilinin tarihi camileri</div>
<div id="tcListe"><div class="kucukyazi">Yükleniyor…</div></div>
<div class="kucukyazi" style="margin-top:8px">Bilgi ve fotoğraflar Türkçe Vikipedi'den (özgür lisanslı) alınır.</div></section>`;
}
async function tarihiCamilerDoldur() {
const k = $("tcListe"); if (!k || !DURUM.yer) return;
const il = baslik(DURUM.yer.il);
try {
const l = await tarihiCamilerGetir(il);
if (!k.isConnected) return;
if (!l.length) { k.innerHTML = `<div class="kucukyazi">Vikipedi'de bu il için kayıtlı tarihi cami bulunamadı.</div>`; return; }
k.innerHTML = l.map(x => `<article class="tc">
${x.res ? `<img src="${esc(x.res)}" alt="${esc(x.ad)}" loading="lazy" referrerpolicy="no-referrer">` : `<div class="tc-bos">${ikon("cami", "#C9A24A", 40)}</div>`}
<div class="tc-ic"><b>${esc(x.ad)}</b>${x.alt ? `<small>${esc(x.alt)}</small>` : ""}
<p>${esc(x.metin)}</p>
<div class="r" style="gap:8px;justify-content:flex-start"><a class="bag" href="${esc(x.url)}" target="_blank" rel="noopener">Tamamını oku ›</a>
${x.lat != null ? `<a class="bag" href="https://www.google.com/maps/dir/?api=1&destination=${Number(x.lat).toFixed(6)},${Number(x.lng).toFixed(6)}" target="_blank" rel="noopener">Yol tarifi ›</a>` : ""}</div></div>
</article>`).join("");
} catch (e) {
if (k.isConnected) k.innerHTML = `<div class="r"><span class="kucukyazi">Yüklenemedi. İnternet bağlantınızı kontrol edin.</span><button class="secim" id="tcTekrar">Tekrar dene</button></div>`;
const t = $("tcTekrar"); if (t) t.onclick = () => { k.innerHTML = `<div class="kucukyazi">Yükleniyor…</div>`; tarihiCamilerDoldur(); };
}
}
