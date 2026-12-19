/* =========================================================
   QADAM — storefront logic (vanilla JS, no build step)
   Cart is stored in the browser's localStorage.
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const img = (file) => IMAGE_BASE_URL + file;
  const money = (n) => `${STORE.currency} ${n.toLocaleString("en-PK")}`;
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const page = document.body.dataset.page;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- Storage (safe) ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
  };

  /* ---------------- Cart ---------------- */
  const Cart = {
    items: store.get("qadam_cart", []),
    save() { store.set("qadam_cart", this.items); renderBadge(); },
    add(id, size, qty = 1) {
      const hit = this.items.find((i) => i.id === id && i.size === size);
      if (hit) hit.qty = Math.min(hit.qty + qty, 9); else this.items.push({ id, size, qty });
      this.save();
    },
    setQty(idx, qty) { if (qty <= 0) this.items.splice(idx, 1); else this.items[idx].qty = Math.min(qty, 9); this.save(); },
    remove(idx) { this.items.splice(idx, 1); this.save(); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((a, i) => a + i.qty, 0); },
    subtotal() { return this.items.reduce((a, i) => a + (byId(i.id)?.price || 0) * i.qty, 0); },
    shipping() { const s = this.subtotal(); return s === 0 || s >= STORE.freeShippingOver ? 0 : STORE.shippingFee; },
    total() { return this.subtotal() + this.shipping(); },
  };

  /* ---------------- Shared chrome ---------------- */
  function chrome() {
    const nav = [["shop.html", "Shop", "shop"], ["index.html#craft", "Craft", "craft"], ["index.html#story", "Story", "story"]];
    $("#site-header").outerHTML = `
      <div class="announce">Handmade in Lahore &nbsp;·&nbsp; <b>Free delivery</b> across Pakistan over ${money(STORE.freeShippingOver)}</div>
      <header class="header ${page === "home" ? "on-dark" : ""}" id="header">
        <div class="wrap header-inner">
          <nav class="nav" id="nav">${nav.map(([h, t, k]) => `<a class="link-u ${page === k ? "active" : ""}" href="${h}">${t}</a>`).join("")}</nav>
          <button class="menu-btn" id="menuBtn" aria-label="Open menu">Menu</button>
          <a class="logo" href="index.html" aria-label="Qadam home"><span class="word">QADAM</span><span class="urdu">قدم</span></a>
          <div class="header-actions">
            <a class="link-u hide-sm" href="shop.html">Collection</a>
            <button class="bag-btn" id="bagBtn" aria-label="Open bag">Bag <span class="bag-count" id="bagCount">0</span></button>
          </div>
        </div>
      </header>`;

    $("#site-footer").outerHTML = `
      <footer class="footer">
        <div class="wrap">
          <div class="footer-top">
            <div>
              <a class="logo" href="index.html"><span class="word">QADAM</span><span class="urdu">قدم</span></a>
              <p style="max-width:320px">Footwear cut, lasted and stitched by hand in the workshops of Lahore. Built for decades of steps, not seasons.</p>
            </div>
            <div><h5>Shop</h5><ul><li><a href="shop.html?c=Formal">Formal</a></li><li><a href="shop.html?c=Casual">Casual</a></li><li><a href="shop.html?c=Boots">Boots</a></li><li><a href="shop.html">All shoes</a></li></ul></div>
            <div><h5>House</h5><ul><li><a href="index.html#story">Our story</a></li><li><a href="index.html#craft">The craft</a></li><li><a href="cart.html">Your bag</a></li></ul></div>
            <div><h5>Visit</h5><ul><li>Gulberg III, Lahore</li><li>Mon – Sat · 11am – 9pm</li><li>hello@qadam.pk</li></ul></div>
          </div>
          <div class="footer-word" aria-hidden="true">QADAM</div>
          <div class="footer-bottom"><span>© ${new Date().getFullYear()} Qadam. A student cloud-computing project, deployed on AWS.</span><span>Every step, a signature.</span></div>
        </div>
      </footer>
      <div class="scrim" id="scrim"></div>
      <aside class="drawer" id="drawer" aria-label="Shopping bag">
        <div class="drawer-head"><h3>Your Bag</h3><button class="close-x" id="closeDrawer">Close ✕</button></div>
        <div class="drawer-body" id="drawerBody"></div>
        <div class="drawer-foot" id="drawerFoot"></div>
      </aside>
      <div class="toast" id="toast"></div>`;

    $("#bagBtn").addEventListener("click", openDrawer);
    $("#closeDrawer").addEventListener("click", closeDrawer);
    $("#scrim").addEventListener("click", closeDrawer);
    $("#menuBtn").addEventListener("click", () => $("#nav").classList.toggle("open"));
    document.addEventListener("keydown", (e) => e.key === "Escape" && closeDrawer());
    renderBadge(false);
  }

  function renderBadge(bump = true) {
    const el = $("#bagCount"); if (!el) return;
    el.textContent = Cart.count();
    if (bump) { el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 300); }
    if ($("#drawer")) renderDrawer();
  }

  function toast(msg) {
    const t = $("#toast"); t.innerHTML = `<i>◆</i> ${msg}`; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------------- Line items (drawer, cart, summary) ---------------- */
  function lineItem(item, idx, editable = true) {
    const p = byId(item.id); if (!p) return "";
    return `
      <div class="line-item">
        <a href="product.html?id=${p.id}"><img src="${img(p.images[0])}" alt="${esc(p.name)}"></a>
        <div>
          <h4>${esc(p.name)}</h4>
          <div class="meta">${esc(p.colour)} · EU ${item.size}${editable ? "" : ` · Qty ${item.qty}`}</div>
          ${editable ? `<div class="mini-qty"><button data-dec="${idx}" aria-label="Decrease">−</button><span>${item.qty}</span><button data-inc="${idx}" aria-label="Increase">+</button></div>
          <button class="remove" data-rm="${idx}">Remove</button>` : ""}
        </div>
        <div class="price">${money(p.price * item.qty)}</div>
      </div>`;
  }

  function bindQty(root) {
    root.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.inc) Cart.setQty(+b.dataset.inc, Cart.items[+b.dataset.inc].qty + 1);
      else if (b.dataset.dec) Cart.setQty(+b.dataset.dec, Cart.items[+b.dataset.dec].qty - 1);
      else if (b.dataset.rm) Cart.remove(+b.dataset.rm);
      else return;
      if (page === "cart") renderCartPage();
    };
  }

  function shipMeter() {
    const left = STORE.freeShippingOver - Cart.subtotal();
    const pct = Math.min(100, (Cart.subtotal() / STORE.freeShippingOver) * 100);
    return `<div class="ship-meter">${left > 0 ? `You are <b>${money(left)}</b> away from free delivery.` : "Your order ships <b>free</b> anywhere in Pakistan."}<div class="bar"><i style="width:${pct}%"></i></div></div>`;
  }

  function totals() {
    return `
      <div class="sum-row"><span>Subtotal</span><span>${money(Cart.subtotal())}</span></div>
      <div class="sum-row"><span>Delivery</span><span>${Cart.shipping() ? money(Cart.shipping()) : "Free"}</span></div>
      <div class="sum-row total"><span>Total</span><span>${money(Cart.total())}</span></div>`;
  }

  const emptyState = `<div class="empty"><div class="urdu">قدم</div><p>Your bag is waiting for its first step.</p><a class="btn btn-solid" href="shop.html">Explore the collection <span class="arrow">→</span></a></div>`;

  function renderDrawer() {
    const body = $("#drawerBody"), foot = $("#drawerFoot");
    if (!Cart.items.length) { body.innerHTML = emptyState; foot.innerHTML = ""; return; }
    body.innerHTML = Cart.items.map((it, i) => lineItem(it, i)).join("");
    foot.innerHTML = `${shipMeter()}${totals()}
      <a class="btn btn-solid btn-block" href="checkout.html">Checkout <span class="arrow">→</span></a>
      <a class="note link-u" href="cart.html" style="justify-self:center">View full bag</a>`;
    bindQty(body);
  }

  function openDrawer() { renderDrawer(); document.body.classList.add("drawer-open"); }
  function closeDrawer() { document.body.classList.remove("drawer-open"); }

  /* ---------------- Product card ---------------- */
  function card(p, i) {
    return `
      <article class="card reveal d${i % 3}">
        <div class="card-visual">
        <a href="product.html?id=${p.id}" class="card-media">
          <span class="card-tag">${esc(p.tag)}</span>
          <span class="card-no">Nº ${String(PRODUCTS.indexOf(p) + 1).padStart(2, "0")}</span>
          <img class="main" src="${img(p.images[0])}" alt="${esc(p.name)}" loading="lazy" decoding="async">
          <img class="alt" src="${img(p.images[1] || p.images[0])}" alt="" loading="lazy" decoding="async">
        </a>
        <button class="quick-add" data-quick="${p.id}">Quick view &amp; add</button>
        </div>
        <div class="card-info">
          <div><a href="product.html?id=${p.id}"><h3>${esc(p.name)}</h3></a><div class="sub">${esc(p.short)}</div></div>
          <div class="price">${money(p.price)}</div>
        </div>
      </article>`;
  }

  function bindQuick(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-quick]"); if (!b) return;
      location.href = `product.html?id=${b.dataset.quick}`;
    });
  }

  /* ---------------- Pages ---------------- */
  function homePage() {
    const grid = $("#featured");
    grid.innerHTML = PRODUCTS.slice(0, 3).map(card).join("");
    bindQuick(grid);
    const header = $("#header");
    const hero = $(".hero");
    // IntersectionObserver instead of a scroll listener: no layout work on every scroll frame
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => header.classList.toggle("on-dark", en.isIntersecting), { rootMargin: "-80px 0px 0px 0px" }).observe(hero);
    }
  }

  function shopPage() {
    const params = new URLSearchParams(location.search);
    let active = params.get("c") || "All";
    const cats = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    const filters = $("#filters"), grid = $("#grid"), count = $("#countNote");
    const draw = () => {
      filters.innerHTML = cats.map((c) => `<button class="chip ${c === active ? "active" : ""}" data-c="${c}">${c}</button>`).join("");
      const list = PRODUCTS.filter((p) => active === "All" || p.category === active);
      grid.innerHTML = list.map(card).join("");
      count.textContent = `${list.length} ${list.length === 1 ? "style" : "styles"}`;
      observe();
    };
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]"); if (!b) return;
      active = b.dataset.c; history.replaceState(null, "", active === "All" ? "shop.html" : `shop.html?c=${active}`); draw();
    });
    bindQuick(grid); draw();
  }

  function productPage() {
    const p = byId(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
    document.title = `${p.name} — Qadam`;
    let size = null, qty = 1;
    $("#pdp").innerHTML = `
      <div class="gallery">${p.images.map((f, i) => `<img src="${img(f)}" alt="${esc(p.name)} view ${i + 1}">`).join("")}</div>
      <div class="pdp-info">
        <div class="crumbs"><a href="shop.html">Shop</a> / <a href="shop.html?c=${p.category}">${p.category}</a></div>
        <span class="eyebrow">${esc(p.tag)} · ${esc(p.colour)}</span>
        <h1>${esc(p.name)}</h1>
        <div class="price">${money(p.price)}</div>
        <p class="desc">${esc(p.description)}</p>
        <div class="spec-line">${p.details.map((d) => `<span>${esc(d)}</span>`).join("")}</div>
        <div class="field-label"><span>Select size (EU)</span><a class="link-u" href="#acc-fit">Size guide</a></div>
        <div class="sizes" id="sizes">${SIZES.map((s) => `<button class="size ${p.soldOut.includes(s) ? "oos" : ""}" data-s="${s}">${s}</button>`).join("")}</div>
        <div class="size-hint" id="sizeHint"></div>
        <div class="buy-row">
          <div class="qty"><button id="qMinus" aria-label="Decrease">−</button><span id="qVal">1</span><button id="qPlus" aria-label="Increase">+</button></div>
          <button class="btn btn-solid btn-block" id="addBtn">Add to bag <span class="arrow">→</span></button>
        </div>
        <div class="accordion">
          <details class="acc-item" open><summary>Materials &amp; make</summary><p>Full-grain leather sourced from a tannery in Kasur, cut and hand-lasted in our Lahore workshop. Each pair takes around 48 hours across 200+ steps.</p></details>
          <details class="acc-item" id="acc-fit"><summary>Fit &amp; sizing</summary><p>True to size. If you are between sizes, choose the larger one for derbies and boots and the smaller one for loafers. The leather relaxes slightly over the first two weeks.</p></details>
          <details class="acc-item"><summary>Delivery &amp; returns</summary><p>Delivered in 3–5 working days across Pakistan. Free delivery over ${money(STORE.freeShippingOver)}. Exchanges within 14 days on unworn pairs.</p></details>
        </div>
      </div>`;

    $("#sizes").addEventListener("click", (e) => {
      const b = e.target.closest("[data-s]"); if (!b) return;
      $$(".size").forEach((x) => x.classList.remove("active")); b.classList.add("active");
      size = +b.dataset.s; $("#sizeHint").textContent = "";
    });
    $("#qMinus").onclick = () => { qty = Math.max(1, qty - 1); $("#qVal").textContent = qty; };
    $("#qPlus").onclick = () => { qty = Math.min(9, qty + 1); $("#qVal").textContent = qty; };
    $("#addBtn").onclick = () => {
      if (!size) { $("#sizeHint").textContent = "Please choose a size first."; return; }
      Cart.add(p.id, size, qty); toast(`${p.name} · EU ${size} added to your bag`);
      setTimeout(openDrawer, 350);
    };
    const more = $("#more");
    more.innerHTML = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 3).map(card).join("");
    bindQuick(more);
  }

  function renderCartPage() {
    const list = $("#cartList"), sum = $("#cartSummary");
    if (!Cart.items.length) { list.innerHTML = emptyState; sum.style.display = "none"; return; }
    sum.style.display = "";
    list.innerHTML = Cart.items.map((it, i) => lineItem(it, i)).join("");
    sum.innerHTML = `<h3>Summary</h3>${shipMeter()}${totals()}
      <a class="btn btn-solid btn-block" href="checkout.html">Proceed to checkout <span class="arrow">→</span></a>
      <p class="note">Taxes included · Secure simulated checkout</p>`;
    bindQty(list);
  }

  function checkoutPage() {
    if (!Cart.items.length) { location.replace("cart.html"); return; }
    $("#checkoutSummary").innerHTML = `<h3>Your order</h3>${Cart.items.map((it, i) => lineItem(it, i, false)).join("")}${totals()}`;
    const form = $("#checkoutForm");
    const rules = {
      name: (v) => v.trim().length >= 3 || "Please enter your full name.",
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Please enter a valid email.",
      phone: (v) => /^(\+92|0)3\d{2}[-\s]?\d{7}$/.test(v.trim()) || "Use a Pakistani mobile number, e.g. 0300-1234567.",
      address: (v) => v.trim().length >= 8 || "Please enter your full address.",
      city: (v) => !!v || "Please choose a city.",
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      for (const [name, rule] of Object.entries(rules)) {
        const field = form.elements[name], wrap = field.closest(".input"), res = rule(field.value);
        wrap.classList.toggle("error", res !== true);
        $(".err", wrap).textContent = res === true ? "" : res;
        if (res !== true && ok) { field.focus(); ok = false; }
      }
      if (!ok) return;
      const btn = $("#placeBtn"); btn.disabled = true; btn.innerHTML = "Placing your order…";
      const order = {
        id: "QDM-" + Date.now().toString(36).toUpperCase().slice(-6),
        date: new Date().toISOString(),
        customer: { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), city: form.elements.city.value },
        payment: form.elements.payment.value,
        items: Cart.items.slice(), subtotal: Cart.subtotal(), shipping: Cart.shipping(), total: Cart.total(),
      };
      // Simulated payment / order processing delay
      setTimeout(() => {
        store.set("qadam_last_order", order);
        Cart.clear();
        location.href = `confirmation.html?order=${order.id}`;
      }, 1200);
    });
  }

  function confirmationPage() {
    const o = store.get("qadam_last_order", null);
    if (!o) { $("#confirmWrap").innerHTML = emptyState; return; }
    const eta = new Date(o.date); eta.setDate(eta.getDate() + 4);
    $("#confName").textContent = o.customer.name.split(" ")[0];
    $("#orderCard").innerHTML = `
      <div class="order-meta">
        <div><span>Order</span><b>${esc(o.id)}</b></div>
        <div><span>Arriving by</span><b>${eta.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</b></div>
        <div><span>Payment</span><b>${o.payment === "cod" ? "Cash on delivery" : "Card (simulated)"}</b></div>
      </div>
      ${o.items.map((it, i) => lineItem(it, i, false)).join("")}
      <div style="display:grid;gap:12px;margin-top:20px">
        <div class="sum-row"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>
        <div class="sum-row"><span>Delivery to ${esc(o.customer.city)}</span><span>${o.shipping ? money(o.shipping) : "Free"}</span></div>
        <div class="sum-row total"><span>Total</span><span>${money(o.total)}</span></div>
      </div>
      <p class="note" style="margin-top:26px">A confirmation would be sent to ${esc(o.customer.email)}. This is a demo store, so no real payment was taken.</p>`;
  }

  /* ---------------- Reveal on scroll ---------------- */
  let io;
  function observe() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach((e) => e.classList.add("in")); return; }
    io = io || new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12 });
    $$(".reveal:not(.in)").forEach((e) => io.observe(e));
  }

  /* ---------------- Boot ---------------- */
  chrome();
  $$("[data-img]").forEach((el) => { el.src = img(el.dataset.img); }); // static images also follow IMAGE_BASE_URL (S3)
  ({ home: homePage, shop: shopPage, product: productPage, cart: renderCartPage, checkout: checkoutPage, confirmation: confirmationPage }[page] || (() => {}))();
  observe();
})();
