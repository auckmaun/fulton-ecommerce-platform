/* ==========================================================================
   FULTON SAFE — Panel de Administrador (lógica)
   ========================================================================== */

(function () {
  // ---------- Protección de sesión ----------
  if (sessionStorage.getItem("fs_admin_auth") !== "1") {
    window.location.href = "index.html";
    return;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("userName").textContent = sessionStorage.getItem("fs_admin_name") || "Administrador";
    document.getElementById("logoutBtn").addEventListener("click", (e) => {
      e.preventDefault();
      sessionStorage.removeItem("fs_admin_auth");
      window.location.href = "index.html";
    });

    // ---------- Navegación entre vistas ----------
    const views = ["viewDashboard", "viewProducts", "viewOrders", "viewClients", "viewSettings"];
    function showView(id) {
      views.forEach((v) => (document.getElementById(v).style.display = v === id ? "block" : "none"));
      document.querySelectorAll(".nav-link").forEach((a) => a.classList.toggle("active", a.dataset.view === id));
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("overlayBg").classList.remove("show");
      if (id === "viewProducts") renderProductsTable();
      if (id === "viewOrders") renderOrdersTable();
      if (id === "viewClients") renderClientsTable();
    }
    document.querySelectorAll(".nav-link").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showView(a.dataset.view);
      })
    );
    document.querySelectorAll("[data-view-link]").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showView(a.dataset.viewLink);
      })
    );

    // ---------- Menú móvil ----------
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlayBg");
    const menuToggle = document.getElementById("menuToggle");
    if (menuToggle) {
      menuToggle.addEventListener("click", () => {
        sidebar.classList.add("open");
        overlay.classList.add("show");
      });
      overlay.addEventListener("click", () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
      });
    }

    // ---------- Utilidades ----------
    function money(n) { return fsFormatPrice(n); }

    function renderDashboard() {
      const products = fsLoadProducts();
      const orders = fsGetOrders();

      const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
      document.getElementById("statSales").textContent = money(totalSales);
      document.getElementById("statOrders").textContent = orders.length;
      document.getElementById("statProducts").textContent = products.length;

      const uniqueClients = new Set(orders.map((o) => o.customer.email)).size;
      document.getElementById("statClients").textContent = uniqueClients;

      // Pedidos por estado
      const statuses = ["Pendiente", "En proceso", "Completado", "Cancelado"];
      const colors = { "Pendiente": "#e0b559", "En proceso": "#7db6f0", "Completado": "#2fae6a", "Cancelado": "#e0503f" };
      const counts = statuses.map((s) => orders.filter((o) => o.status === s).length);
      const maxCount = Math.max(1, ...counts);
      document.getElementById("statusBars").innerHTML = statuses
        .map((s, i) => `
          <div class="bar-col">
            <div class="bar-fill" style="height:${(counts[i] / maxCount) * 100}%; background:${colors[s]};"></div>
            <span>${s}</span>
          </div>`)
        .join("");

      // Inventario por categoría
      document.getElementById("catLegend").innerHTML = FS_CATEGORIES.map((c) => {
        const count = products.filter((p) => p.category === c.id).length;
        const pct = products.length ? (count / products.length) * 100 : 0;
        return `<div class="legend-row">
          <span class="legend-dot" style="background:var(--fs-gold-400)"></span>
          <span style="width:120px;">${c.name}</span>
          <div class="bar-track"><i style="width:${pct}%"></i></div>
          <span class="val">${count}</span>
        </div>`;
      }).join("");

      // Últimos pedidos
      const recent = orders.slice(0, 5);
      const tbody = document.querySelector("#recentOrdersTable tbody");
      tbody.innerHTML = recent.length
        ? recent.map(orderRow).join("")
        : `<tr><td colspan="5" class="admin-empty">Aún no hay pedidos registrados. Los pedidos aparecerán aquí cuando un cliente complete el checkout.</td></tr>`;
    }

    function orderRow(o) {
      const statusClass = o.status.toLowerCase().replace(" ", "");
      return `<tr>
        <td><strong style="color:var(--fs-white)">#${o.id}</strong></td>
        <td>${o.customer.name}</td>
        <td>${new Date(o.date).toLocaleDateString("es-MX")}</td>
        <td>${money(o.total)}</td>
        <td><span class="badge-status ${statusClass}">${o.status}</span></td>
      </tr>`;
    }

    // ---------- Productos: tabla + CRUD ----------
    const catSelect = document.getElementById("pCategory");
    catSelect.innerHTML = FS_CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");

    function renderProductsTable(filter = "") {
      const products = fsLoadProducts().filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()));
      document.getElementById("prodCount").textContent = products.length;
      const tbody = document.getElementById("productsTableBody");
      tbody.innerHTML = products.length
        ? products.map(productRow).join("")
        : `<tr><td colspan="6" class="admin-empty">No se encontraron productos.</td></tr>`;

      tbody.querySelectorAll(".edit-prod").forEach((btn) => btn.addEventListener("click", () => openProductModal(btn.dataset.id)));
      tbody.querySelectorAll(".del-prod").forEach((btn) => btn.addEventListener("click", () => deleteProduct(btn.dataset.id)));
    }

    function productRow(p) {
      return `<tr>
        <td>
          <div class="table-prod">
            <div class="table-thumb">${fsIcon(p.icon)}</div>
            <div><strong>${p.name}</strong><span>SKU ${p.sku}</span></div>
          </div>
        </td>
        <td>${fsGetCategoryName(p.category)}</td>
        <td>${money(p.price)}</td>
        <td>${p.stock}</td>
        <td>${fsIcon("star")} ${p.rating.toFixed(1)}</td>
        <td>
          <div class="row-actions">
            <button class="edit-prod" data-id="${p.id}" aria-label="Editar">${fsIcon("edit")}</button>
            <button class="del-prod del" data-id="${p.id}" aria-label="Eliminar">${fsIcon("trash")}</button>
          </div>
        </td>
      </tr>`;
    }

    document.getElementById("prodSearch").addEventListener("input", (e) => renderProductsTable(e.target.value));

    const modal = document.getElementById("productModal");
    const form = document.getElementById("productForm");

    function openProductModal(id) {
      const products = fsLoadProducts();
      const p = id ? products.find((x) => x.id === id) : null;
      document.getElementById("modalTitle").textContent = p ? "Editar producto" : "Nuevo producto";
      document.getElementById("pId").value = p ? p.id : "";
      document.getElementById("pName").value = p ? p.name : "";
      document.getElementById("pCategory").value = p ? p.category : FS_CATEGORIES[0].id;
      document.getElementById("pSku").value = p ? p.sku : "";
      document.getElementById("pPrice").value = p ? p.price : "";
      document.getElementById("pStock").value = p ? p.stock : "";
      document.getElementById("pShort").value = p ? p.short : "";
      document.getElementById("pDesc").value = p ? p.description : "";
      modal.classList.add("show");
    }
    function closeProductModal() { modal.classList.remove("show"); form.reset(); }

    document.getElementById("newProductBtn").addEventListener("click", () => openProductModal(null));
    document.getElementById("closeModal").addEventListener("click", closeProductModal);
    document.getElementById("cancelModal").addEventListener("click", closeProductModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeProductModal(); });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const products = fsLoadProducts();
      const id = document.getElementById("pId").value;
      const payload = {
        name: document.getElementById("pName").value.trim(),
        category: document.getElementById("pCategory").value,
        sku: document.getElementById("pSku").value.trim(),
        price: Number(document.getElementById("pPrice").value),
        stock: Number(document.getElementById("pStock").value),
        short: document.getElementById("pShort").value.trim(),
        description: document.getElementById("pDesc").value.trim(),
      };

      if (id) {
        const idx = products.findIndex((p) => p.id === id);
        products[idx] = { ...products[idx], ...payload };
      } else {
        const newId = "prod-" + Date.now().toString().slice(-6);
        products.push({
          id: newId, rating: 4.5, icon: "safe", features: ["Fabricación de alta calidad", "Garantía de fábrica"],
          ...payload,
        });
      }
      fsSaveProducts(products);
      closeProductModal();
      renderProductsTable();
      renderDashboard();
      fsToast("Guardado", "El producto se guardó correctamente.");
    });

    function deleteProduct(id) {
      if (!confirm("¿Eliminar este producto del catálogo?")) return;
      const products = fsLoadProducts().filter((p) => p.id !== id);
      fsSaveProducts(products);
      renderProductsTable();
      renderDashboard();
    }

    // ---------- Pedidos ----------
    function renderOrdersTable() {
      const orders = fsGetOrders();
      document.getElementById("orderCount").textContent = orders.length;
      const tbody = document.getElementById("ordersTableBody");
      tbody.innerHTML = orders.length
        ? orders.map(fullOrderRow).join("")
        : `<tr><td colspan="7" class="admin-empty">Aún no hay pedidos. Completa una compra desde la tienda para verla aquí.</td></tr>`;

      tbody.querySelectorAll(".status-select").forEach((sel) =>
        sel.addEventListener("change", (e) => {
          const orders = fsGetOrders();
          const order = orders.find((o) => o.id === e.target.dataset.id);
          order.status = e.target.value;
          localStorage.setItem(FS_ORDERS_KEY, JSON.stringify(orders));
          renderDashboard();
        })
      );
    }

    function fullOrderRow(o) {
      const itemsLabel = o.items.reduce((sum, i) => sum + i.qty, 0) + " artículo(s)";
      return `<tr>
        <td><strong style="color:var(--fs-white)">#${o.id}</strong></td>
        <td>${o.customer.name}<br><span class="text-muted" style="font-size:11.5px;">${o.customer.email}</span></td>
        <td>${new Date(o.date).toLocaleDateString("es-MX")}</td>
        <td>${itemsLabel}</td>
        <td>${money(o.total)}</td>
        <td style="text-transform:capitalize;">${o.payment}</td>
        <td>
          <select class="status-select" data-id="${o.id}">
            ${["Pendiente", "En proceso", "Completado", "Cancelado"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
      </tr>`;
    }

    // ---------- Clientes (derivados de pedidos) ----------
    function renderClientsTable() {
      const orders = fsGetOrders();
      const map = {};
      orders.forEach((o) => {
        const key = o.customer.email;
        if (!map[key]) map[key] = { ...o.customer, orders: 0, total: 0 };
        map[key].orders += 1;
        map[key].total += o.total;
      });
      const clients = Object.values(map);
      const tbody = document.getElementById("clientsTableBody");
      tbody.innerHTML = clients.length
        ? clients.map((c) => `<tr>
            <td><strong style="color:var(--fs-white)">${c.name}</strong></td>
            <td>${c.email}</td>
            <td>${c.phone}</td>
            <td>${c.orders}</td>
            <td>${money(c.total)}</td>
          </tr>`).join("")
        : `<tr><td colspan="5" class="admin-empty">Aún no hay clientes registrados desde el checkout.</td></tr>`;
    }

    // ---------- Configuración ----------
    document.getElementById("resetDataBtn").addEventListener("click", () => {
      if (!confirm("Esto restaurará el catálogo a los productos de ejemplo originales. ¿Continuar?")) return;
      localStorage.setItem(FS_STORAGE_KEY, JSON.stringify(FS_DEFAULT_PRODUCTS));
      renderProductsTable();
      renderDashboard();
      fsToast("Catálogo restaurado", "Se restauraron los productos de ejemplo.");
    });
    document.getElementById("clearOrdersBtn").addEventListener("click", () => {
      if (!confirm("Esto eliminará todos los pedidos registrados. ¿Continuar?")) return;
      localStorage.removeItem(FS_ORDERS_KEY);
      renderDashboard();
      fsToast("Pedidos eliminados", "Se vació el historial de pedidos.");
    });

    // ---------- Init ----------
    renderDashboard();
  });
})();
