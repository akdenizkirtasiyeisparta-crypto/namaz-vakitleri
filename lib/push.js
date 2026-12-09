/* ============================================================
   lib/push.js — web bildirimi gönderme ve abone kayıtları.
   VAPID anahtarları ilk kullanımda sunucunun kendisi üretir ve
   Redis'te saklar; kimsenin elle anahtar girmesi gerekmez.
   ============================================================ */
const webpush = require("web-push");
const crypto = require("crypto");
const depo = require("./depo");

const KONU = "mailto:bildirim@namaz-vakitleri.app";
let anahtarlar = null;

async function vapid() {
  if (anahtarlar) return anahtarlar;
  let k = null;
  try { k = JSON.parse(await depo.al("vapid") || "null"); } catch (e) { k = null; }
  if (!k || !k.publicKey || !k.privateKey) {
    const yeni = webpush.generateVAPIDKeys();
    await depo.komut(["SET", "vapid", JSON.stringify(yeni), "NX"]);   // aynı anda iki istek gelirse ilki kazanır
    k = JSON.parse(await depo.al("vapid"));
  }
  anahtarlar = k;
  webpush.setVapidDetails(KONU, k.publicKey, k.privateKey);
  return k;
}

const aboneNo = endpoint => crypto.createHash("sha256").update(endpoint).digest("hex").slice(0, 24);

/* Gönderir; abonelik artık geçersizse (404/410) kaydı siler. Dönüş: "ok" | "silindi" | "hata" */
async function gonder(no, abonelik, veri) {
  await vapid();
  try {
    await webpush.sendNotification(abonelik, JSON.stringify(veri), { TTL: 1800, urgency: "high", topic: (veri.etiket || "nv").slice(0, 32) });
    return "ok";
  } catch (e) {
    if (e && (e.statusCode === 404 || e.statusCode === 410)) { await aboneSil(no); return "silindi"; }
    return "hata";
  }
}

async function aboneSil(no) {
  await depo.toplu([["DEL", "abone:" + no], ["SREM", "aboneler", no]]);
}

module.exports = { vapid, aboneNo, gonder, aboneSil };
