/* ==========================================================================
   FULTON SAFE — Comportamiento común del sitio
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Año dinámico en footer
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Menú móvil
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav-main");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      nav.classList.toggle("open");
      const isOpen = nav.classList.contains("open");
      toggle.innerHTML = isOpen ? fsIcon("close") : fsIcon("menu");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.innerHTML = fsIcon("menu");
      })
    );
  }

  // Marca el link activo según data-page del body
  const page = document.body.getAttribute("data-page");
  if (page) {
    document.querySelectorAll(`.nav-main a[data-page="${page}"]`).forEach((a) => a.classList.add("active"));
  }

  // Header con sombra al hacer scroll
  const header = document.querySelector(".site-header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.style.boxShadow = window.scrollY > 8 ? "0 12px 30px rgba(0,0,0,.35)" : "none";
    });
  }
});
