// Paste your two values from Supabase > Project Settings > API
const SUPABASE_URL = "https://qfirrklrlmnspxupkarx.supabase.co";
const SUPABASE_KEY = "sb_publishable_6Nxt--8CjwNGJsEMPmo_AQ_9B2cX9N0"; // the public "anon" / "publishable" key. Never the secret key.

(() => {
const T = {
 ku:{login:"چوونەژوورەوە",signup:"خۆتۆمارکردن",logout:"چوونەدەرەوە",name:"ناو",email:"ئیمەیڵ",pass:"وشەی نهێنی (٦+)",comment:"کۆمێنت",share:"بڵاوکردنەوە",send:"ناردن",fb:"فیدباک",fbph:"ڕای خۆت بنووسە",pub:"بڵاوکراوەکانی ئەندامان",title:"ناونیشان",desc:"وتە یان وەسف",url:"لینکی ڤیدیۆ (https://)",book:"پەرتووک",video:"ڤیدیۆ",quote:"وتە",wait:"نێردرا، چاوەڕێی پەسەندکردنە",approve:"پەسەندکردن",del:"سڕینەوە",pending:"چاوەڕێ",online:"ئێستا لەسەر هێڵ",today:"سەردانی ئەمڕۆ",check:"ئیمەیڵەکەت بپشکنە",copied:"لینک کۆپی کرا",open:"کردنەوە",need:"فایل یان لینک زیاد بکە",off:"بەم زووانە"},
 en:{login:"Log in",signup:"Sign up",logout:"Log out",name:"Name",email:"Email",pass:"Password (6+)",comment:"Comments",share:"Share",send:"Send",fb:"Feedback",fbph:"Write your feedback",pub:"Member posts",title:"Title",desc:"Quote or description",url:"Video link (https://)",book:"Book",video:"Video",quote:"Quote",wait:"Sent. Waiting for approval",approve:"Approve",del:"Delete",pending:"Pending",online:"Online now",today:"Visitors today",check:"Check your email",copied:"Link copied",open:"Open",need:"Add a file or a link",off:"Coming soon"}};
const t = k => T[document.documentElement.lang === "en" ? "en" : "ku"][k];
const h = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const $ = id => document.getElementById(id);
window.addEventListener("unhandledrejection", e => { if (/failed to fetch|network|load failed/i.test(String(e.reason?.message || e.reason))) e.preventDefault(); });
const sb = SUPABASE_URL && window.supabase ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
let user = null, admin = false;

const run = async q => { const { data, error, count } = await q; if (error) {
    // Connection problems (offline, wrong Supabase URL, paused project): stay quiet, the site still works without community features
    if (/failed to fetch|network|load failed/i.test(error.message || "")) { console.warn("Kurd Smart community offline:", error.message); throw error; }
    alert(error.message); throw error;
  } return count ?? data; };

const dialog = h("dialog", { className: "ks-dialog" }); document.body.append(dialog);
function authDialog(isNew = false) {
  const name = h("input", { placeholder: t("name"), required: isNew, maxLength: 40 });
  const email = h("input", { type: "email", placeholder: t("email"), required: true });
  const pass = h("input", { type: "password", placeholder: t("pass"), required: true, minLength: 6 });
  const form = h("form", {}, h("h3", { textContent: t(isNew ? "signup" : "login") }), isNew && name, email, pass,
    h("button", { className: "btn", textContent: t(isNew ? "signup" : "login") }),
    h("button", { type: "button", className: "ks-link", textContent: t(isNew ? "login" : "signup"), onclick: () => authDialog(!isNew) }),
    !isNew && h("button", { type: "button", className: "ks-link", textContent: document.documentElement.lang === "en" ? "Forgot password?" : "وشەی نهێنیت بیرچووە؟", onclick: async () => {
      if (!email.reportValidity()) return;
      await run(sb.auth.resetPasswordForEmail(email.value, { redirectTo: location.origin + location.pathname })); dialog.close(); alert(t("check")); } }),
    isNew && h("a", { href: "privacy.html", target: "_blank", textContent: "Privacy & rules | یاساکان" }),
    h("button", { type: "button", className: "ks-link", textContent: "✕", onclick: () => dialog.close() }));
  form.onsubmit = async e => {
    e.preventDefault();
    const cred = { email: email.value, password: pass.value };
    const data = await run(isNew ? sb.auth.signUp({ ...cred, options: { data: { name: name.value }, emailRedirectTo: location.origin + location.pathname } }) : sb.auth.signInWithPassword(cred));
    dialog.close(); if (!data.session) alert(t("check"));
  };
  dialog.replaceChildren(form); if (!dialog.open) dialog.showModal();
}
const need = () => user ? true : (authDialog(), false);

// Like, comment, share
function actions(item) {
  const box = h("div", { className: "ks-actions" });
  box.onclick = e => e.stopPropagation();
  const like = h("button", { type: "button" }), talk = h("button", { type: "button" }), list = h("div", { className: "ks-comments", hidden: true });
  const share = h("button", { type: "button", textContent: "↗ " + t("share"), onclick: async () => {
    if (!need()) return;
    const url = location.origin + location.pathname + "#" + item.split(":")[0] + "s";
    try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); alert(t("copied")); } } catch {}
  }});
  let mine = false;
  async function counts() {
    const n = table => run(sb.from(table).select("*", { count: "exact", head: true }).eq("item", item));
    mine = !!user && (await run(sb.from("likes").select("item").eq("item", item).eq("user_id", user.id))).length > 0;
    like.textContent = (mine ? "❤️ " : "🤍 ") + await n("likes");
    talk.textContent = "💬 " + await n("comments");
  }
  like.onclick = async () => {
    if (!need()) return; like.disabled = true;
    try { await run(mine ? sb.from("likes").delete().eq("item", item).eq("user_id", user.id) : sb.from("likes").insert({ item })); await counts(); }
    finally { like.disabled = false; }
  };
  async function comments() {
    const rows = await run(sb.from("comments").select("*, profiles(name)").eq("item", item).order("id"));
    const input = h("input", { placeholder: t("comment"), maxLength: 500, required: true });
    const form = h("form", {}, input, h("button", { textContent: t("send") }));
    form.onsubmit = async e => { e.preventDefault(); if (!need()) return; await run(sb.from("comments").insert({ item, body: input.value.trim() })); await comments(); await counts(); };
    list.replaceChildren(...rows.map(r => entry("comments", r, async () => { await comments(); await counts(); })), form);
  }
  talk.onclick = () => { list.hidden = !list.hidden; if (!list.hidden) comments(); };
  box.append(like, talk, share, list);
  counts(); return box;
}
const entry = (table, r, reload) => h("p", {}, h("b", { textContent: r.profiles.name + ": " }), r.body,
  (admin || r.user_id === user?.id) && h("button", { type: "button", className: "ks-link", textContent: t("del"), onclick: async () => { await run(sb.from(table).delete().eq("id", r.id)); reload(); } }),
  user && r.user_id !== user.id && h("button", { type: "button", className: "ks-link", textContent: "🚩", title: "Report", onclick: async e => {
    const { error } = await sb.from("reports").insert({ kind: table, ref: r.id }); if (error && error.code !== "23505") return alert(error.message); e.target.textContent = "✅"; } }));
