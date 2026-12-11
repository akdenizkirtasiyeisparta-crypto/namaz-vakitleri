const IKON_RENKLI = {
kible: `<circle cx="12" cy="12" r="10.2" fill="{B}" stroke="{A}" stroke-width="1.2" stroke-dasharray="2.2 1.8"/>
<path d="M12 5.4l6.6 2.7L12 10.8 5.4 8.1z" fill="{A}" opacity=".72"/>
<path d="M5.4 8.1v8.4l6.6 2.9v-8.6z" fill="{A}"/><path d="M18.6 8.1v8.4L12 19.4v-8.6z" fill="{A}" opacity=".86"/>
<path d="M5.4 10.6l6.6 2.8 6.6-2.8" stroke="#E8B92E" stroke-width="1.5" fill="none"/>
<path d="M14.4 18.3v-2.6l1.8-.75v2.6z" fill="#E8B92E"/>`,
zikir: (() => {
let x = "";
for (let k = 0; k < 11; k++) {
const a = (-90 + 15 + k * 30) * Math.PI / 180, cx = 12 + 6.6 * Math.cos(a), cy = 10.4 + 6.6 * Math.sin(a);
x += `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="1.75" fill="${k % 2 ? "{B}" : "{A}"}" stroke="{A}" stroke-width="1"/>`;
}
return x + `<path d="M12 17v2.2" stroke="{A}" stroke-width="1.4" stroke-linecap="round"/><path d="M10.6 19.2h2.8l.7 2.6h-4.2z" fill="{A}"/>`;
})(),
imsakiye: `<rect x="3.5" y="5" width="17" height="15.5" rx="2.6" fill="{B}" stroke="{A}" stroke-width="1.6"/>
<path d="M3.5 7.6A2.6 2.6 0 0 1 6.1 5h11.8a2.6 2.6 0 0 1 2.6 2.6V10h-17z" fill="{A}"/>
<path d="M8 3v3.6M16 3v3.6" stroke="{A}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M13.6 12.6a3.4 3.4 0 1 0 2 5.6 2.7 2.7 0 1 1-2-5.6z" fill="{A}"/>`,
dini: `<path d="M14.2 3.4a8.8 8.8 0 1 0 6.4 14.4A7.2 7.2 0 0 1 14.2 3.4z" fill="{B}" stroke="{A}" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M17.6 6.2l.75 1.7 1.75.6-1.75.6-.75 1.7-.75-1.7-1.75-.6 1.75-.6z" fill="{A}"/>
<circle cx="9" cy="10" r=".9" fill="{A}"/><circle cx="8" cy="14.6" r=".7" fill="{A}"/>`,
dualar: `<path d="M11.2 20.5H7.4l-3-4.6V9.6a1.3 1.3 0 0 1 2.6 0v3.6l1.2-3a1.4 1.4 0 0 1 2.6 1l-.8 2.4 1.2 2.1z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M12.8 20.5h3.8l3-4.6V9.6a1.3 1.3 0 0 0-2.6 0v3.6l-1.2-3a1.4 1.4 0 0 0-2.6 1l.8 2.4-1.2 2.1z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M12 2.6l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="{A}"/>`,
camiler: `<path d="M6.8 20.5v-5.2a5.2 5.2 0 0 1 10.4 0v5.2z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M12 10.1V7.2" stroke="{A}" stroke-width="1.4" stroke-linecap="round"/><path d="M12.9 4.6a1.4 1.4 0 1 0 .3 2.3 1.1 1.1 0 1 1-.3-2.3z" fill="{A}"/>
<path d="M10.4 20.5v-2.6a1.6 1.6 0 0 1 3.2 0v2.6z" fill="{A}"/>
<path d="M2.8 20.5V9.5h2.6v11zM18.6 20.5V9.5h2.6v11z" fill="{A}"/><path d="M2.8 9.5l1.3-3.6 1.3 3.6zM18.6 9.5l1.3-3.6 1.3 3.6z" fill="{A}"/>
<path d="M2 20.6h20" stroke="{A}" stroke-width="1.5" stroke-linecap="round"/>`,
hatim: `<path d="M2.8 5.6C5.6 4.4 8.8 4.6 12 6.6v13.2c-3.2-2-6.4-2.2-9.2-1z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M21.2 5.6C18.4 4.4 15.2 4.6 12 6.6v13.2c3.2-2 6.4-2.2 9.2-1z" fill="{A}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M14.4 12.6l1.7 1.7 3.2-3.6" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M5 9.4h4.4M5 12.2h4.4M5 15h3" stroke="{A}" stroke-width="1.2" stroke-linecap="round"/>`,
ramazan: `<path d="M12 1.8v2" stroke="{A}" stroke-width="1.4" stroke-linecap="round"/><circle cx="12" cy="2.4" r="1" fill="none" stroke="{A}" stroke-width="1.2"/>
<path d="M8.6 4.4h6.8l1 2.2H7.6z" fill="{A}"/>
<path d="M7.6 6.6h8.8l1.4 4v6l-1.4 2.4H7.6l-1.4-2.4v-6z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M12 10.4c1.6 1.4 2 2.6 1.6 3.7a1.7 1.7 0 0 1-3.2 0c-.4-1.1 0-2.3 1.6-3.7z" fill="#E8A21A"/>
<path d="M8.4 19h7.2l-.8 2.2H9.2z" fill="{A}"/>`,
esma: `<path d="M12 2.2l2.9 2.9h4v4L21.8 12l-2.9 2.9v4h-4L12 21.8l-2.9-2.9h-4v-4L2.2 12l2.9-2.9v-4h4z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="12" cy="12" r="4.4" fill="{A}"/><path d="M12 9.6l.75 1.65 1.65.75-1.65.75L12 14.4l-.75-1.65L9.6 12l1.65-.75z" fill="#fff"/>`,
sozler: `<path d="M4 4.5h16a1.6 1.6 0 0 1 1.6 1.6v9.6a1.6 1.6 0 0 1-1.6 1.6h-8.6l-4.6 3.6v-3.6H4a1.6 1.6 0 0 1-1.6-1.6V6.1A1.6 1.6 0 0 1 4 4.5z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M7.6 13.4c-.2-2.4.6-3.8 2.4-4.4l.3.9c-.9.4-1.3 1-1.3 1.8h1.2v1.7zM13 13.4c-.2-2.4.6-3.8 2.4-4.4l.3.9c-.9.4-1.3 1-1.3 1.8h1.2v1.7z" fill="{A}"/>`,
paylas: `<path d="M8 10.6l7.6-4.2M8 13.4l7.6 4.2" stroke="{A}" stroke-width="1.8"/>
<circle cx="6.2" cy="12" r="3.1" fill="{A}"/><circle cx="17.8" cy="5.6" r="3.1" fill="{B}" stroke="{A}" stroke-width="1.6"/><circle cx="17.8" cy="18.4" r="3.1" fill="{B}" stroke="{A}" stroke-width="1.6"/>`,
vakit: `<path d="M5.5 20.5v-6.2a6.5 6.5 0 0 1 13 0v6.2z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M12 7.8V5.2" stroke="{A}" stroke-width="1.4" stroke-linecap="round"/><path d="M12.9 2.6a1.4 1.4 0 1 0 .3 2.3 1.1 1.1 0 1 1-.3-2.3z" fill="{A}"/>
<circle cx="12" cy="15.2" r="3.1" fill="none" stroke="{A}" stroke-width="1.4"/><path d="M12 13.6v1.6l1.1.7" stroke="{A}" stroke-width="1.3" stroke-linecap="round"/>
<path d="M3 20.6h18" stroke="{A}" stroke-width="1.5" stroke-linecap="round"/>`,
yaprak: `<path d="M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v15.5H3.5V5A1.5 1.5 0 0 1 5 3.5z" fill="{B}" stroke="{A}" stroke-width="1.5"/>
<path d="M3.5 5A1.5 1.5 0 0 1 5 3.5h14A1.5 1.5 0 0 1 20.5 5v3h-17z" fill="{A}"/>
<text x="12" y="17.6" text-anchor="middle" font-size="8.5" font-weight="800" fill="{A}" font-family="Inter,Arial,sans-serif">{G}</text>`,
ayar: `<path d="M10.3 2.6h3.4l.5 2.5 1.6.9 2.4-.8 1.7 2.9-1.9 1.7v1.9l1.9 1.7-1.7 2.9-2.4-.8-1.6.9-.5 2.5h-3.4l-.5-2.5-1.6-.9-2.4.8-1.7-2.9 1.9-1.7V11l-1.9-1.7 1.7-2.9 2.4.8 1.6-.9z" fill="{B}" stroke="{A}" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="12" cy="12" r="3.1" fill="{A}"/>`,
};
function renkliIkon(ad, ana, acik, boy = 28) {
const g = IKON_RENKLI[ad];
if (!g) return ikon(ad, ana, boy - 4);
return `<svg width="${boy}" height="${boy}" viewBox="0 0 24 24" aria-hidden="true">${g.replace(/\{A\}/g, ana).replace(/\{B\}/g, acik).replace("{G}", new Date().getDate())}</svg>`;
}
function altMenuIkonlari() {
document.querySelectorAll("nav.alt .nik").forEach(s => {
s.innerHTML = s.dataset.ikon === "vakit" ? renkliIkon("vakit", "#E8C46A", "#24396b", 34) : renkliIkon(s.dataset.ikon, s.dataset.renk || "#555", "#fff", 26);
});
}
