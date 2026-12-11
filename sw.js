self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
let v = {};
try { v = e.data ? e.data.json() : {}; } catch (x) { v = { govde: e.data ? e.data.text() : "" }; }
const baslik = String(v.baslik || "Namaz Vakitleri").slice(0, 80), etiket = String(v.etiket || "nv").slice(0, 40);
e.waitUntil((async () => {
try { (await self.registration.getNotifications()).forEach(n => { if (n.tag === etiket) n.close(); }); } catch (x) { }
await self.registration.showNotification(baslik, {
body: String(v.govde || "").slice(0, 400),
icon: "/icon-192.png",
badge: "/icon-192.png",
tag: etiket,
renotify: true,
timestamp: Number.isFinite(Number(v.zaman)) && Number(v.zaman) > 0 ? Number(v.zaman) : Date.now(),
vibrate: [300, 120, 300],
lang: "tr",
data: { url: typeof v.url === "string" && /^\/[#\w\-/?=&]*$/.test(v.url) ? v.url : "/" },
});
})());
});
self.addEventListener("notificationclick", e => {
e.notification.close();
e.waitUntil((async () => {
const hedef = (e.notification.data && e.notification.data.url) || "/";
const pencereler = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
for (const p of pencereler) if ("focus" in p) {
await p.focus();
if (hedef !== "/" && "navigate" in p) { try { await p.navigate(hedef); } catch (x) { } }
return;
}
return self.clients.openWindow(hedef);
})());
});
