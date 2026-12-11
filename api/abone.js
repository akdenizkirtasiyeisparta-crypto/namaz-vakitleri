/* ============================================================
   /api/abone
   POST   {abonelik, yer:{lat,lng,il}, tz, ayar:{vakitler[6], once, kandil}, deneme?}
          → kaydeder (aynı telefon tekrar gönderirse günceller).
            deneme: true ise hemen bir deneme bildirimi yollar.
   DELETE {endpoint} → kaydı siler.
   Güvenlik: yalnızca bilinen bildirim servislerinin adreslerine
   gönderilir (başka adrese istek yaptırılamaz), tüm alanlar denetlenir.
   ============================================================ */
const push = require("../lib/push");
const depo = require("../lib/depo");

const IZINLI = [/^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/, /^web\.push\.apple\.com$/, /\.push\.apple\.com$/, /^updates\.push\.services\.mozilla\.com$/];
const B64 = /^[A-Za-z0-9_-]+={0,2}$/;
const IL = /^[A-ZÇĞİÖŞÜ]{2,20}$/;
const ONCE = [0, 5, 10, 15, 20, 30, 45, 60];
const EN_COK = 5000;

function endpointGecerli(e) {
  if (typeof e !== "string" || e.length > 1000) return false;
  let u; try { u = new URL(e); } catch (x) { return false; }
  return u.protocol === "https:" && IZINLI.some(r => r.test(u.hostname));
}

function denetle(g) {
  const a = g && g.abonelik, y = g && g.yer, ay = g && g.ayar;
  if (!a || !endpointGecerli(a.endpoint) || !a.keys) return "Geçersiz abonelik";
  const { p256dh, auth } = a.keys;
  if (typeof p256dh !== "string" || typeof auth !== "string" || !B64.test(p256dh) || !B64.test(auth) || p256dh.length > 200 || auth.length > 60) return "Geçersiz anahtar";
  if (!y || !Number.isFinite(y.lat) || !Number.isFinite(y.lng) || Math.abs(y.lat) > 66 || Math.abs(y.lng) > 180) return "Geçersiz konum";
  if (typeof y.il !== "string" || !IL.test(y.il)) return "Geçersiz il";
  if (!Number.isInteger(g.tz) || g.tz < -720 || g.tz > 840) return "Geçersiz saat dilimi";
  if (!ay || !Array.isArray(ay.vakitler) || ay.vakitler.length !== 6 || !ay.vakitler.every(v => typeof v === "boolean")) return "Geçersiz vakit seçimi";
  if (!ONCE.includes(ay.once) || typeof ay.kandil !== "boolean") return "Geçersiz ayar";
  for (const k of ["geri", "cuma", "sahur"]) if (ay[k] !== undefined && typeof ay[k] !== "boolean") return "Geçersiz ayar";
  return null;
}

async function govde(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  return null;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!depo.hazir()) return res.status(503).json({ hata: "Bildirim sunucusu henüz kurulmadı." });
  let g;
  try { g = await govde(req); } catch (e) { return res.status(400).json({ hata: "Bozuk istek" }); }

  if (req.method === "DELETE") {
    if (!g || !endpointGecerli(g.endpoint)) return res.status(400).json({ hata: "Geçersiz abonelik" });
    await push.aboneSil(push.aboneNo(g.endpoint));
    return res.status(200).json({ tamam: true });
  }
  if (req.method !== "POST") return res.status(405).json({ hata: "Yalnızca POST/DELETE" });

  const h = denetle(g);
  if (h) return res.status(400).json({ hata: h });

  const no = push.aboneNo(g.abonelik.endpoint);
  const sayi = await depo.komut(["SCARD", "aboneler"]);
  const varMi = await depo.komut(["SISMEMBER", "aboneler", no]);
  if (!varMi && sayi >= EN_COK) return res.status(429).json({ hata: "Deneme sürümü abone sınırına ulaştı." });

  const kayit = {
    abonelik: { endpoint: g.abonelik.endpoint, keys: { p256dh: g.abonelik.keys.p256dh, auth: g.abonelik.keys.auth } },
    lat: Math.round(g.yer.lat * 1e4) / 1e4, lng: Math.round(g.yer.lng * 1e4) / 1e4, il: g.yer.il, tz: g.tz,
    vakitler: g.ayar.vakitler, once: g.ayar.once, kandil: g.ayar.kandil, geri: g.ayar.geri === true, cuma: g.ayar.cuma === true, sahur: g.ayar.sahur === true, zaman: Date.now(),
  };
  await depo.toplu([["SET", "abone:" + no, JSON.stringify(kayit)], ["SADD", "aboneler", no]]);

  let deneme = null;
  if (g.deneme === true) {
    // Deneme bildirimi: telefon başına dakikada bir
    if (await depo.kilit("deneme:" + no, 60)) {
      deneme = await push.gonder(no, kayit.abonelik, { baslik: "Bildirimler açık ✓", govde: "Vakit girdiğinde size böyle haber vereceğiz.", etiket: "deneme" });
    } else deneme = "bekle";
  }
  res.status(200).json({ tamam: true, deneme });
};
