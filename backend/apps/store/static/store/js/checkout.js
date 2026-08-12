/* ==========================================================================
   FULTON SAFE — Checkout: resumen dinámico, validación y confirmación
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const items = fsCartDetailed();
  const emptyView = document.getElementById("emptyView");
  const formView = document.getElementById("formView");
  const confirmView = document.getElementById("confirmView");

  // Iconos de métodos de pago
  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = fsIcon(el.dataset.icon);
  });
  document.getElementById("confirmIcon").innerHTML = fsIcon("checkCircle");

  if (items.length === 0) {
    formView.style.display = "none";
    emptyView.style.display = "block";
    emptyView.innerHTML = `
      ${fsIcon("cart")}
      <h3>Tu carrito está vacío</h3>
      <p class="text-muted">Agrega productos antes de continuar con tu compra.</p>
      <a href="productos.html" class="btn btn-primary">Ver catálogo</a>`;
    return;
  }

  renderSummary();

  // Mostrar/ocultar campos de tarjeta según método de pago
  const cardFields = document.getElementById("cardFields");
  document.querySelectorAll('input[name="payment"]').forEach((r) =>
    r.addEventListener("change", (e) => {
      cardFields.style.display = e.target.value === "tarjeta" ? "grid" : "none";
    })
  );

  const form = document.getElementById("checkoutForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;

    const data = Object.fromEntries(new FormData(form).entries());
    const orderId = "FS-" + Date.now().toString().slice(-8);
    const subtotal = fsCartSubtotal();
    const iva = subtotal * 0.16;
    const shipping = subtotal > 8000 ? 0 : 450;

    fsSaveOrder({
      id: orderId,
      date: new Date().toISOString(),
      customer: { name: data.fullname, email: data.email, phone: data.phone, company: data.company || "" },
      address: `${data.address}, ${data.city}, ${data.state}, CP ${data.zip}`,
      payment: data.payment,
      items: items.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
      subtotal, iva, shipping, total: subtotal + iva + shipping,
      status: "Pendiente",
    });

    fsClearCart();
    document.getElementById("orderNumber").textContent = `#${orderId}`;
    formView.style.display = "none";
    confirmView.style.display = "block";
    document.getElementById("stepA").classList.add("done");
    document.getElementById("stepB").classList.add("done");
    document.getElementById("stepC").classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function validateForm(form) {
    let valid = true;
    form.querySelectorAll("input[required]").forEach((input) => {
      input.classList.remove("invalid");
      if (!input.value.trim()) {
        input.classList.add("invalid");
        valid = false;
      }
    });
    const email = form.querySelector('[name="email"]');
    if (email.value && !/^\S+@\S+\.\S+$/.test(email.value)) {
      email.classList.add("invalid");
      valid = false;
    }
    const phone = form.querySelector('[name="phone"]');
    if (phone.value && !/^\d{10}$/.test(phone.value.replace(/\D/g, ""))) {
      phone.classList.add("invalid");
      valid = false;
    }
    const paymentMethod = form.querySelector('input[name="payment"]:checked').value;
    if (paymentMethod === "tarjeta") {
      const num = form.querySelector('[name="cardNumber"]');
      const exp = form.querySelector('[name="cardExp"]');
      const cvv = form.querySelector('[name="cardCvv"]');
      if (num.value.replace(/\D/g, "").length < 15) { num.classList.add("invalid"); valid = false; }
      if (!/^\d{2}\/\d{2}$/.test(exp.value)) { exp.classList.add("invalid"); valid = false; }
      if (!/^\d{3,4}$/.test(cvv.value)) { cvv.classList.add("invalid"); valid = false; }
    }
    if (!valid) {
      const firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return valid;
  }

  function renderSummary() {
    const subtotal = fsCartSubtotal();
    const iva = subtotal * 0.16;
    const shipping = subtotal > 8000 ? 0 : 450;
    const total = subtotal + iva + shipping;

    document.getElementById("orderItems").innerHTML = items
      .map((i) => `<div class="order-mini-item"><span>${i.qty} × ${i.name}</span><span>${fsFormatPrice(i.lineTotal)}</span></div>`)
      .join("");
    document.getElementById("sumSubtotal").textContent = fsFormatPrice(subtotal);
    document.getElementById("sumIva").textContent = fsFormatPrice(iva);
    document.getElementById("sumShip").textContent = shipping === 0 ? "Gratis" : fsFormatPrice(shipping);
    document.getElementById("sumTotal").textContent = fsFormatPrice(total);
  }
});
