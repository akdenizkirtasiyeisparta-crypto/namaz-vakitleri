/* GET /api/anahtar — tarayıcının abone olurken kullanacağı genel (public) anahtar. */
const push = require("../lib/push");
const depo = require("../lib/depo");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!depo.hazir()) return res.status(503).json({ hata: "Bildirim sunucusu henüz kurulmadı." });
  try {
    const k = await push.vapid();
    res.status(200).json({ publicKey: k.publicKey });
  } catch (e) {
    res.status(500).json({ hata: "Anahtar alınamadı." });
  }
};
