SAYFA.esma = {
sekme: "vakitler",
konumGerekli: false,
ara: "",
ciz() {
return sayfaBasligi("Esmaül Hüsna", "Allah'ın 99 güzel ismi", true)
+ `<section class="kart"><label class="kucukyazi" for="esmaAra">İsim ya da anlam ara</label>
<input class="giris" id="esmaAra" type="search" autocomplete="off" placeholder="ör. Rahmân, merhamet" value="${esc(this.ara)}"></section>
<section class="kart"><ol class="esma" id="esmaListe"></ol><div class="kucukyazi gizli" id="esmaBos">Aramanıza uyan isim bulunamadı.</div></section>`;
},
doldur() {
const sade = s => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’-]/g, "");
const q = sade(this.ara.trim());
const l = ESMA.map((e, i) => [i + 1, e[0], e[1]]).filter(([, a, b]) => !q || sade(a).includes(q) || sade(b).includes(q));
$("esmaListe").innerHTML = l.map(([n, a, b]) => `<li><span class="no tab">${n}</span><div><b>${esc(a)}</b><span>${esc(b)}</span></div></li>`).join("");
$("esmaBos").classList.toggle("gizli", l.length > 0);
},
sonra() {
this.doldur();
$("esmaAra").oninput = e => { this.ara = e.target.value; this.doldur(); };
},
};
