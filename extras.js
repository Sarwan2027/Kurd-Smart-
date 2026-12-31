(() => {
const en = () => document.documentElement.lang === "en";
const L = (ku, e) => en() ? e : ku;
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// ---------- Smart search ----------
const input = document.getElementById("liveSearch");
const norm = s => s.toLowerCase().normalize("NFKC").replace(/[\u064B-\u065F\u0640\u200C]/g, "").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ةھ]/g, "ه").replace(/[أإ]/g, "ا").replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15);
const types = { all: ["هەموو", "All"], video: ["ڤیدیۆ", "Videos"], book: ["پەرتووک", "Books"], quote: ["وتە", "Quotes"], post: ["ئەندامان", "Members"] };
let type = "all";
const panel = el("div", { id: "ksResults", hidden: true });
input.closest(".search-box").append(panel);
input.autocomplete = "off";
const go = node => { node.scrollIntoView({ behavior: "smooth", block: "center" }); node.classList.add("ks-flash"); setTimeout(() => node.classList.remove("ks-flash"), 2500); };
function items() {
  const list = [];
  for (const [kind, sel] of [["video", ".video-card, .short-card.is-video"], ["book", "#booksGrid .book-card"], ["post", "#ksPublish .ks-card"]])
    document.querySelectorAll(sel).forEach(c => {
      const title = c.querySelector("h3")?.textContent || c.dataset.title || "";
      list.push({ kind, title, text: title + " " + c.textContent + " " + (c.dataset.title || ""), open: () => { c.classList.remove("hidden"); go(c); } });
    });
  for (let d = 1; d <= Math.min(calcDayNumber(), storyQuotes.length); d++) {
    const q = storyQuotes[d - 1];
    list.push({ kind: "quote", title: L(q.full.ku, q.full.en), text: [q.full.ku, q.full.en, q.tag.ku, q.tag.en, d].join(" "),
      open: () => { quoteDayOffset = d - calcDayNumber(); renderQuoteStory(); go(document.querySelector(".quote-story-card")); } });
  }
  return list;
}
function search() {
  const words = norm(input.value).split(/\s+/).filter(Boolean);
  const found = items().filter(i => (type === "all" || i.kind === type) && words.every(w => norm(i.text).includes(w)));
  const chips = el("div", { className: "ks-chips" });
  for (const k in types) chips.append(el("button", { type: "button", className: k === type ? "on" : "", textContent: L(...types[k]), onclick: () => { type = k; search(); } }));
  panel.replaceChildren(chips, el("small", { textContent: found.length ? `${found.length} ${L("ئەنجام", "results")}` : L("هیچ نەدۆزرایەوە، وشەیەکی تر تاقی بکەرەوە", "Nothing found, try another word") }),
    ...found.slice(0, 8).map(i => el("button", { type: "button", className: "ks-result", textContent: `${L(...types[i.kind])}: ${i.title}`,
      onclick: () => { panel.hidden = true; input.value = ""; input.dispatchEvent(new Event("input")); panel.hidden = true; i.open(); } })));
  panel.hidden = false;
}
input.addEventListener("input", search);
input.addEventListener("focus", search);
document.addEventListener("click", e => { if (e.target.isConnected && !e.target.closest(".search-box")) panel.hidden = true; });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") panel.hidden = true;
  if (e.key === "/" && !e.target.matches("input, textarea")) { e.preventDefault(); input.scrollIntoView({ block: "center" }); input.focus(); }
});

// ---------- Quote as story image ----------
const copy = document.getElementById("copyQuote");
const shot = el("button", { type: "button", id: "ksImage" });
const label = () => shot.textContent = L("وێنەی وتە 🖼️", "Quote image 🖼️");
label(); copy.after(shot);
new MutationObserver(label).observe(document.documentElement, { attributeFilter: ["lang"] });
shot.onclick = async () => {
  const text = document.getElementById("quoteFullText").textContent;
  await document.fonts.load("64px Rabar", text);
  const c = el("canvas", { width: 1080, height: 1920 }), x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, "#0F4C81"); g.addColorStop(1, "#08213A");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.textAlign = "center"; x.direction = en() ? "ltr" : "rtl"; x.font = "64px Rabar, Arial";
  const lines = [""];
  for (const w of text.split(" ")) { const i = lines.length - 1, next = (lines[i] + " " + w).trim(); if (x.measureText(next).width > 880 && lines[i]) lines.push(w); else lines[i] = next; }
  x.fillStyle = "#fff"; lines.forEach((l, i) => x.fillText(l, 540, 960 - lines.length * 55 + i * 110));
  x.fillStyle = "#FF8C42"; x.font = "52px Rabar, Arial";
  x.fillText(document.getElementById("quoteDayLabel").textContent, 540, 360); x.fillText("Kurd Smart 🌻", 540, 1640);
  c.toBlob(async blob => {
    const file = new File([blob], "kurd-smart-quote.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    el("a", { href: URL.createObjectURL(blob), download: file.name }).click();
  });
};

// ---------- Install app + privacy link ----------
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  const b = el("button", { type: "button", id: "ksInstall", textContent: "📲 " + L("دامەزراندنی ئەپ", "Install app") });
  b.onclick = () => { e.prompt(); b.remove(); };
  document.getElementById("ksInstall")?.remove(); document.body.append(b);
});
(document.querySelector("footer") || document.body).append(el("a", { href: "privacy.html", className: "ks-privacy", textContent: "تایبەتمەندی و یاساکان | Privacy & rules" }));
})();

// Menu links in both languages, and the join button
(() => {
  const set = () => { const e = document.documentElement.lang === "en";
    for (const [id, ku, en] of [["publish", "➕ بڵاوکردنەوە", "➕ Publish"], ["feedback", "فیدباک", "Feedback"]]) {
      const a = document.querySelector(`#nav-menu a[href="#${id}"]`); if (a) a.textContent = e ? en : ku; } };
  set(); new MutationObserver(set).observe(document.documentElement, { attributeFilter: ["lang"] });
  document.querySelector('[data-i18n="communityBtn"]')?.addEventListener("click", e => {
    const b = document.getElementById("ksAccount");
    if (b && /Log in|چوونەژوورەوە/.test(b.textContent)) { e.preventDefault(); b.click(); }
  });
})();

(() => { const set = () => { for (const [k, ku, en] of [["Read","خوێندن","Read"],["Voice","ڕا","Your voice"],["Publish","بڵاوبکەوە","Publish"]]) {
  const n = document.querySelector(`[data-i18n="ksC${k}"]`); if (n) n.textContent = document.documentElement.lang === "en" ? en : ku; } };
  set(); new MutationObserver(() => setTimeout(set)).observe(document.documentElement, { attributeFilter: ["lang"] }); })();
