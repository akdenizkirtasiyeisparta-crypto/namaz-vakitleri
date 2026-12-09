SAYFA.ayarlar = {
konumGerekli: false,
ciz() {
const y = DURUM.yer;
return sayfaBasligi("Ayarlar", "Konum ve uygulama bilgileri", false)
+ kart("Konum", `${y ? `<div class="kutu" style="margin-bottom:10px">Seçili konum<b>${esc(y.ad)}</b>${y.gps ? `GPS • ${y.lat.toFixed(3)}, ${y.lng.toFixed(3)}` : "İl merkezi"}</div>` : ""}
<button class="dug" id="ayarKonum">📍 Konumu değiştir</button>
<div class="kucukyazi" style="margin-top:8px">Konumunuz yalnızca bu cihazda vakitleri ve kıbleyi hesaplamak için kullanılır, hiçbir yere gönderilmez.</div>`)
+ kart("Vakit verisi", `<p class="duz">${y ? esc(DURUM.kaynak || "Yükleniyor…") : "Önce konum seçin."}</p>
<div class="kucukyazi">Diyanet'in vakitlerine ulaşılabilirse onlar gösterilir; ulaşılamazsa vakitler Diyanet'in yöntemiyle bu cihazda hesaplanır (resmi vakitlerden en fazla 1-2 dk fark).</div>`)
+ BILDIRIM.kart()
+ kart("Kayıtlı veriler", `<p class="duz">Konum, zikir sayıları, bildirim tercihleri ve indirilen vakitler bu tarayıcıda saklanır.</p>
<button class="dug ikinci" id="ayarSil">Hepsini sil</button>
<div class="onay gizli" id="silOnay"><b>Bütün kayıtlar silinsin mi?</b><div class="kucukyazi">Konum, zikir sayıları ve vakit önbelleği silinir, bildirimler kapanır. Geri alınamaz.</div>
<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button class="dug ikinci" id="silHayir">Vazgeç</button><button class="dug kirmizi" id="silEvet">Sil</button></div></div>`)
+ kart("Hakkında", `<p class="duz">Namaz Vakitleri • web deneme sürümü 1.1</p>
<div class="kucukyazi">Yazı boyutu telefonunuzun ya da tarayıcınızın yazı boyutu ayarına uyar. Ana ekrana eklemek için tarayıcı menüsünden “Ana ekrana ekle”yi seçebilirsiniz.</div>`);
},
sonra() {
$("ayarKonum").onclick = () => konumPenceresi(true);
BILDIRIM.bagla();
$("ayarSil").onclick = () => $("silOnay").classList.remove("gizli");
$("silHayir").onclick = () => $("silOnay").classList.add("gizli");
$("silEvet").onclick = async () => {
if (BILDIRIM.durum() === "acik") await BILDIRIM.kapat();
try { Object.keys(localStorage).filter(k => k.startsWith("nv_")).forEach(k => localStorage.removeItem(k)); } catch (e) { }
DURUM.yer = null; DURUM.resmi = null; DURUM.kaynak = ""; SAYFA.zikir.v = null;
bildir("Kayıtlar silindi"); YONLENDIR.git("vakitler");
};
},
};
