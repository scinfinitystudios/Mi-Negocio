(() => {
  "use strict";
  const STORAGE_KEY = "miNegocio_productos_v1";
  const $ = (id) => document.getElementById(id);
  const dialog = $("product-dialog");
  const form = $("product-form");
  let products = loadProducts();

  function loadProducts() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter(p => p && typeof p.id === "string") : [];
    } catch { return []; }
  }
  function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    render();
  }
  const money = value => "S/ " + Number(value || 0).toFixed(2);
  const safe = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const lowStock = p => Number(p.cantidad) <= 5;

  function render() {
    const totalUnits = products.reduce((sum,p) => sum + Number(p.cantidad || 0), 0);
    const low = products.filter(lowStock).length;
    $("stat-products").textContent = products.length;
    $("stat-units").textContent = totalUnits;
    $("stat-low").textContent = low;
    $("products-count").textContent = products.length;
    $("units-count").textContent = totalUnits;
    $("low-count").textContent = low;
    renderTable($("product-search").value);
    const recent = [...products].slice(-4).reverse();
    $("recent-products").innerHTML = recent.length ? recent.map(p => `<div class="recent-row"><strong>${safe(p.nombre)}</strong><span>${Number(p.cantidad)} unidades · ${money(p.precio)}</span></div>`).join("") : '<div class="empty-state compact">Todavía no has registrado productos.</div>';
  }

  function renderTable(query = "") {
    const filtered = products.filter(p => p.nombre.toLowerCase().includes(query.trim().toLowerCase()));
    $("products-table").innerHTML = filtered.length ? filtered.map(p => `
      <tr>
        <td>${safe(p.nombre)}</td><td>${money(p.costo)}</td><td>${money(p.precio)}</td>
        <td>${Number(p.cantidad)}</td>
        <td><span class="stock-pill ${lowStock(p) ? "low" : ""}">${lowStock(p) ? "Stock bajo" : "Disponible"}</span></td>
        <td><div class="action-group"><button class="action-btn" data-edit="${p.id}">Editar</button><button class="action-btn delete" data-delete="${p.id}">Eliminar</button></div></td>
      </tr>`).join("") : `<tr><td colspan="6" class="empty-cell">${query ? "No se encontraron productos." : "Aún no hay productos. Registra el primero."}</td></tr>`;
  }

  function showView(view) {
    if (!["inicio","productos"].includes(view)) return;
    document.querySelectorAll(".view").forEach(el => el.classList.add("hidden"));
    $("view-" + view).classList.remove("hidden");
    document.querySelectorAll("[data-view]").forEach(btn => btn.classList.toggle("active", btn.dataset.view === view));
    $("page-title").textContent = view === "inicio" ? "Resumen" : "Productos";
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.querySelectorAll("[data-view]").forEach(btn => btn.addEventListener("click", () => showView(btn.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => showView(btn.dataset.go)));
  $("today-label").textContent = new Intl.DateTimeFormat("es-PE",{day:"numeric",month:"long",year:"numeric"}).format(new Date());

  function openNew() {
    form.reset(); $("product-id").value = ""; $("dialog-title").textContent = "Nuevo producto"; $("form-error").textContent = "";
    dialog.showModal(); $("product-name").focus();
  }
  function openEdit(id) {
    const p = products.find(item => item.id === id); if (!p) return;
    $("product-id").value = p.id; $("product-name").value = p.nombre; $("product-cost").value = p.costo;
    $("product-price").value = p.precio; $("product-quantity").value = p.cantidad;
    $("dialog-title").textContent = "Editar producto"; $("form-error").textContent = ""; dialog.showModal();
  }
  $("new-product-btn").addEventListener("click", openNew);
  $("close-dialog").addEventListener("click", () => dialog.close());
  $("cancel-dialog").addEventListener("click", () => dialog.close());
  $("product-search").addEventListener("input", e => renderTable(e.target.value));

  form.addEventListener("submit", event => {
    event.preventDefault();
    const nombre = $("product-name").value.trim();
    const costo = Number($("product-cost").value), precio = Number($("product-price").value), cantidad = Number($("product-quantity").value);
    if (!nombre || !Number.isFinite(costo) || !Number.isFinite(precio) || !Number.isInteger(cantidad) || costo < 0 || precio < 0 || cantidad < 0) {
      $("form-error").textContent = "Revisa los datos. La cantidad debe ser un número entero y los importes no pueden ser negativos."; return;
    }
    const id = $("product-id").value;
    if (id) {
      const index = products.findIndex(p => p.id === id);
      if (index !== -1) products[index] = {...products[index],nombre,costo,precio,cantidad};
      notify("Producto actualizado.");
    } else {
      products.push({id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),nombre,costo,precio,cantidad,createdAt:new Date().toISOString()});
      notify("Producto registrado.");
    }
    saveProducts(); dialog.close();
  });

  $("products-table").addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]"), del = event.target.closest("[data-delete]");
    if (edit) openEdit(edit.dataset.edit);
    if (del) {
      const p = products.find(item => item.id === del.dataset.delete); if (!p) return;
      if (confirm(`¿Eliminar "${p.nombre}" del inventario?`)) { products = products.filter(item => item.id !== p.id); saveProducts(); notify("Producto eliminado."); }
    }
  });
  let toastTimer;
  function notify(message) {
    const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }
  render();
})();