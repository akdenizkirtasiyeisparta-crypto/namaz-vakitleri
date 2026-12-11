const CAMI_OVERPASS = ["https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter"];
async function camiAra(lat, lng, yaricap) {
const ak = `cami_${lat.toFixed(3)}_${lng.toFixed(3)}_${yaricap}`, ob = oku("cami_onbellek") || {};
if (ob.k === ak && Date.now() - ob.t < 864e5 && Array.isArray(ob.l)) return ob.l;
const q = `[out:json][timeout:20];(node(around:${yaricap},${lat},${lng})["amenity"="place_of_worship"]["religion"="muslim"];way(around:${yaricap},${lat},${lng})["amenity"="place_of_worship"]["religion"="muslim"];);out center 150;`;
let l = null;
for (const u of CAMI_OVERPASS) {
try {
const c = new AbortController(), z = setTimeout(() => c.abort(), 15000);
const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: c.signal }).finally(() => clearTimeout(z));
const j = await r.json();
if (!Array.isArray(j.elements)) continue;
l = j.elements.map(e => ({ ad: (e.tags && (e.tags["name:tr"] || e.tags.name)) || "", lat: e.lat || (e.center && e.center.lat), lng: e.lon || (e.center && e.center.lon) })).filter(x => Number.isFinite(x.lat) && Number.isFinite(x.lng));
break;
} catch (e) { }
}
if (!l) {
const d = yaricap / 111000, dl = d / Math.max(.2, Math.cos(lat * Math.PI / 180));
const r = await fetch(`https://nominatim.openstreetmap.org/search?q=cami&format=jsonv2&limit=50&bounded=1&accept-language=tr&viewbox=${lng - dl},${lat + d},${lng + dl},${lat - d}`);
if (!r.ok) throw new Error("Camiler bulunamadı. İnternet bağlantınızı kontrol edin.");
l = (await r.json()).map(x => ({ ad: x.name || "", lat: Number(x.lat), lng: Number(x.lon) })).filter(x => Number.isFinite(x.lat));
}
l.forEach(x => { x.m = mesafe(lat, lng, x.lat, x.lng) * 1000; });
l = l.filter(x => x.m <= yaricap * 1.05).sort((a, b) => a.m - b.m).slice(0, 60);
sakla("cami_onbellek", { k: ak, t: Date.now(), l });
return l;
}
const mesafeYaz = m => m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`;
const yolTarifi = x => `https://www.google.com/maps/dir/?api=1&destination=${x.lat.toFixed(6)},${x.lng.toFixed(6)}&travelmode=walking`;
SAYFA.camiler = {
sekme: "vakitler",
yaricap: 2000,
konum: null,
liste: [],
ciz() {
const y = this.konum || DURUM.yer, gps = !!(this.konum || DURUM.yer.gps);
return sayfaBasligi("Yakındaki camiler", gps ? "Bulunduğunuz yere göre" : `${DURUM.yer.ad} merkezine göre`, true)
+ `<section class="kart"><div class="cipsec">${[[1000, "1 km"], [2000, "2 km"], [5000, "5 km"]].map(([r, a]) =>
`<button class="secim${this.yaricap === r ? " on" : ""}" data-yaricap="${r}">${a}</button>`).join("")}
<button class="secim" id="cmKonum">📍 Konumumu kullan</button>
<button class="secim" id="cmTarihi">🏛 Tarihi camiler</button></div>
${gps ? "" : `<div class="kucukyazi" style="margin-top:8px">Şu an il merkezine göre arıyor. Doğru sonuç için “Konumumu kullan”a dokunun.</div>`}
<div class="harita-kutu" id="cmHarita" aria-label="Cami haritası"></div></section>
<section class="kart"><div class="kb" id="cmBaslik">Aranıyor…</div><ul class="cami-liste" id="cmListe"></ul>
<div class="kucukyazi" style="margin-top:8px">Cami bilgileri OpenStreetMap gönüllülerince girilir; eksik ya da isimsiz olanlar olabilir. Yol tarifi Google Haritalar'da açılır.</div></section>`
+ tarihiCamilerKart();
},
async yukle() {
const y = this.konum || DURUM.yer, b = $("cmBaslik"), u = $("cmListe");
let h = null;
try {
h = await haritaKur($("cmHarita"), y.lat, y.lng, this.yaricap > 2000 ? 13 : 15);
L.marker([y.lat, y.lng], { icon: konumIsareti(L), keyboard: false }).addTo(h);
L.circle([y.lat, y.lng], { radius: this.yaricap, color: "#152447", weight: 1, fillOpacity: .04 }).addTo(h);
} catch (e) { $("cmHarita").innerHTML = `<div class="uyari">${esc(e.message || "Harita yüklenemedi.")}</div>`; }
try {
const l = await camiAra(y.lat, y.lng, this.yaricap);
if (YONLENDIR.aktif !== "camiler" || !b.isConnected) return;
this.liste = l;
b.textContent = l.length ? `${l.length} cami bulundu` : "Bu yakınlarda kayıtlı cami bulunamadı";
u.innerHTML = l.map((x, i) => `<li><button class="cm-ad" data-cami="${i}"><span class="no tab">${i + 1}</span><span><b>${esc(x.ad || "İsimsiz cami")}</b><small>${mesafeYaz(x.m)}</small></span></button>
<a class="dug ikinci" href="${yolTarifi(x)}" target="_blank" rel="noopener">Yol tarifi</a></li>`).join("");
if (h) {
this.isaretler = l.map((x, i) => L.marker([x.lat, x.lng], { icon: L.divIcon({ className: "hr-cami", html: `<b>${i + 1}</b>`, iconSize: [26, 26], iconAnchor: [13, 13] }), title: x.ad || "Cami" })
.bindPopup(`<b>${esc(x.ad || "İsimsiz cami")}</b><br>${mesafeYaz(x.m)}<br><a href="${yolTarifi(x)}" target="_blank" rel="noopener">Yol tarifi ›</a>`).addTo(h));
if (l.length) h.fitBounds([[y.lat, y.lng], ...l.slice(0, 8).map(x => [x.lat, x.lng])], { padding: [28, 28], maxZoom: 17 });
this.h = h;
}
} catch (e) { if (b.isConnected) b.textContent = e.message || "Camiler yüklenemedi."; }
},
sonra() {
this.yukle();
tarihiCamilerDoldur();
$("cmTarihi").onclick = () => { const t = $("tarihiCamiler"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
$("cmKonum").onclick = () => {
if (!navigator.geolocation) return bildir("Bu cihaz konum vermiyor.");
$("cmKonum").disabled = true; bildir("Konum alınıyor…");
navigator.geolocation.getCurrentPosition(p => { this.konum = { lat: p.coords.latitude, lng: p.coords.longitude }; if (YONLENDIR.aktif === "camiler") YONLENDIR.yenile(); },
() => { bildir("Konum alınamadı. Konum iznini kontrol edin."); const d = $("cmKonum"); if (d) d.disabled = false; }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
};
$("icerik").onclick = e => {
const r = e.target.closest("[data-yaricap]"); if (r) { this.yaricap = Number(r.dataset.yaricap); YONLENDIR.yenile(); return; }
const c = e.target.closest("[data-cami]");
if (c && this.h && this.isaretler) { const m = this.isaretler[Number(c.dataset.cami)]; this.h.setView(m.getLatLng(), 17); m.openPopup(); $("cmHarita").scrollIntoView({ behavior: "smooth", block: "center" }); }
};
},
cik() { $("icerik").onclick = null; this.h = null; this.isaretler = null; },
};
