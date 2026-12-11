/* ============================================================
   GET /api/gonder — her dakika zamanlayıcı (cron-job.org) çağırır.
   Her abone için o günün vakitlerine bakar; vakit girdiyse ya da
   hatırlatma zamanı geldiyse bildirim yollar.
   - Aynı bildirim iki kez gitmez (Redis'te gönderildi işareti).
   - Zamanlayıcı birkaç dakika gecikse bile 3 dakikalık pencerede yakalar.
   - Adres herkese açık ama zararsız: yalnızca zamanı gelmiş ve
     daha önce gitmemiş bildirimleri gönderir; 20 sn'de bir çalışır.
   ============================================================ */
const depo = require("../lib/depo");
const push = require("../lib/push");
const { gununVakitleri, iki } = require("../lib/vakit");
const { DINI, SOZ } = require("../lib/veri");

const AD = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"];
const PENCERE = 3;   // dakika
const GERI = [10, 5, 1];
const SAHUR_ONCE = 45;    // sahur hatırlatması: imsaktan kaç dakika önce
/* Ramazan günleri (oruç tutulan günler): başlangıçtan bayramın 1. gününe kadar */
const RAMAZAN = (() => {
  const l = [];
  for (const [t, ad] of DINI) if (ad.startsWith("Ramazan Başlangıcı")) {
    const b = DINI.find(([t2, ad2]) => ad2 === "Ramazan Bayramı 1. Gün" && t2 > t);
    if (b) l.push([t, b[0]]);
  }
  return l;
})();  // geri sayım bildirimleri (ezandan kaç dakika önce)
const baslikHarf = s => s.toLocaleLowerCase("tr").replace(/(^|\s)\S/g, c => c.toLocaleUpperCase("tr"));
const dakika = s => { const [h, m] = s.split(":"); return +h * 60 + +m; };

function soz(y, m, d, vakit) {
  const gunNo = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5);
  const i = (((gunNo * 6 + vakit) % SOZ.length) + SOZ.length) % SOZ.length;
  return SOZ[i];
}

