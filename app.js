const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const rs = n => "₹" + n.toLocaleString("en-IN");
let user = load("user", null), cart = load("cart", {}), current = null;

$("hn").textContent = SHOP.name; $("hs").textContent = SHOP.sub;
$("ha").textContent = `${SHOP.address} | ${SHOP.owner} | 📞 ${SHOP.mobile}`;

function renderLogin() {
  if (user) {
    $("login").innerHTML = `<div class="row"><b>👤 ${esc(user.name)} (${esc(user.mobile)})</b><button id="out">Logout</button></div>`;
    $("out").onclick = () => { user = null; cart = {}; save("user", null); save("cart", {}); $("bill").innerHTML = ""; $("shop").hidden = false; render(); };
  } else {
    $("login").innerHTML = `<b>Login</b><input id="n" placeholder="Aapka naam" maxlength="50">
      <input id="m" inputmode="numeric" placeholder="WhatsApp mobile number (10 digit)" maxlength="10"><button id="in">Login</button>`;
    $("in").onclick = () => {
      const name = $("n").value.trim(), mobile = $("m").value.trim();
      if (!name || !/^[6-9]\d{9}$/.test(mobile)) return alert("Naam aur sahi 10 digit mobile number daalein");
      user = { name, mobile }; save("user", user); render();
    };
  }
}
function change(id, qty) {
  qty = Math.max(0, Math.min(9999, Math.floor(qty) || 0));
  if (qty) cart[id] = qty; else delete cart[id];
  save("cart", cart); renderList(); renderCart();
}
const items = () => PRODUCTS.filter(p => cart[p.id]).map(p => ({ name: p.name, price: p.price, qty: cart[p.id], amount: p.price * cart[p.id] }));
const sum = list => list.reduce((t, i) => t + i.amount, 0);
const stepper = id => `<button data-id="${id}" data-d="-1">−</button>
  <input data-id="${id}" type="number" min="0" value="${cart[id]}" style="width:70px;text-align:center">
  <button data-id="${id}" data-d="1">+</button>`;

function renderList() {
  const q = $("q").value.trim().toLowerCase();
  $("list").innerHTML = PRODUCTS.filter(p => p.name.toLowerCase().includes(q)).map(p => `<div class="card">
    ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}">` : '<div class="ph">🍽️</div>'}
    <b>${esc(p.name)}</b><div>${rs(p.price)}</div>
    ${cart[p.id] ? stepper(p.id) : `<button data-id="${p.id}" data-d="1">Add to cart</button>`}</div>`).join("") || "<p>Koi product nahi mila</p>";
}
function renderCart() {
  const list = items();
  $("cart").innerHTML = "<h3>🛒 Cart</h3>" + (list.length
    ? PRODUCTS.filter(p => cart[p.id]).map(p => `<div class="row"><span>${esc(p.name)}<br>${cart[p.id]} × ${rs(p.price)} = <b>${rs(p.price * cart[p.id])}</b></span><span>${stepper(p.id)}</span></div>`).join("")
      + `<h3>Total: ${rs(sum(list))}</h3><button id="buy">Buy / Order Confirm</button>`
    : "<p>Cart khali hai</p>");
  if (list.length) $("buy").onclick = confirmOrder;
}
document.addEventListener("click", e => { const b = e.target.closest("button[data-d]"); if (b) change(b.dataset.id, (cart[b.dataset.id] || 0) + +b.dataset.d); });
document.addEventListener("change", e => { if (e.target.matches("input[data-id]")) change(e.target.dataset.id, +e.target.value); });
$("q").oninput = renderList;

const billText = o => [`*${SHOP.name}*`, SHOP.sub, SHOP.address, `Mobile: ${SHOP.mobile}`, "",
  `Bill No: ${o.id}`, `Date: ${o.date}`, `Customer: ${o.name} (${o.mobile})`, "",
  ...o.items.map((i, n) => `${n + 1}. ${i.name}\n    ${i.qty} × ${rs(i.price)} = ${rs(i.amount)}`), "",
  `*TOTAL: ${rs(o.total)}*`].join("\n");
const wa = (num, o) => `https://wa.me/91${num}?text=${encodeURIComponent(billText(o))}`;

async function confirmOrder() {
  if (!user) { alert("Pehle login karein"); return $("login").scrollIntoView(); }
  const list = items();
  if (!confirm(`Order confirm karein? Total ${rs(sum(list))}`)) return;
  const d = new Date();
  const order = { id: "R" + d.getTime().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10),
    date: d.toLocaleString("en-IN"), name: user.name, mobile: user.mobile, items: list, total: sum(list) };
  save("orders", [order, ...load("orders", [])]);
  cart = {}; save("cart", cart); render(); showBill(order);
  if (!SHOP.scriptUrl) return status("⚠️ Online order record abhi set nahi hai. Neeche WhatsApp button se order bhejein.");
  status("Order save ho raha hai...");
  try {
    const res = await (await fetch(SHOP.scriptUrl, { method: "POST", body: JSON.stringify({ action: "add", order }) })).json();
    if (!res.ok) throw 0;
    status("✅ Order shop ke record mein save ho gaya");
  } catch { status("⚠️ Online save nahi hua. WhatsApp button se shop ko zaroor bhejein."); }
}
const status = t => { if ($("st")) $("st").textContent = t; };
function showBill(o) {
  current = o; $("shop").hidden = true;
  $("bill").innerHTML = `<div class="card"><div style="text-align:center"><h2 style="margin:0">${esc(SHOP.name)}</h2>${esc(SHOP.sub)}<br>${esc(SHOP.address)}<br>Mobile: ${esc(SHOP.mobile)}</div>
    <p>Bill No: ${esc(o.id)}<br>Date: ${esc(o.date)}<br>Customer: <b>${esc(o.name)}</b> (${esc(o.mobile)})</p>
    <table><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr>
    ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${rs(i.price)}</td><td>${rs(i.amount)}</td></tr>`).join("")}</table>
    <h3 style="text-align:right">Grand Total: ${rs(o.total)}</h3>
    <div class="noprint"><p id="st"></p>
    <a class="btn wa" target="_blank" href="${wa(SHOP.mobile, o)}">1. Shop ko order bhejein</a>
    <a class="btn wa" target="_blank" href="${wa(o.mobile, o)}">2. Mere WhatsApp par bill</a>
    <button onclick="print()">Print / PDF</button> <button id="back">Aur shopping</button></div></div>`;
  $("back").onclick = () => { $("bill").innerHTML = ""; $("shop").hidden = false; };
  $("bill").scrollIntoView();
}
function renderHistory() {
  const mine = user ? load("orders", []).filter(o => o.mobile === user.mobile) : [];
  $("history").hidden = !mine.length;
  $("history").innerHTML = "<h3>Mere Orders</h3>" + mine.map(o => `<div class="row"><span>${esc(o.date)} — <b>${rs(o.total)}</b></span><button data-bill="${esc(o.id)}">Bill dekhein</button></div>`).join("");
}
$("history").onclick = e => { const id = e.target.dataset.bill; if (id) showBill(load("orders", []).find(o => o.id === id)); };
function render() { renderLogin(); renderList(); renderCart(); renderHistory(); }
render();