async function reports() {
  $("ksReports")?.remove();
  if (!admin) return;
  const { data } = await sb.from("reports").select("*");
  if (!data?.length) return;
  const box = h("details", { id: "ksReports", className: "ks-card" }, h("summary", { textContent: "🚩 " + data.length }));
  for (const r of data) {
    const { data: target } = await sb.from(r.kind).select("body").eq("id", r.ref).maybeSingle();
    const done = async remove => { if (remove) await run(sb.from(r.kind).delete().eq("id", r.ref)); await run(sb.from("reports").delete().eq("id", r.id)); render(); };
    box.append(h("p", {}, target?.body ?? "—", h("button", { textContent: t("del"), onclick: () => done(true) }), h("button", { textContent: "✓ OK", onclick: () => done(false) })));
  }
  $("ksReports")?.remove(); $("ksStats").after(box);
}

function attach(parent, item) {
  parent.querySelector(":scope > .ks-actions")?.remove();
  parent.append(actions(item));
}
function decorate() {
  document.querySelectorAll(".video-card").forEach(c => attach(c, "video:" + c.dataset.videoId));
  document.querySelectorAll(".short-card[data-short-id]").forEach(c => attach(c, "short:" + c.dataset.shortId));
  document.querySelectorAll("#booksGrid .book-card").forEach(c => attach(c, "book:" + c.dataset.title));
  quoteBar();
}
function quoteBar() {
  const body = document.querySelector(".quote-story-body");
  if (body) attach(body, "quote:" + $("quoteDayBadge").textContent);
}

async function feedback() {
  const rows = await run(sb.from("feedback").select("*, profiles(name)").order("id", { ascending: false }).limit(30));
  const input = h("textarea", { placeholder: t("fbph"), maxLength: 800, required: true });
  const form = h("form", { className: "ks-form" }, input, h("button", { className: "btn", textContent: t("send") }));
  form.onsubmit = async e => { e.preventDefault(); if (!need()) return; await run(sb.from("feedback").insert({ body: input.value.trim() })); feedback(); };
  $("ksFeedback").replaceChildren(h("h2", { textContent: t("fb") }), form, ...rows.map(r => entry("feedback", r, feedback)));
}

