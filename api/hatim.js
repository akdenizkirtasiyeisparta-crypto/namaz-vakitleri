/* ============================================================
   /api/hatim — ortak hatim (arkadaşlarla 30 cüzü paylaşma)
   GET  ?kod=ABC234                          → hatim bilgisi + 30 cüzün durumu
   POST {islem:"olustur", ad, kisi, uid}     → yeni hatim, kod döner
   POST {islem:"al"|"bitir"|"birak", kod, cuz, kisi, uid}
        al    : boş cüzü üstlenir (aynı anda iki kişi alamaz)
        bitir : üstlendiği cüzü okundu yapar
        birak : üstlendiği cüzü geri bırakır
   Güvenlik: tüm alanlar denetlenir, kişi yalnızca kendi cüzünü
   değiştirebilir (uid), hatim 120 gün sonra kendiliğinden silinir,
   IP başına saatte en çok 10 hatim açılabilir.
   ============================================================ */
const depo = require("../lib/depo");

const KOD = /^[A-HJ-NP-Z2-9]{6}$/;
const UID = /^[a-z0-9]{12,24}$/;
const OMUR = 120 * 86400;
const temizle = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);

function yeniKod() {
  const h = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = require("crypto").randomBytes(6);
  return [...b].map(x => h[x % h.length]).join("");
}

async function oku(kod) {
  const [meta, c] = await depo.toplu([["GET", "hatim:" + kod], ["HGETALL", "hatim:" + kod + ":c"]]);
  if (!meta) return null;
  const cuzler = {};
  for (let i = 0; Array.isArray(c) && i < c.length; i += 2) {
    try { const v = JSON.parse(c[i + 1]); cuzler[c[i]] = { kisi: v.kisi, durum: v.durum, ben: false, _uid: v.uid }; } catch (e) { }
  }
  return { meta: JSON.parse(meta), cuzler };
}
function disa(h, uid) {
  const cuzler = {};
  for (const [n, v] of Object.entries(h.cuzler)) cuzler[n] = { kisi: v.kisi, durum: v.durum, ben: !!uid && v._uid === uid };
  return { ad: h.meta.ad, kuran: h.meta.kisi, olusma: h.meta.olusma, cuzler };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!depo.hazir()) return res.status(503).json({ hata: "Sunucu hazır değil" });
  try {
    if (req.method === "GET") {
      const kod = String((req.query && req.query.kod) || "").toUpperCase(), uid = String((req.query && req.query.uid) || "");
      if (!KOD.test(kod)) return res.status(400).json({ hata: "Geçersiz kod" });
      const h = await oku(kod);
      if (!h) return res.status(404).json({ hata: "Hatim bulunamadı" });
      return res.status(200).json(disa(h, UID.test(uid) ? uid : ""));
    }
    if (req.method !== "POST") return res.status(405).json({ hata: "Desteklenmiyor" });
    const g = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const kisi = temizle(g.kisi, 24), uid = String(g.uid || "");
    if (!kisi || !UID.test(uid)) return res.status(400).json({ hata: "Adınızı yazın" });

    if (g.islem === "olustur") {
      const ad = temizle(g.ad, 40) || "Ortak hatim";
      const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim().slice(0, 45) || "?";
      const say = await depo.komut(["INCR", "hatim_rl:" + ip]);
      if (say === 1) await depo.komut(["EXPIRE", "hatim_rl:" + ip, "3600"]);
      if (say > 10) return res.status(429).json({ hata: "Çok fazla hatim açıldı, biraz sonra deneyin" });
      let kod = "";
      for (let i = 0; i < 5 && !kod; i++) {
        const k = yeniKod();
        if (await depo.ilkKez("hatim:" + k, JSON.stringify({ ad, kisi, uid, olusma: Date.now() }), OMUR)) kod = k;
      }
      if (!kod) return res.status(500).json({ hata: "Kod üretilemedi" });
      return res.status(200).json({ kod });
    }

    const kod = String(g.kod || "").toUpperCase(), cuz = Number(g.cuz);
    if (!KOD.test(kod) || !Number.isInteger(cuz) || cuz < 1 || cuz > 30) return res.status(400).json({ hata: "Geçersiz istek" });
    const anahtar = "hatim:" + kod + ":c";
    if (!(await depo.al("hatim:" + kod))) return res.status(404).json({ hata: "Hatim bulunamadı" });

    if (g.islem === "al") {
      const ok = await depo.komut(["HSETNX", anahtar, String(cuz), JSON.stringify({ kisi, uid, durum: "okunuyor" })]);
      await depo.komut(["EXPIRE", anahtar, String(OMUR)]);
      if (ok !== 1) return res.status(409).json({ hata: "Bu cüzü başkası aldı" });
    } else if (g.islem === "bitir" || g.islem === "birak") {
      const v = await depo.komut(["HGET", anahtar, String(cuz)]);
      let k = null; try { k = JSON.parse(v); } catch (e) { }
      if (!k || k.uid !== uid) return res.status(403).json({ hata: "Bu cüz sizin değil" });
      if (g.islem === "birak") await depo.komut(["HDEL", anahtar, String(cuz)]);
      else await depo.komut(["HSET", anahtar, String(cuz), JSON.stringify({ kisi: k.kisi, uid, durum: "bitti" })]);
    } else return res.status(400).json({ hata: "Geçersiz işlem" });

    const h = await oku(kod);
    return res.status(200).json(disa(h, uid));
  } catch (e) {
    return res.status(500).json({ hata: "Sunucu hatası" });
  }
};
