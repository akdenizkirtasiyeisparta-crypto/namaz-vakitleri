/* ============================================================
   lib/depo.js — Upstash Redis (REST) ile kayıt.
   Ortam değişkenleri Vercel'in Upstash bağlantısından gelir:
   KV_REST_API_URL / KV_REST_API_TOKEN  (ya da UPSTASH_REDIS_REST_URL / _TOKEN)
   Paket gerekmez, düz fetch kullanılır.
   ============================================================ */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

function hazir() { return Boolean(URL_ && TOKEN); }

async function komut(dizi) {
  if (!hazir()) throw new Error("Redis ayarlı değil");
  const r = await fetch(URL_, { method: "POST", headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(dizi) });
  const j = await r.json();
  if (j.error) throw new Error("Redis: " + j.error);
  return j.result;
}
async function toplu(diziler) {
  if (!diziler.length) return [];
  const r = await fetch(URL_ + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(diziler) });
  const j = await r.json();
  return j.map(x => x.result);
}

const al = k => komut(["GET", k]);
const yaz = (k, v, sn) => komut(sn ? ["SET", k, v, "EX", String(sn)] : ["SET", k, v]);
const sil = k => komut(["DEL", k]);
/* Yalnızca ilk çağıran alır (aynı işi iki kez yapmamak için). */
const kilit = async (k, sn) => (await komut(["SET", k, "1", "NX", "EX", String(sn)])) === "OK";
const ilkKez = async (k, v, sn) => (await komut(["SET", k, v, "NX", "EX", String(sn)])) === "OK";

module.exports = { hazir, komut, toplu, al, yaz, sil, kilit, ilkKez };