async function posts() {
  const rows = await run(sb.from("posts").select("*, profiles(name)").order("id", { ascending: false }).limit(60));
  const kind = h("select", {}, ...["book", "video", "quote"].map(k => h("option", { value: k, textContent: t(k) })));
  const title = h("input", { placeholder: t("title"), required: true, maxLength: 120 });
  const body = h("textarea", { placeholder: t("desc"), maxLength: 1000 });
  const url = h("input", { type: "url", placeholder: t("url"), pattern: "https://.*" });
  const file = h("input", { type: "file", accept: "application/pdf" });
  const sync = () => { file.hidden = kind.value !== "book"; url.hidden = kind.value !== "video"; };
  kind.onchange = sync; sync();
  const send = h("button", { className: "btn", textContent: t("send") });
  const form = h("form", { className: "ks-form" }, kind, title, body, url, file, send);
  form.onsubmit = async e => {
    e.preventDefault(); if (!need()) return;
    const k = kind.value, row = { kind: k, title: title.value.trim(), body: body.value.trim() };
    if ((k === "book" && !file.files[0]) || (k === "video" && !url.value) || (k === "quote" && !row.body)) return alert(t("need"));
    send.disabled = true;
    try {
      if (k === "video") row.url = url.value;
      if (k === "book") { row.file_path = user.id + "/" + crypto.randomUUID() + ".pdf"; await run(sb.storage.from("books").upload(row.file_path, file.files[0])); }
      await run(sb.from("posts").insert(row)); alert(t("wait")); posts();
    } finally { send.disabled = false; }
  };
  const cards = rows.map(p => {
    const card = h("article", { className: "ks-card" }, h("small", { textContent: t(p.kind) + (p.status === "pending" ? " | " + t("pending") : "") }),
      h("h3", { textContent: p.title }), h("p", { textContent: p.body || "" }), h("small", { textContent: p.profiles.name }),
      p.url && h("a", { href: p.url, target: "_blank", rel: "noopener noreferrer nofollow", textContent: t("open") }),
      p.file_path && h("button", { type: "button", className: "ks-link", textContent: t("open"), onclick: async () => { location.href = (await run(sb.storage.from("books").createSignedUrl(p.file_path, 300))).signedUrl; } }));
    if (p.status === "approved") card.append(actions("post:" + p.id));
    if (admin) card.append(h("div", { className: "ks-actions" },
      p.status === "pending" && h("button", { textContent: "✅ " + t("approve"), onclick: async () => { await run(sb.from("posts").update({ status: "approved" }).eq("id", p.id)); posts(); } }),
      h("button", { textContent: "🗑 " + t("del"), onclick: async () => { if (!confirm(t("del") + "?")) return; if (p.file_path) await run(sb.storage.from("books").remove([p.file_path])); await run(sb.from("posts").delete().eq("id", p.id)); posts(); } })));
    return card;
  });
  $("ksPublish").replaceChildren(h("h2", { textContent: t("pub") }), form, h("div", { className: "ks-grid" }, ...cards));
}

let online = "…", today = "…";
const stats = () => $("ksStats").textContent = `🟢 ${t("online")}: ${online}   📅 ${t("today")}: ${today}`;
// Admin only: who is online (and who visited in the last 24 hours)
async function beat() {
  let box = $("ksWho");
  if (!user) return box?.remove();
  await sb.rpc("beat");
  if (!admin) return box?.remove();
  const { data } = await sb.rpc("who_online");
  if (!data) return;
  if (!box) $("ksStats").after(box = h("details", { id: "ksWho", className: "ks-card" }));
  const live = r => Date.now() - new Date(r.at) < 150000;
  box.replaceChildren(h("summary", { textContent: `👥 ${data.filter(live).length} 🟢 / ${data.length} (24h)` }),
    ...data.map(r => h("p", { textContent: `${live(r) ? "🟢" : "⚪"} ${r.name} | ${r.email} | ${new Date(r.at).toLocaleTimeString()}` })));
}
function render() {
  $("ksAccount").textContent = user ? t("logout") : t("login");
  if (!sb) { $("ksFeedback").textContent = $("ksPublish").textContent = t("off"); return; }
  stats(); reports(); beat(); decorate(); feedback(); posts();
}
$("ksAccount").onclick = () => !sb ? alert(t("off")) : user ? sb.auth.signOut() : authDialog();
new MutationObserver(render).observe(document.documentElement, { attributeFilter: ["lang"] });
if (!sb) return render();

let seen;
setInterval(beat, 60000);
sb.auth.onAuthStateChange((event, session) => setTimeout(async () => {
  if (event === "PASSWORD_RECOVERY") {
    const pass = h("input", { type: "password", minLength: 6, required: true, placeholder: t("pass") });
    const form = h("form", {}, pass, h("button", { className: "btn", textContent: "OK" }));
    form.onsubmit = async e => { e.preventDefault(); await run(sb.auth.updateUser({ password: pass.value })); dialog.close(); alert("✅"); };
    dialog.replaceChildren(form); if (!dialog.open) dialog.showModal();
  }
  const id = session?.user.id ?? null;
  if (id === seen) return; seen = id; user = session?.user ?? null;
  admin = user ? !!(await run(sb.from("profiles").select("is_admin").eq("id", id).single())).is_admin : false;
  render();
}));
new MutationObserver(quoteBar).observe($("quoteDayBadge"), { childList: true });

let vid = localStorage.getItem("ks_visitor");
if (!vid) localStorage.setItem("ks_visitor", vid = crypto.randomUUID());
run(sb.rpc("visit", { v: vid })).then(n => { today = n; stats(); });
const room = sb.channel("online", { config: { presence: { key: vid } } });
room.on("presence", { event: "sync" }, () => { online = Object.keys(room.presenceState()).length; stats(); })
  .subscribe(s => s === "SUBSCRIBED" && room.track({}));
})();