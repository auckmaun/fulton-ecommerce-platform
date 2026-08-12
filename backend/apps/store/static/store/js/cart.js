/* ==========================================================================
   FULTON SAFE — Carrito de compras (persistencia en localStorage)
   ========================================================================== */

const FS_CART_KEY = "fultonsafe_cart_v1";
const FS_ORDERS_KEY = "fultonsafe_orders_v1";

function fsGetCart() {
  try {
    return JSON.parse(localStorage.getItem(FS_CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function fsSaveCart(cart) {
  localStorage.setItem(FS_CART_KEY, JSON.stringify(cart));
  fsUpdateCartBadge();
}

function fsAddToCart(productId, qty = 1) {
  const products = fsLoadProducts();
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  const cart = fsGetCart();
  const existing = cart.find((i) => i.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }
  fsSaveCart(cart);
  fsToast("Producto agregado", `${product.name} se añadió al carrito.`);
}

function fsRemoveFromCart(productId) {
  let cart = fsGetCart();
  cart = cart.filter((i) => i.id !== productId);
  fsSaveCart(cart);
}

function fsSetQty(productId, qty) {
  const cart = fsGetCart();
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  item.qty = Math.max(1, qty);
  fsSaveCart(cart);
}

function fsCartCount() {
  return fsGetCart().reduce((sum, i) => sum + i.qty, 0);
}

function fsCartDetailed() {
  const products = fsLoadProducts();
  return fsGetCart()
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return null;
      return { ...product, qty: item.qty, lineTotal: product.price * item.qty };
    })
    .filter(Boolean);
}

function fsCartSubtotal() {
  return fsCartDetailed().reduce((sum, i) => sum + i.lineTotal, 0);
}

function fsUpdateCartBadge() {
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    const n = fsCartCount();
    el.textContent = n;
    el.style.display = n > 0 ? "flex" : "none";
  });
}

function fsClearCart() {
  localStorage.removeItem(FS_CART_KEY);
  fsUpdateCartBadge();
}

/* ---- Pedidos (generados en checkout, leídos por el panel admin) ---- */
function fsGetOrders() {
  try {
    return JSON.parse(localStorage.getItem(FS_ORDERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function fsSaveOrder(order) {
  const orders = fsGetOrders();
  orders.unshift(order);
  localStorage.setItem(FS_ORDERS_KEY, JSON.stringify(orders));
}

/* ---- Toast de notificación ---- */
function fsToast(title, message) {
  let toast = document.getElementById("fsToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "fsToast";
    toast.className = "toast";
    toast.innerHTML = `<div class="toast-icon">${fsIcon("check")}</div><div><strong id="fsToastTitle"></strong><p id="fsToastMsg"></p></div>`;
    document.body.appendChild(toast);
  }
  document.getElementById("fsToastTitle").textContent = title;
  document.getElementById("fsToastMsg").textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 3200);
}

document.addEventListener("DOMContentLoaded", fsUpdateCartBadge);
