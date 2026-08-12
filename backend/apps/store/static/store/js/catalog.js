/* ==========================================================================
   FULTON SAFE — Catálogo: filtros, orden, búsqueda y paginación
   ========================================================================== */

(function () {
  const PAGE_SIZE = 9;
  let state = {
    search: "",
    category: "",
    maxPrice: 17000,
    onlyStock: false,
    sort: "relevance",
    page: 1,
  };

  const params = new URLSearchParams(window.location.search);
  if (params.get("cat")) state.category = params.get("cat");

  const catFiltersEl = document.getElementById("catFilters");
  const footerCatsEl = document.getElementById("footerCats");

  catFiltersEl.innerHTML = FS_CATEGORIES.map(
    (c) => `<label class="filter-option"><input type="radio" name="cat" value="${c.id}" ${state.category === c.id ? "checked" : ""}> ${c.name}</label>`
  ).join("");
  if (!state.category) {
    document.querySelector('input[name="cat"][value=""]').checked = true;
  }

  if (footerCatsEl) {
    footerCatsEl.innerHTML = FS_CATEGORIES.slice(0, 4)
      .map((c) => `<li><a href="productos.html?cat=${c.id}">${c.name}</a></li>`)
      .join("");
  }

  document.querySelectorAll('input[name="cat"]').forEach((el) =>
    el.addEventListener("change", (e) => {
      state.category = e.target.value;
      state.page = 1;
      render();
    })
  );

  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.search = e.target.value.toLowerCase().trim();
    state.page = 1;
    render();
  });

  const priceRange = document.getElementById("priceRange");
  const priceValue = document.getElementById("priceValue");
  priceRange.addEventListener("input", (e) => {
    state.maxPrice = Number(e.target.value);
    priceValue.textContent = state.maxPrice >= 17000 ? "$17,000+" : fsFormatPrice(state.maxPrice);
    state.page = 1;
    render();
  });

  document.getElementById("onlyStock").addEventListener("change", (e) => {
    state.onlyStock = e.target.checked;
    state.page = 1;
    render();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });

  document.getElementById("clearFilters").addEventListener("click", () => {
    state = { search: "", category: "", maxPrice: 17000, onlyStock: false, sort: "relevance", page: 1 };
    document.getElementById("searchInput").value = "";
    document.getElementById("onlyStock").checked = false;
    document.getElementById("sortSelect").value = "relevance";
    priceRange.value = 17000;
    priceValue.textContent = "$17,000+";
    document.querySelector('input[name="cat"][value=""]').checked = true;
    render();
  });

  function getFiltered() {
    let list = fsLoadProducts().filter((p) => {
      if (state.category && p.category !== state.category) return false;
      if (state.search && !p.name.toLowerCase().includes(state.search)) return false;
      if (p.price > state.maxPrice) return false;
      if (state.onlyStock && p.stock === 0) return false;
      return true;
    });

    switch (state.sort) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "name": list.sort((a, b) => a.name.localeCompare(b.name)); break;
      default: break;
    }
    return list;
  }

  function render() {
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.page = Math.min(state.page, totalPages);
    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    document.getElementById("resultsCount").textContent =
      filtered.length === 0 ? "No se encontraron productos" : `Mostrando ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} de ${filtered.length} productos`;

    const grid = document.getElementById("productGrid");
    if (pageItems.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        ${fsIcon("search")}
        <h3>No encontramos productos</h3>
        <p>Intenta ajustar los filtros o el término de búsqueda.</p>
      </div>`;
    } else {
      grid.innerHTML = pageItems.map(renderCard).join("");
    }

    const pag = document.getElementById("pagination");
    if (totalPages <= 1) {
      pag.innerHTML = "";
    } else {
      let html = "";
      for (let i = 1; i <= totalPages; i++) {
        html += `<button class="${i === state.page ? "active" : ""}" data-page="${i}">${i}</button>`;
      }
      pag.innerHTML = html;
      pag.querySelectorAll("button").forEach((btn) =>
        btn.addEventListener("click", () => {
          state.page = Number(btn.dataset.page);
          render();
          window.scrollTo({ top: document.querySelector(".products-toolbar").offsetTop - 100, behavior: "smooth" });
        })
      );
    }
  }

  function renderCard(p) {
    const stockClass = p.stock === 0 ? "out" : p.stock <= 5 ? "low" : "in";
    const stockLabel = p.stock === 0 ? "Agotado" : p.stock <= 5 ? `Últimas ${p.stock} piezas` : "Disponible";
    return `
    <div class="product-card">
      <div class="product-media">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
        <button class="product-wish" aria-label="Favorito">${fsIcon("heart")}</button>
        <a href="producto.html?id=${p.id}">${fsIcon(p.icon)}</a>
      </div>
      <div class="product-body">
        <span class="product-cat">${fsGetCategoryName(p.category)}</span>
        <h3 class="product-title"><a href="producto.html?id=${p.id}">${p.name}</a></h3>
        <p class="product-desc">${p.short}</p>
        <div class="flex justify-between items-center">
          <div class="product-rating">${fsIcon("star")} ${p.rating.toFixed(1)}</div>
          <span class="stock-tag ${stockClass}">${stockLabel}</span>
        </div>
        <div class="product-footer">
          <div class="product-price">${fsFormatPrice(p.price)}<small>MXN + IVA</small></div>
          <button class="add-btn" onclick="fsAddToCart('${p.id}')" aria-label="Agregar al carrito" ${p.stock === 0 ? "disabled" : ""}>${fsIcon("plus")}</button>
        </div>
      </div>
    </div>`;
  }

  render();
})();
