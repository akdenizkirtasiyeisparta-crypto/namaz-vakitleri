/* ============================================================
   lib/vakit.js — sunucu tarafı vakit bilgisi.
   1) Diyanet vakitleri (il merkezi, ezanvakti.emushaf.net), Redis'te
      7 gün önbellekli — sitede görünenle aynı vakitler.
   2) Ulaşılamazsa Diyanet yöntemiyle hesap (18°/17°, temkin),
      sitedeki motorun aynısı; resmi vakitlere en fazla 1-2 dk fark.
   ============================================================ */
const depo = require("./depo");

const iki = n => String(n).padStart(2, "0");
const rad = d => d * Math.PI / 180, der = x => x * 180 / Math.PI, mod = (a, b) => ((a % b) + b) % b;

function gunesKonumu(jd) {
  const D = jd - 2451545, G = mod(357.529 + .98560028 * D, 360), q = mod(280.459 + .98564736 * D, 360);
  const L = mod(q + 1.915 * Math.sin(rad(G)) + .02 * Math.sin(rad(2 * G)), 360), e = 23.439 - .00000036 * D;
  const ra = mod(der(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return [der(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), mod(q / 15 - ra + 12, 24) - 12];
}
function julian(y, m, d) { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }

/* y, m (1-12), d: yerel tarih; tzDk: UTC'den fark (dakika, Türkiye 180). Dönüş: ["06:27", ...] */
function hesapla(y, m, d, lat, lng, tzDk) {
  const tz = tzDk / 60, jd = julian(y, m, d) - lng / 360;
  const orta = x => mod(12 - gunesKonumu(jd + x)[1], 24);
  const aci = (a, x, once) => {
    const dc = gunesKonumu(jd + x)[0];
    let c = (-Math.sin(rad(a)) - Math.sin(rad(dc)) * Math.sin(rad(lat))) / (Math.cos(rad(dc)) * Math.cos(rad(lat)));
    c = Math.max(-1, Math.min(1, c));
    const h = der(Math.acos(c)) / 15, n = orta(x);
    return once ? n - h : n + h;
  };
  const ikindi = x => { const dc = gunesKonumu(jd + x)[0]; return aci(-der(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - dc)))))), x, false); };
  let s = [5, 6, 12, 13, 18, 18];
  for (let i = 0; i < 2; i++) { const p = s.map(v => v / 24); s = [aci(18, p[0], true), aci(.833, p[1], true), orta(p[2]), ikindi(p[3]), aci(.833, p[4], false), aci(17, p[5], false)]; }
  const temkin = [0, -7, 5, 4, 7, 0];
  return s.map((h, i) => { const dk = Math.floor((h + tz - lng / 15 + temkin[i] / 60) * 60 + .5); return iki(Math.floor(dk / 60) % 24) + ":" + iki(dk % 60); });
}

const SA = /^([01]\d|2[0-3]):[0-5]\d$/, TR = /^\d{2}\.\d{2}\.\d{4}$/;
const B = "https://ezanvakti.emushaf.net";
async function al(u) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
  try { const x = await fetch(u, { signal: c.signal }); if (!x.ok) throw new Error("http " + x.status); return await x.json(); }
  finally { clearTimeout(t); }
}
async function diyanetIndir(ilAdi) {
  const iller = await al(B + "/sehirler/2");
  const il = iller.find(x => String(x.SehirAdi).toLocaleUpperCase("tr") === ilAdi); if (!il) throw new Error("il yok");
  const ilceler = await al(B + "/ilceler/" + encodeURIComponent(il.SehirID));
  const ilce = ilceler.find(x => String(x.IlceAdi).toLocaleUpperCase("tr") === ilAdi) || ilceler[0];
  const v = await al(B + "/vakitler/" + encodeURIComponent(ilce.IlceID));
  const gunler = {};
  for (const x of v) {
    if (!x || !TR.test(String(x.MiladiTarihKisa))) continue;
    const s = [x.Imsak, x.Gunes, x.Ogle, x.Ikindi, x.Aksam, x.Yatsi].map(String);
    if (!s.every(t => SA.test(t))) continue;
    const [d, m, y] = x.MiladiTarihKisa.split(".");
    gunler[y + "-" + m + "-" + d] = s;
  }
  if (Object.keys(gunler).length < 7) throw new Error("eksik veri");
  return gunler;
}

/* Bir il için o günün Diyanet vakitleri (önbellekten), yoksa null.
   bellek: aynı çalıştırmada tekrar Redis'e gitmemek için. */
async function diyanet(ilAdi, tarih, bellek) {
  if (!(ilAdi in bellek)) {
    let g = null;
    try { g = JSON.parse(await depo.al("diyanet:" + ilAdi) || "null"); } catch (e) { g = null; }
    const yarin = new Date(Date.parse(tarih + "T00:00:00Z") + 864e5).toISOString().slice(0, 10);
    if (!g || !g[tarih] || !g[yarin]) {
      const kilit = await depo.kilit("diyanet_kilit:" + ilAdi, 3600);   // en çok saatte bir dene
      if (kilit) {
        try { g = await diyanetIndir(ilAdi); await depo.yaz("diyanet:" + ilAdi, JSON.stringify(g), 7 * 86400); }
        catch (e) { /* hesapla yedek devreye girer */ }
      }
    }
    bellek[ilAdi] = g || {};
  }
  return bellek[ilAdi][tarih] || null;
}

async function gununVakitleri(abone, y, m, d, bellek) {
  const tarih = `${y}-${iki(m)}-${iki(d)}`;
  if (abone.tz === 180 && abone.il) {
    const r = await diyanet(abone.il, tarih, bellek);
    if (r) return { s: r, resmi: true };
  }
  return { s: hesapla(y, m, d, abone.lat, abone.lng, abone.tz), resmi: false };
}

module.exports = { hesapla, gununVakitleri, iki };
