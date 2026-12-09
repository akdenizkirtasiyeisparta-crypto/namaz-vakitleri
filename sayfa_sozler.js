SAYFA.sozler = {
sekme: "vakitler",
konumGerekli: false,
tur: "",
ciz() {
const bugun = gunBasi(new Date());
const bugunku = AD.map((a, i) => [a, sozSec(bugun, i)]);
const filtre = [["", "Hepsi"], ["ayet", "Ayetler"], ["hadis", "Hadisler"], ["soz", "Yunus Emre"]];
const l = SOZ.map((s, i) => [i, ...s]).filter(s => !this.tur || s[1] === this.tur);
return sayfaBasligi("Sözler", `${SOZ.length} söz • her vakitte bir tane`, true)
+ kart("Bugünün sözleri", `<ul class="sozliste">${bugunku.map(([a, s]) => `<li><div class="kb" style="margin:0 0 2px">${a} • ${TUR_ADI[s.tur]}</div>“${esc(s.metin)}”<div class="r"><span class="kucukyazi">— ${esc(s.kaynak)}</span><button class="bag" data-soz="${s.i}">Paylaş ›</button></div></li>`).join("")}</ul>`)
+ `<section class="kart"><div class="cipsec">${filtre.map(([k, a]) => `<button class="secim ${k === this.tur ? "on" : ""}" data-tur="${k}">${a}</button>`).join("")}</div></section>`
+ kart(`Tüm sözler (${l.length})`, `<ul class="sozliste">${l.map(([i, t, m, k]) => `<li><div class="kb" style="margin:0 0 2px">${TUR_ADI[t]}</div>“${esc(m)}”<div class="r"><span class="kucukyazi">— ${esc(k)}</span><button class="bag" data-soz="${i}">Paylaş ›</button></div></li>`).join("")}</ul>
<div class="kucukyazi">Ayet ve hadis metinleri sade Türkçe açıklamadır; hoca kontrolünden geçirilecektir.</div>`);
},
sonra() {
document.querySelectorAll("[data-tur]").forEach(b => b.onclick = () => { this.tur = b.dataset.tur; YONLENDIR.yenile(); });
document.querySelectorAll("[data-soz]").forEach(b => b.onclick = async () => { const s = SOZ[+b.dataset.soz]; bildir(await paylas(`“${s[1]}”\n— ${s[2]}`)); });
},
};