function vakitMesaji(v, saat, yer, y, m, d) {
  const [, metin, kaynak] = soz(y, m, d, v);
  const giris = v === 0 ? `${yer}: İmsak vakti girdi, sabah namazı vakti başladı.`
    : v === 1 ? `${yer}: Güneş doğdu, sabah namazının vakti çıktı.`
    : `${yer}: ${AD[v]} ezanı vakti.`;
  return { baslik: `${AD[v]} vakti • ${saat}`, govde: `${giris}\n“${metin}” — ${kaynak}`, etiket: "vakit-" + v };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!depo.hazir()) return res.status(503).json({ hata: "Bildirim sunucusu henüz kurulmadı." });
  if (!(await depo.kilit("gonder_kilit", 20))) return res.status(200).json({ atlandi: true });

  const simdi = Date.now();
  const nolar = await depo.komut(["SMEMBERS", "aboneler"]) || [];
  const bellek = {};
  const isler = [];
  let bakilan = 0;

  for (let i = 0; i < nolar.length; i += 200) {
    const parca = nolar.slice(i, i + 200);
    const kayitlar = await depo.komut(["MGET", ...parca.map(n => "abone:" + n)]);
    for (let j = 0; j < parca.length; j++) {
      if (!kayitlar[j]) continue;
      let a; try { a = JSON.parse(kayitlar[j]); } catch (e) { continue; }
      bakilan++;
      const yerel = new Date(simdi + a.tz * 6e4);
      const y = yerel.getUTCFullYear(), m = yerel.getUTCMonth() + 1, d = yerel.getUTCDate();
      const tarih = `${y}-${iki(m)}-${iki(d)}`, su = yerel.getUTCHours() * 60 + yerel.getUTCMinutes();
      const yer = baslikHarf(a.il);
      const { s } = await gununVakitleri(a, y, m, d, bellek);

      for (let v = 0; v < 6; v++) {
        if (!a.vakitler[v]) continue;
        const t = dakika(s[v]), ezan = Date.UTC(y, m - 1, d, Math.floor(t / 60), t % 60) - a.tz * 6e4;
        if (su >= t && su < t + PENCERE) isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:${v}:v`, { ...vakitMesaji(v, s[v], yer, y, m, d), zaman: ezan }]);
        /* Geri sayım: 10, 5 ve 1 dk kala aynı bildirim güncellenir; vakit girince vakit bildirimi onun yerini alır */
        if (a.geri) for (const dk of GERI) {
          const z = t - dk;
          if (z >= 0 && su >= z && su < z + PENCERE && su < t)
            isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:${v}:g${dk}`, {
              baslik: `⏳ ${AD[v]} ezanına ${dk === 1 ? "1 dakikadan az" : dk + " dakika"} kaldı`,
              govde: `${yer}: ${AD[v]} ${s[v]}${dk === 1 ? " • Hazırlanın, vakit giriyor." : ""}`, etiket: "vakit-" + v, zaman: ezan,
            }]);
        }
        if (!a.geri && a.once > 0 && t - a.once >= 0 && su >= t - a.once && su < t - a.once + PENCERE)
          isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:${v}:h`, { baslik: `${AD[v]} vaktine ${a.once} dakika`, govde: `${yer}: ${AD[v]} ${s[v]}`, etiket: "hatirlatma-" + v }]);
      }
      /* Cuma: Perşembe 20:00 "yarın Cuma", Cuma 09:30 Kehf hatırlatması */
      const hg = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      if (a.cuma && hg === 4 && su >= 20 * 60 && su < 20 * 60 + PENCERE)
        isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:c1`, { baslik: "🕌 Yarın Cuma", govde: "Cuma gecenizi dua ve salavatla ihya etmeyi unutmayın.", etiket: "cuma" }]);
      if (a.cuma && hg === 5 && su >= 9 * 60 + 30 && su < 9 * 60 + 30 + PENCERE)
        isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:c2`, { baslik: "📖 Hayırlı Cumalar", govde: "Bugün Kehf Suresi'ni okudunuz mu? Açmak için dokunun.", etiket: "cuma", url: "/#kehf" }]);
      /* Ramazan: sahur hatırlatması */
      if (a.sahur && RAMAZAN.some(([b, son]) => tarih >= b && tarih < son)) {
        const z = dakika(s[0]) - SAHUR_ONCE;
        if (z >= 0 && su >= z && su < z + PENCERE)
          isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:sahur`, { baslik: "🌙 Sahur vakti", govde: `${yer}: İmsak ${s[0]} • ${SAHUR_ONCE} dakika kaldı.`, etiket: "sahur", url: "/#vakitler" }]);
      }
      if (a.kandil && su >= 9 * 60 && su < 9 * 60 + PENCERE) {
        for (const [t, ad, tur] of DINI) if (t === tarih && tur)
          isler.push([parca[j], a, `gnd:${parca[j]}:${tarih}:k:${ad}`, { baslik: ad, govde: tur === "kandil" ? `Bu gece ${ad}. Kandiliniz mübarek olsun.` : `${ad}. Bayramınız mübarek olsun.`, etiket: "kandil" }]);
      }
    }
  }

  let giden = 0, silinen = 0;
  for (let i = 0; i < isler.length; i += 20) {
    const sonuc = await Promise.all(isler.slice(i, i + 20).map(async ([no, a, anahtar, mesaj]) => {
      if (!(await depo.ilkKez(anahtar, "1", 2 * 86400))) return "zaten";
      return push.gonder(no, a.abonelik, mesaj);
    }));
    giden += sonuc.filter(x => x === "ok").length;
    silinen += sonuc.filter(x => x === "silindi").length;
  }
  res.status(200).json({ abone: bakilan, giden, silinen, saat: new Date(simdi).toISOString() });
};
