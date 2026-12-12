/* Shawarma Beirut demo: language, cart, branch, WhatsApp order, motion. */
(function () {
  const D = window.SB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("sb_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sb_" + k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------- language ---------- */
  const T = {
    en: {
      nav_home: "Home", nav_menu: "Menu", nav_order: "Order", nav_table: "Table menu",
      order_wa: "Order on WhatsApp", see_menu: "See the menu", add: "Add", added: "Added",
      cart: "Your order", cart_empty: "Your order is empty. Pick something hot.",
      total: "Total", items: "items", checkout: "Review & send", clear: "Clear",
      open_now: "Open now", closed_now: "Closed now", opens_at: "Opens at",
      price_tbc: "price to confirm", from_spit: "Fresh off the spit",
      delivery: "Delivery", pickup: "Pickup", branch: "Branch",
      name: "Your name", phone: "Phone", area: "Area", address: "Address / building / floor", notes: "Notes (no pickles, extra toum…)",
      send_wa: "Send order on WhatsApp", need_name: "Add your name and phone so the branch can call you.",
      cod: "Cash on delivery", fee_tbc: "Delivery fee confirmed by the branch",
      table: "Table", table_send: "Send to the counter", table_hint: "Order from your table. We bring it to you.",
      call: "Call", map: "Map", follow: "Follow",
      wa_hi: "Hi Shawarma Beirut, I'd like to order:", wa_total: "Total", wa_mode: "Order type", wa_branch: "Branch",
      wa_name: "Name", wa_phone: "Phone", wa_area: "Area", wa_address: "Address", wa_notes: "Notes", wa_table: "Table",
      wa_quick: "Hi Shawarma Beirut, I'd like to order.",
      added_to: "Added to your order", view_order: "View order", go_checkout: "Checkout", qty: "Qty", item: "item",
    },
    ar: {
      nav_home: "الرئيسية", nav_menu: "المنيو", nav_order: "اطلب", nav_table: "منيو الطاولة",
      order_wa: "اطلب عالواتساب", see_menu: "شوف المنيو", add: "زيد", added: "انزاد",
      cart: "طلبك", cart_empty: "طلبك فاضي. اختار شي سخن.",
      total: "المجموع", items: "أصناف", checkout: "راجع وابعت", clear: "امسح",
      open_now: "فاتحين هلق", closed_now: "مسكرين هلق", opens_at: "منفتح الساعة",
      price_tbc: "السعر للتأكيد", from_spit: "طازة عن السيخ",
      delivery: "توصيل", pickup: "استلام", branch: "الفرع",
      name: "اسمك", phone: "رقم التلفون", area: "المنطقة", address: "العنوان / البناية / الطابق", notes: "ملاحظات (بلا كبيس، توم زيادة…)",
      send_wa: "ابعت الطلب عالواتساب", need_name: "زيد اسمك ورقمك لحتى الفرع يتصل فيك.",
      cod: "الدفع عند الاستلام", fee_tbc: "رسم التوصيل بيأكده الفرع",
      table: "طاولة", table_send: "ابعت عالكاونتر", table_hint: "اطلب من طاولتك ومنجبلك ياه.",
      call: "اتصل", map: "الخريطة", follow: "تابعنا",
      wa_hi: "مرحبا شاورما بيروت، بدي اطلب:", wa_total: "المجموع", wa_mode: "نوع الطلب", wa_branch: "الفرع",
      wa_name: "الاسم", wa_phone: "التلفون", wa_area: "المنطقة", wa_address: "العنوان", wa_notes: "ملاحظات", wa_table: "طاولة",
      wa_quick: "مرحبا شاورما بيروت، بدي اطلب.",
      added_to: "انزاد عطلبك", view_order: "شوف الطلب", go_checkout: "كمّل الطلب", qty: "العدد", item: "صنف",
    },
  };
  let lang = store.get("lang", "en");
  const t = (k) => (T[lang] && T[lang][k]) || T.en[k] || k;
  const L = (o) => (o && (o[lang] || o.en)) || "";

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-en]").forEach((el) => {
      const v = el.getAttribute("data-" + lang) || el.getAttribute("data-en");
      if (el.hasAttribute("data-html")) el.innerHTML = v; else el.textContent = v;
    });
    $$("[data-t]").forEach((el) => (el.textContent = t(el.getAttribute("data-t"))));
    $$("[data-ph]").forEach((el) => (el.placeholder = t(el.getAttribute("data-ph"))));
    $$(".lang-btn").forEach((b) => (b.textContent = lang === "en" ? "عربي" : "EN"));
    render();
  }
  function toggleLang() { lang = lang === "en" ? "ar" : "en"; store.set("lang", lang); applyLang(); }

  /* ---------- branch / mode ---------- */
  let branchId = store.get("branch", D.branches[0].id);
  const sel = {}; // chosen option per item card
  let mode = store.get("mode", "delivery");
  const branch = () => D.branches.find((b) => b.id === branchId) || D.branches[0];

  /* ---------- hours ---------- */
  function beirutNow() {
    const s = new Date().toLocaleString("en-US", { timeZone: "Asia/Beirut", hour12: false, weekday: "short", hour: "2-digit", minute: "2-digit" });
    const m = s.match(/(\w+),?\s+(\d+):(\d+)/);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return { day: m ? days.indexOf(m[1]) : 0, h: m ? (+m[2] % 24) + (+m[3]) / 60 : 12 };
  }
  function isOpen() {
    if (D.closedToday) return false;
    const n = beirutNow(), H = branch().hours;
    return H.close > H.open ? n.h >= H.open && n.h < H.close : n.h >= H.open || n.h < H.close;
  }

  const fmtH = (h) => { const hh = h % 24; return lang === "ar" ? hh + ":00" : ((hh % 12) || 12) + (hh < 12 ? " AM" : " PM"); };
  const formVals = () => { const f = $("#order-form"); return f ? Object.fromEntries(new FormData(f).entries()) : {}; };

  /* ---------- cart ---------- */
  let cart = store.get("cart", {});
  let table = new URLSearchParams(location.search).get("t") || store.get("table", "");
  const item = (key) => D.menu.find((m) => m.id === String(key).split(":")[0]);
  const optOf = (key) => { const it = item(key), o = String(key).split(":")[1]; return it && it.opts ? it.opts[+o || 0] : null; };
  const priceOf = (key) => { const o = optOf(key); return o ? o.price : (item(key) || {}).price ?? null; };
  const nameOf = (key) => { const it = item(key), o = optOf(key); return it ? it[lang][0] + (o ? " · " + o[lang] : "") : ""; };
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const priced = () => Object.keys(cart).every((k) => priceOf(k) != null);
  const total = () => Object.entries(cart).reduce((s, [k, q]) => s + (priceOf(k) || 0) * q, 0);
  // drop cart keys that no longer exist
  Object.keys(cart).forEach((k) => { if (!item(k)) delete cart[k]; });
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
  function setQty(id, q) {
    if (q <= 0) delete cart[id]; else cart[id] = q;
    store.set("cart", cart); render();
  }
  function add(id) {
    const base = id, it = item(id);
    if (it && it.soldout) return;
    if (it && it.opts) id = id + ":" + (sel[id] || 0);
    setQty(id, (cart[id] || 0) + 1);
    // cards re-render on every change, so animate the fresh buttons
    $$(`[data-add="${base}"]`).forEach((btn) => {
      btn.classList.add("pop");
      const s = btn.querySelector("span");
      if (s) s.textContent = t("added");
      setTimeout(() => { btn.classList.remove("pop"); if (s) s.textContent = t("add"); }, 1200);
    });
    $$(".cart-fab, [data-cartbar]").forEach((el) => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); });
    showToast(id);
  }
  const itemsWord = (n) => n + " " + (n === 1 ? t("item") : t("items"));
  const totalTxt = () => (priced() ? money(total()) : t("price_tbc"));
  let toastT;
  function hideToast() { const el = $("[data-toast]"); if (el) el.classList.remove("on"); clearTimeout(toastT); }
  function showToast(key) {
    const el = $("[data-toast]"), it = item(key);
    if (!el || !it) return;
    const q = cart[key] || 0, p = priceOf(key);
    el.innerHTML = `<div class="t-top"><img src="${it.img || "img/logo.png"}" class="${it.img ? "" : "ph"}" alt="">
      <div class="t-body"><p class="t-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t("added_to")}</p>
      <b>${nameOf(key)}</b><small>${t("qty")} ${q}${p != null ? " · " + money(p * q) : ""}</small></div>
      <button class="t-x" data-toast-x aria-label="Close">×</button></div>
      <div class="t-sum"><span>${itemsWord(count())}</span><span>${t("total")} <b>${totalTxt()}</b></span></div>
      <div class="t-btns"><button class="btn btn-ghost" data-open-cart>${t("view_order")}</button><a class="btn btn-wa" href="order.html">${t("go_checkout")}</a></div>`;
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(hideToast, 5000);
  }
  // keep it up while the pointer is on it
  document.addEventListener("mouseover", (e) => { if (e.target.closest && e.target.closest("[data-toast]")) clearTimeout(toastT); });
  document.addEventListener("mouseout", (e) => { if (e.target.closest && e.target.closest("[data-toast]") && $("[data-toast].on")) { clearTimeout(toastT); toastT = setTimeout(hideToast, 2500); } });
  window.SBtoast = { hide: hideToast };

  function waLink(text) { return "https://wa.me/" + (branch().wa || D.wa) + "?text=" + encodeURIComponent(text); }
  function buildMessage(f) {
    const lines = [t("wa_hi"), ""];
    Object.entries(cart).forEach(([k, q]) => {
      if (!item(k)) return; const p = priceOf(k);
      lines.push(`${q} x ${nameOf(k)}` + (p != null ? ` (${money(p * q)})` : ""));
    });
    lines.push("");
    if (priced() && count()) lines.push(`${t("wa_total")}: ${money(total())}`);
    if (f.table) {
      lines.push(`${t("wa_branch")}: ${L(branch().name)}`);
      lines.push(`${t("wa_table")}: ${f.table}`);
    } else {
      lines.push(`${t("wa_branch")}: ${L(branch().name)}`);
      lines.push(`${t("wa_mode")}: ${t(mode)}`);
      if (f.name) lines.push(`${t("wa_name")}: ${f.name}`);
      if (f.phone) lines.push(`${t("wa_phone")}: ${f.phone}`);
      if (mode === "delivery") {
        if (f.area) lines.push(`${t("wa_area")}: ${f.area}`);
        if (f.address) lines.push(`${t("wa_address")}: ${f.address}`);
      }
    }
    if (f.notes) lines.push(`${t("wa_notes")}: ${f.notes}`);
    return lines.join("\n");
  }
  window.SBbuildMessage = buildMessage; // for tests

  /* ---------- rendering ---------- */
  let painted = false; // after the first paint, redrawn cards show at once (no fade on every add)
  const RV = () => (painted ? "reveal in" : "reveal");
  function cardHTML(it, big) {
    const n = it[lang];
    const s = it.opts && sel[it.id] < it.opts.length ? sel[it.id] : 0, p = it.opts ? it.opts[s].price : it.price;
    const price = p != null ? money(p) : `<em title="${t("price_tbc")}">$ —*</em>`;
    const opts = it.opts ? `<div class="opts" role="radiogroup">${it.opts.map((o, i) => `<button role="radio" aria-checked="${i === s}" class="${i === s ? "on" : ""}" data-opt="${it.id}:${i}">${o[lang]}</button>`).join("")}</div>` : "";
    const img = it.img ? `<div class="card-img"><img src="${it.img}" alt="${n[0]}" loading="lazy" onerror="this.parentNode.classList.add('noimg');this.remove()"></div>` : `<div class="card-img noimg"><img src="img/logo.png" alt="" class="ph-logo"></div>`;
    return `<article class="card ${big ? "card-big" : ""} ${it.soldout ? "so" : ""} ${RV()}" data-id="${it.id}">
      ${img}
      <div class="card-body">
        <h3>${n[0]}</h3><p>${n[1]}</p>${opts}
        <div class="card-foot"><b class="price">${price}</b>
        ${it.soldout ? `<span class="soldout">${lang === "ar" ? "خلصت" : "Sold out"}</span>` : `<button class="add" data-add="${it.id}" aria-label="${t("add")} ${n[0]}"><i>+</i><span>${t("add")}</span></button>`}</div>
      </div></article>`;
  }
  function render() {
    // best sellers
    const best = $("#best");
    if (best) best.innerHTML = D.menu.filter((m) => m.best).map((m) => cardHTML(m, true)).join("");
    // full menu by category
    const menu = $("#menu-list");
    if (menu) {
      menu.innerHTML = D.categories.map((c) => {
        const items = D.menu.filter((m) => m.cat === c.id);
        if (!items.length) return "";
        return `<section class="cat" id="cat-${c.id}"><h2 class="cat-title ${RV()}"><span>${L(c)}</span><small>${items.length}</small></h2>
          <div class="grid">${items.map((m) => cardHTML(m)).join("")}</div></section>`;
      }).join("");
    }
    const tabs = $("#cat-tabs");
    if (tabs) tabs.innerHTML = D.categories.filter((c) => D.menu.some((m) => m.cat === c.id)).map((c, i) => `<a href="#cat-${c.id}" class="${i ? "" : "on"}">${L(c)}</a>`).join("");
    // table menu (compact rows)
    const tm = $("#table-list");
    if (tm) {
      const pr = (p) => (p != null ? money(p) : "$ —*");
      tm.innerHTML = D.categories.filter((c) => D.menu.some((m) => m.cat === c.id)).map((c) => `<section class="tcat ${RV()}"><h2>${L(c)}</h2>` + D.menu.filter((m) => m.cat === c.id).map((m) => `
        <div class="trow ${m.soldout ? "so" : ""}"><div class="tname"><b>${m[lang][0]}${m.soldout ? ` <em class="sotag">${lang === "ar" ? "خلصت" : "Sold out"}</em>` : ""}</b><small>${m[lang][1]}</small></div>
        ${m.opts ? `<ul class="tprices">${m.opts.map((o) => `<li><span>${o[lang]}</span><b>${pr(o.price)}</b></li>`).join("")}</ul>` : `<b class="tprice">${pr(m.price)}</b>`}</div>`).join("") + `</section>`).join("");
    }
    // branches
    $$("[data-branches]").forEach((wrap) => {
      wrap.innerHTML = D.branches.map((b) => `<button class="branch ${b.id === branchId ? "on" : ""}" data-branch="${b.id}">
        <b>${L(b.name)}</b><small>${L(b.area)}</small></button>`).join("");
    });
    $$("[data-modes]").forEach((wrap) => {
      wrap.innerHTML = ["delivery", "pickup"].map((m) => `<button class="mode ${m === mode ? "on" : ""}" data-mode="${m}">${t(m)}</button>`).join("");
    });
    $$(".delivery-only").forEach((el) => (el.hidden = mode !== "delivery"));
    // status
    const open = isOpen();
    $$("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", open);
      el.innerHTML = `<i></i>${open ? t("open_now") : t("closed_now") + " · " + t("opens_at") + " " + fmtH(branch().hours.open)}`;
    });
    // contact links
    $$("[data-call]").forEach((a) => (a.href = "tel:+961" + D.phone.replace(/\D/g, "")));
    $$("[data-hours]").forEach((el) => (el.textContent = fmtH(branch().hours.open) + " – " + fmtH(branch().hours.close) + (branch().hours.confirmed ? "" : " *")));
    $$("[data-branch-name]").forEach((el) => (el.textContent = L(branch().name) + ", " + L(branch().area)));
    $$("[data-mapl]").forEach((a) => (a.href = branch().map));
    $$("[data-wa]").forEach((a) => (a.href = waLink(t("wa_quick"))));
    // cart
    const n = count();
    $$("[data-count]").forEach((el) => { el.textContent = n; el.hidden = !n; });
    $$("[data-total]").forEach((el) => (el.textContent = n ? (priced() ? money(total()) : t("price_tbc")) : "—"));
    const lines = $$("[data-lines]");
    lines.forEach((wrap) => {
      wrap.innerHTML = n ? Object.entries(cart).map(([k, q]) => {
        if (!item(k)) return ""; const p = priceOf(k);
        return `<div class="line"><span>${nameOf(k)}</span><div class="stepper"><button data-dec="${k}">−</button><output>${q}</output><button data-inc="${k}">+</button></div>
          <b>${p != null ? money(p * q) : "—*"}</b></div>`;
      }).join("") : `<p class="empty">${t("cart_empty")}</p>`;
    });
    $$("[data-need-cart]").forEach((b) => (b.disabled = !n));
    $$("[data-cartbar]").forEach((bar) => {
      bar.innerHTML = `<span class="cb-n">${n}</span><span class="cb-l">${t("view_order")}<small>${itemsWord(n)}</small></span><b>${n ? totalTxt() : ""}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
      bar.hidden = !n;
    });
    document.body.classList.toggle("has-bar", !!(n && $("[data-cartbar]")));
    const tl = $("#table-no"); if (tl) { tl.textContent = table; $("#table-tag").hidden = !table; }
    if (window.SBsync) window.SBsync();
    observe();
    painted = true;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]"); if (a) return add(a.dataset.add);
    if (e.target.closest("[data-toast-x]")) return hideToast();
    const op = e.target.closest("[data-opt]"); if (op) { const [id, i] = op.dataset.opt.split(":"); sel[id] = +i; return render(); }
    const inc = e.target.closest("[data-inc]"); if (inc) return setQty(inc.dataset.inc, (cart[inc.dataset.inc] || 0) + 1);
    const dec = e.target.closest("[data-dec]"); if (dec) return setQty(dec.dataset.dec, (cart[dec.dataset.dec] || 0) - 1);
    const br = e.target.closest("[data-branch]"); if (br) { branchId = br.dataset.branch; store.set("branch", branchId); return render(); }
    const md = e.target.closest("[data-mode]"); if (md) { mode = md.dataset.mode; store.set("mode", mode); return render(); }
    if (e.target.closest(".lang-btn")) return toggleLang();
    if (e.target.closest("[data-open-cart]")) { hideToast(); document.body.classList.add("drawer-on"); return; }
    if (e.target.closest("[data-close-cart]")) { document.body.classList.remove("drawer-on"); return; }
    if (e.target.closest("[data-clear]")) { cart = {}; store.set("cart", cart); return render(); }
    const bg = e.target.closest(".burger");
    if (bg) { const on = document.body.classList.toggle("nav-on"); bg.setAttribute("aria-expanded", on); bg.setAttribute("aria-label", on ? "Close menu" : "Open menu"); return; }
    if (e.target.closest(".mnav a")) document.body.classList.remove("nav-on");
  });

  // order form -> WhatsApp (real links, so they open from any viewer)
  const form = $("#order-form");
  function syncLinks() {
    const so = $("#send-order");
    if (so) so.href = count() ? waLink(buildMessage(formVals())) : "#";
    const ts = $("#table-send");
    if (ts) ts.href = count() ? waLink(buildMessage({ table: table || "?", notes: ($("#table-notes") || {}).value || "" })) : "#";
    const pv = $("#wa-preview"); if (pv) pv.textContent = count() ? buildMessage(formVals()) : "";
  }
  window.SBsync = syncLinks;
  window.addEventListener("lv:data", () => { Object.keys(cart).forEach((k) => { if (!item(k)) delete cart[k]; }); render(); });
  document.addEventListener("click", (e) => {
    const so = e.target.closest("#send-order");
    if (so) {
      const f = formVals(), msg = $("#form-msg");
      if (!count()) { e.preventDefault(); msg.textContent = t("cart_empty"); return; }
      if (!f.name || !f.phone) { e.preventDefault(); msg.textContent = t("need_name"); return; }
      msg.textContent = "";
      store.set("me", { name: f.name, phone: f.phone, area: f.area, address: f.address });
      syncLinks();
    }
    const ts = e.target.closest("#table-send");
    if (ts) { if (!count()) return e.preventDefault(); if (table) store.set("table", table); syncLinks(); }
  });
  if (form) form.addEventListener("submit", (e) => { e.preventDefault(); const so = $("#send-order"); so && so.click(); });
  if (form) form.addEventListener("input", syncLinks);
  const tn = $("#table-notes"); if (tn) tn.addEventListener("input", syncLinks);
  if (form) { const me = store.get("me", {}); ["name", "phone", "area", "address"].forEach((k) => { if (me[k] && form.elements[k]) form.elements[k].value = me[k]; }); }

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { document.body.classList.remove("nav-on", "drawer-on"); hideToast(); } });

  /* ---------- motion ---------- */
  let io;
  function observe() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach((el) => el.classList.add("in")); return; }
    io = io || new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal:not(.in)").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
  }
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // spit progress: the skewer line fills as you scroll through the steps
  const spit = $(".spit");
  function onScroll() {
    const y = window.scrollY;
    document.body.classList.toggle("scrolled", y > 40);
    if (spit) {
      const r = spit.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / (r.height)));
      spit.style.setProperty("--p", p.toFixed(3));
      $$(".step", spit).forEach((s) => { const sr = s.getBoundingClientRect(); s.classList.toggle("lit", sr.top < vh * 0.62); });
    }
    if (!reduce) $$("[data-speed]").forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) * -parseFloat(el.dataset.speed)).toFixed(1)}px, 0)`;
    });
    // category tabs highlight
    const tabs = $$("#cat-tabs a");
    if (tabs.length) {
      let cur = tabs[0];
      tabs.forEach((a) => { const s = $(a.getAttribute("href")); if (s && s.getBoundingClientRect().top < 160) cur = a; });
      tabs.forEach((a) => a.classList.toggle("on", a === cur));
    }
  }
  addEventListener("scroll", onScroll, { passive: true });

  // intro: plays once per session
  function intro() {
    const el = $(".intro");
    if (!el) return document.body.classList.add("ready");
    if (reduce || sessionStorage.getItem("sb_intro")) { el.remove(); document.body.classList.add("ready"); return; }
    sessionStorage.setItem("sb_intro", "1");
    let done = false;
    const finish = () => { if (done) return; done = true; el.classList.add("out"); document.body.classList.add("ready"); setTimeout(() => el.remove(), 700); };
    setTimeout(finish, 1250);
    setTimeout(finish, 2500);
  }

  document.addEventListener("DOMContentLoaded", () => { applyLang(); intro(); onScroll(); });
  if (document.readyState !== "loading") { applyLang(); intro(); onScroll(); }
})();

/* Hide the floating WhatsApp button while the hero (which has its own order button) is on screen */
(function () {
  var h = document.querySelector("[data-hero]");
  if (!h || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (e) {
    document.body.classList.toggle("hero-on", e[0].intersectionRatio > 0.35);
  }, { threshold: [0, 0.35, 0.6, 1] }).observe(h);
})();
