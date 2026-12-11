IKON.harita = '<path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4L15 6.5z"/><path d="M9 4v13.5M15 6.5V20"/>';
function haritaYukle() {
if (window.L && window.L.map) return Promise.resolve(window.L);
if (haritaYukle.s) return haritaYukle.s;
haritaYukle.s = new Promise((tamam, hata) => {
const LF = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const c = document.createElement("link"); c.rel = "stylesheet"; c.href = LF + "leaflet.css"; c.crossOrigin = "anonymous";
c.integrity = "sha512-Zcn6bjR/8RZbLEpLIeOwNtzREBAJnUKESxces60Mpoj+2okopSAcSUIUOseddDm0cxnGQzxIR7vJgsLZbdLE3w=="; document.head.appendChild(c);
const s = document.createElement("script"); s.src = LF + "leaflet.js"; s.crossOrigin = "anonymous";
s.integrity = "sha512-BwHfrr4c9kmRkLw6iXFdzcdWV/PGkVgiIyIWLLlTSXzWQzxuSg4DiQUCpauz/EWjgk5TYQqX/kvn9pG1NpYfqg==";
s.onload = () => window.L ? tamam(window.L) : hata(new Error("harita"));
s.onerror = () => { haritaYukle.s = null; s.remove(); hata(new Error("Harita yüklenemedi. İnternet bağlantınızı kontrol edin.")); };
document.head.appendChild(s);
});
return haritaYukle.s;
}
async function haritaKur(kutu, lat, lng, zoom) {
const L = await haritaYukle();
if (kutu._harita) { kutu._harita.remove(); kutu._harita = null; }
const h = L.map(kutu, { zoomControl: true, attributionControl: true, tap: true }).setView([lat, lng], zoom);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
}).addTo(h);
kutu._harita = h;
return h;
}
function buyukDaire(a, b, n) {
const r = Math.PI / 180, [f1, l1, f2, l2] = [a[0] * r, a[1] * r, b[0] * r, b[1] * r];
const d = 2 * Math.asin(Math.sqrt(Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin((l2 - l1) / 2) ** 2));
if (!d) return [a, b];
const l = [];
for (let i = 0; i <= n; i++) {
const t = i / n, A = Math.sin((1 - t) * d) / Math.sin(d), B = Math.sin(t * d) / Math.sin(d);
const x = A * Math.cos(f1) * Math.cos(l1) + B * Math.cos(f2) * Math.cos(l2);
const y = A * Math.cos(f1) * Math.sin(l1) + B * Math.cos(f2) * Math.sin(l2);
const z = A * Math.sin(f1) + B * Math.sin(f2);
l.push([Math.atan2(z, Math.sqrt(x * x + y * y)) / r, Math.atan2(y, x) / r]);
}
return l;
}
const konumIsareti = L => L.divIcon({ className: "hr-ben", html: "<i></i>", iconSize: [22, 22], iconAnchor: [11, 11] });
async function kibleHaritaCiz(kutu) {
const y = DURUM.yer, h = await haritaKur(kutu, y.lat, y.lng, 17), L = window.L;
const yol = buyukDaire([y.lat, y.lng], KABE, 256);
L.polyline(yol, { color: "#ffffff", weight: 9, opacity: .9 }).addTo(h);
L.polyline(yol, { color: "#C0392B", weight: 5 }).addTo(h);
L.marker([y.lat, y.lng], { icon: konumIsareti(L), keyboard: false }).addTo(h);
L.marker(KABE, { icon: L.divIcon({ className: "hr-kabe", html: "🕋", iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(h);
return h;
}
