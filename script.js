
let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];
let productos = JSON.parse(localStorage.getItem("productos")) || [];
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];

function guardarDatos() {
    localStorage.setItem("movimientos", JSON.stringify(movimientos));
    localStorage.setItem("productos", JSON.stringify(productos));
    localStorage.setItem("clientes", JSON.stringify(clientes));
}

function formato(monto) {
    return "S/ " + monto.toFixed(2);
}

function actualizarPanel() {
    const hoy = new Date().toLocaleDateString("es-PE");

    const ventasHoy = movimientos
        .filter(m => m.tipo === "venta" && m.fecha === hoy)
        .reduce((total, m) => total + m.monto, 0);

    const gastosHoy = movimientos
        .filter(m => m.tipo === "gasto" && m.fecha === hoy)
        .reduce((total, m) => total + m.monto, 0);

    document.getElementById("ventas").textContent = formato(ventasHoy);
    document.getElementById("gastos").textContent = formato(gastosHoy);
    document.getElementById("ganancias").textContent =
        formato(ventasHoy - gastosHoy);

    mostrarMovimientos();
}

function registrar(tipo) {
    const nombre = tipo === "venta" ? "Venta" : "Gasto";

    const concepto = prompt("Concepto de " + nombre.toLowerCase() + ":");

    if (!concepto || !concepto.trim()) return;

    const monto = Number(prompt("Ingresa el monto en soles:"));

    if (!Number.isFinite(monto) || monto <= 0) {
        alert("Ingresa un monto válido.");
        return;
    }

    movimientos.unshift({
        id: Date.now(),
        tipo,
        concepto: concepto.trim(),
        monto,
        fecha: new Date().toLocaleDateString("es-PE")
    });

    guardarDatos();
    actualizarPanel();

    alert(nombre + " registrada correctamente.");
}

function mostrarMovimientos() {
    const lista = document.getElementById("listaMovimientos");

    if (movimientos.length === 0) {
        lista.innerHTML = `
            <div class="vacio">
                <span>▤</span>
                <p>Aún no tienes movimientos.</p>
                <small>Cuando registres una venta o gasto aparecerá aquí.</small>
            </div>`;
        return;
    }

    lista.innerHTML = "";

    movimientos.slice(0, 10).forEach(m => {
        const elemento = document.createElement("div");
        elemento.className = "movimiento";

        const titulo = document.createElement("strong");
        titulo.textContent = m.concepto;

        const fecha = document.createElement("small");
        fecha.textContent = m.fecha;

        const monto = document.createElement("b");
        monto.textContent =
            (m.tipo === "venta" ? "+" : "-") + formato(m.monto);

        monto.style.color =
            m.tipo === "venta" ? "#16a36a" : "#e16c5c";

        elemento.append(titulo, fecha, monto);
        lista.appendChild(elemento);
    });
}

/* NAVEGACION */

function cambiarVista(nombre) {
    document.querySelectorAll(".vista").forEach(vista => {
        vista.hidden = true;
    });

    const destino = document.getElementById(nombre + "View");

    if (destino) {
        destino.hidden = false;
    }

    document.querySelectorAll(".nav-item").forEach(boton => {
        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === nombre
        );
    });

    if (nombre === "productos") mostrarProductos();
    if (nombre === "ventas") mostrarVentas();
    if (nombre === "clientes") mostrarClientes();
    if (nombre === "mas") mostrarGastos();
}

/* PRODUCTOS */

function abrirFormulario() {
    document.getElementById("formularioProducto").hidden = false;
    document.getElementById("nombreProducto").focus();
}

function cerrarFormulario() {
    document.getElementById("formularioProducto").hidden = true;

    document.getElementById("nombreProducto").value = "";
    document.getElementById("costoProducto").value = "";
    document.getElementById("precioProducto").value = "";
    document.getElementById("cantidadProducto").value = "";
}

function guardarProducto() {
    const nombre = document.getElementById("nombreProducto").value.trim();
    const costo = Number(document.getElementById("costoProducto").value);
    const precio = Number(document.getElementById("precioProducto").value);
    const cantidad = Number(document.getElementById("cantidadProducto").value);

    if (!nombre) {
        alert("Escribe el nombre del producto.");
        return;
    }

    if (
        document.getElementById("costoProducto").value === "" ||
        document.getElementById("precioProducto").value === "" ||
        document.getElementById("cantidadProducto").value === "" ||
        !Number.isFinite(costo) ||
        !Number.isFinite(precio) ||
        !Number.isInteger(cantidad) ||
        costo < 0 ||
        precio <= 0 ||
        cantidad < 0
    ) {
        alert("Revisa los precios y la cantidad ingresada.");
        return;
    }

    productos.push({
        id: Date.now(),
        nombre,
        costo,
        precio,
        cantidad
    });

    guardarDatos();
    cerrarFormulario();
    mostrarProductos();

    alert("Producto agregado correctamente.");
}

function mostrarProductos() {
    const lista = document.getElementById("listaProductos");

    document.getElementById("totalProductos").textContent =
        productos.length;

    document.getElementById("stockBajo").textContent =
        productos.filter(p => p.cantidad <= 5).length;

    lista.innerHTML = "";

    if (productos.length === 0) {
        lista.innerHTML = `
            <div class="vacio">
                <span>▦</span>
                <p>Aún no tienes productos.</p>
                <small>Agrega tu primer producto para comenzar.</small>
            </div>`;
        return;
    }

    productos.forEach(producto => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "producto-card";

        const cabecera = document.createElement("div");
        cabecera.className = "producto-cabecera";

        const nombre = document.createElement("span");
        nombre.className = "producto-nombre";
        nombre.textContent = producto.nombre;

        const precio = document.createElement("span");
        precio.className = "producto-precio";
        precio.textContent = formato(producto.precio);

        cabecera.append(nombre, precio);

        const detalles = document.createElement("div");
        detalles.className = "producto-detalles";
        detalles.textContent =
            "Compra: " + formato(producto.costo) +
            " · Existencias: " + producto.cantidad;

        const stock = document.createElement("span");
        stock.className = "stock-etiqueta";

        if (producto.cantidad <= 5) {
            stock.classList.add("stock-alerta");
            stock.textContent = producto.cantidad === 0
                ? "Sin existencias"
                : "Stock bajo";
        } else {
            stock.textContent = "Stock disponible";
        }

        const eliminar = document.createElement("button");
        eliminar.className = "boton-eliminar";
        eliminar.textContent = "Eliminar producto";

        eliminar.addEventListener("click", () => {
            const confirmar = confirm(
                "¿Quieres eliminar " + producto.nombre + "?"
            );

            if (!confirmar) return;

            productos = productos.filter(p => p.id !== producto.id);

            guardarDatos();
            mostrarProductos();
        });

        tarjeta.append(cabecera, detalles, stock, eliminar);
        lista.appendChild(tarjeta);
    });
}

/* REGISTRO DE VENTAS CON INVENTARIO */

function abrirNuevaVenta() {
    cambiarVista("ventas");
    const formulario = document.getElementById("formularioVenta");
    formulario.hidden = false;
    cargarOpcionesVenta();
    actualizarTotalVenta();
    document.getElementById("productoVenta").focus();
}

const productosVentaPermitidos = ["Agua", "Gaseosa", "Marciano"];

function buscarProductoInventario(nombre) {
    return productos.find(p =>
        (p.nombre || "").trim().toLocaleLowerCase("es") === nombre.toLocaleLowerCase("es")
    );
}

function cargarOpcionesVenta() {
    const selectorProducto = document.getElementById("productoVenta");
    selectorProducto.innerHTML = '<option value="">Selecciona un producto</option>';

    productosVentaPermitidos.forEach(nombre => {
        const producto = buscarProductoInventario(nombre);
        const opcion = document.createElement("option");
        opcion.value = producto ? String(producto.id) : "pendiente:" + nombre;
        opcion.textContent = nombre + (producto ? " · Stock: " + producto.cantidad : " · Agregar a inventario");
        selectorProducto.appendChild(opcion);
    });

    actualizarPrecioVenta();
}

function esGaseosa(producto) {
    return (producto?.nombre || "").trim().toLocaleLowerCase("es") === "gaseosa";
}

function actualizarPrecioVenta() {
    const valorProducto = document.getElementById("productoVenta").value;
    const producto = valorProducto.startsWith("pendiente:")
        ? null
        : productos.find(p => String(p.id) === valorProducto);
    const nombreSeleccionado = valorProducto.startsWith("pendiente:")
        ? valorProducto.slice("pendiente:".length)
        : (producto?.nombre || "");
    const campoPrecio = document.getElementById("precioVenta");
    const ayuda = document.getElementById("ayudaPrecioVenta");

    if (!valorProducto) {
        campoPrecio.value = "";
        campoPrecio.readOnly = false;
        campoPrecio.placeholder = "Selecciona un producto";
        ayuda.textContent = "El precio registrado se cargará automáticamente.";
        actualizarTotalVenta();
        return;
    }

    if (!producto && nombreSeleccionado.toLocaleLowerCase("es") !== "gaseosa") {
        campoPrecio.value = "";
        campoPrecio.readOnly = true;
        campoPrecio.placeholder = "Registra el producto primero";
        ayuda.textContent = "Agrega " + nombreSeleccionado + " en Productos con su precio y stock.";
        actualizarTotalVenta();
        return;
    }

    if (nombreSeleccionado.toLocaleLowerCase("es") === "gaseosa") {
        campoPrecio.readOnly = false;
        campoPrecio.value = "";
        campoPrecio.placeholder = "Escribe el precio de esta venta";
        ayuda.textContent = "Para gaseosa, ingresa el precio manualmente en cada venta.";
    } else {
        campoPrecio.readOnly = true;
        campoPrecio.value = Number(producto.precio).toFixed(2);
        campoPrecio.placeholder = "Precio registrado";
        ayuda.textContent = "Precio registrado para " + producto.nombre + ".";
    }

    actualizarTotalVenta();
}

    if (esGaseosa(producto)) {
        campoPrecio.readOnly = false;
        campoPrecio.value = "";
        campoPrecio.placeholder = "Escribe el precio de esta venta";
        ayuda.textContent = "Para gaseosa, ingresa el precio manualmente en cada venta.";
    } else {
        campoPrecio.readOnly = true;
        campoPrecio.value = Number(producto.precio).toFixed(2);
        campoPrecio.placeholder = "Precio registrado";
        ayuda.textContent = "Precio registrado para " + producto.nombre + ".";
    }

    actualizarTotalVenta();
}

function actualizarTotalVenta() {
    const cantidad = Number(document.getElementById("cantidadVenta").value);
    const precioTexto = document.getElementById("precioVenta").value;
    const precio = Number(precioTexto);
    const total = precioTexto !== "" && Number.isFinite(precio) &&
        Number.isInteger(cantidad) && cantidad > 0 && precio > 0
        ? precio * cantidad : 0;
    document.getElementById("totalVenta").textContent = formato(total);
}

function cerrarFormularioVenta() {
    document.getElementById("formularioVenta").hidden = true;
    document.getElementById("productoVenta").value = "";
    document.getElementById("cantidadVenta").value = "1";
    document.getElementById("precioVenta").value = "";
    document.getElementById("precioVenta").readOnly = false;
    actualizarPrecioVenta();
}

function confirmarVenta() {
    const valorProducto = document.getElementById("productoVenta").value;
    const cantidad = Number(document.getElementById("cantidadVenta").value);
    const precioTexto = document.getElementById("precioVenta").value;
    const precio = Number(precioTexto);
    const producto = productos.find(p => String(p.id) === valorProducto);

    if (!valorProducto) {
        alert("Selecciona un producto.");
        return;
    }
    if (!producto) {
        const nombre = valorProducto.startsWith("pendiente:")
            ? valorProducto.slice("pendiente:".length)
            : "el producto";
        alert("Primero agrega " + nombre + " en Productos e ingresa su precio y stock.");
        return;
    }
    if (!Number.isInteger(cantidad) || cantidad < 1) {
        alert("Ingresa una cantidad válida.");
        return;
    }
    if (cantidad > producto.cantidad) {
        alert("No hay suficiente stock. Disponible: " + producto.cantidad);
        return;
    }
    if (precioTexto === "" || !Number.isFinite(precio) || precio <= 0) {
        alert(esGaseosa(producto)
            ? "Ingresa el precio de esta gaseosa."
            : "El producto no tiene un precio registrado válido.");
        return;
    }

    const monto = precio * cantidad;
    const fecha = new Date().toLocaleDateString("es-PE");

    producto.cantidad -= cantidad;
    movimientos.unshift({
        id: Date.now(),
        tipo: "venta",
        concepto: producto.nombre + " × " + cantidad,
        productoId: producto.id,
        cantidad,
        precioUnitario: precio,
        monto,
        fecha
    });

    guardarDatos();
    cerrarFormularioVenta();
    actualizarPanel();
    mostrarProductos();
    mostrarVentas();
    alert("Venta registrada. Se actualizaron las existencias.");
}

/* BOTONES PRINCIPALES */

document.getElementById("btnVenta").addEventListener("click", abrirNuevaVenta);

document.getElementById("btnGasto").addEventListener("click", abrirFormularioGasto);

document.getElementById("btnProducto").addEventListener("click", () => {
    cambiarVista("productos");
});

document.getElementById("btnCliente").addEventListener("click", () => {
    cambiarVista("clientes");
});

document.getElementById("abrirFormulario").addEventListener("click", abrirFormulario);

document.getElementById("guardarProducto").addEventListener("click", guardarProducto);

document.getElementById("cancelarProducto").addEventListener("click", cerrarFormulario);

/* MENU INFERIOR */

document.querySelectorAll(".nav-item").forEach(boton => {
    boton.addEventListener("click", () => cambiarVista(boton.dataset.seccion));
});

function mostrarVentas() {
    const lista = document.getElementById("listaVentas");
    const ventas = movimientos.filter(m => m.tipo === "venta");
    const total = ventas.reduce((suma, venta) => suma + Number(venta.monto || 0), 0);
    document.getElementById("resumenTotalVentas").textContent = formato(total);
    document.getElementById("resumenCantidadVentas").textContent = ventas.length;
    const busqueda = (document.getElementById("buscarVenta")?.value || "").trim().toLowerCase();
    const filtradas = ventas.filter(v => (v.concepto || "").toLowerCase().includes(busqueda));
    lista.innerHTML = "";
    if (filtradas.length === 0) {
        lista.innerHTML = '<div class="vacio"><p>' + (ventas.length ? 'No hay resultados.' : 'Aún no tienes ventas.') + '</p><small>' + (ventas.length ? 'Prueba con otro nombre.' : 'Las ventas que registres aparecerán aquí.') + '</small></div>';
        return;
    }
    filtradas.forEach(v => {
        const item = document.createElement("div");
        item.className = "movimiento";
        const titulo = document.createElement("strong");
        titulo.textContent = v.concepto;
        const fecha = document.createElement("small");
        fecha.textContent = v.fecha + (v.cantidad ? " · Cantidad: " + v.cantidad : "");
        const monto = document.createElement("b");
        monto.textContent = "+" + formato(Number(v.monto || 0));
        monto.style.color = "#16a36a";
        item.append(titulo, fecha, monto);
        lista.appendChild(item);
    });
}

function guardarCliente() {
    const nombre = document.getElementById("nombreCliente").value.trim();
    const telefono = document.getElementById("telefonoCliente").value.trim();
    if (!nombre) {
        alert("Escribe el nombre del cliente.");
        return;
    }
    clientes.push({ id: Date.now(), nombre, telefono });
    guardarDatos();
    document.getElementById("nombreCliente").value = "";
    document.getElementById("telefonoCliente").value = "";
    mostrarClientes();
    alert("Cliente guardado correctamente.");
}

function mostrarClientes() {
    const lista = document.getElementById("listaClientes");
    lista.innerHTML = "";
    if (clientes.length === 0) {
        lista.innerHTML = '<div class="vacio"><p>Aún no tienes clientes.</p><small>Agrega tu primer cliente usando el formulario.</small></div>';
        return;
    }
    clientes.forEach(cliente => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "producto-card";
        const nombre = document.createElement("div");
        nombre.className = "producto-nombre";
        nombre.textContent = cliente.nombre;
        const telefono = document.createElement("div");
        telefono.className = "producto-detalles";
        telefono.textContent = cliente.telefono ? "Teléfono: " + cliente.telefono : "Sin teléfono registrado";
        const compras = movimientos.filter(m => m.tipo === "venta" && m.clienteId === cliente.id);
        const totalCompras = compras.reduce((suma, venta) => suma + Number(venta.monto || 0), 0);
        const resumen = document.createElement("div");
        resumen.className = "producto-detalles";
        resumen.textContent = "Compras registradas: " + compras.length + " · Total: " + formato(totalCompras);
        const accionesCliente = document.createElement("div");
        accionesCliente.className = "acciones-cliente";
        const editar = document.createElement("button");
        editar.className = "boton-secundario";
        editar.textContent = "Editar datos";
        editar.addEventListener("click", () => {
            const nuevoNombre = prompt("Nombre del cliente:", cliente.nombre);
            if (nuevoNombre === null) return;
            if (!nuevoNombre.trim()) { alert("El nombre no puede estar vacío."); return; }
            const nuevoTelefono = prompt("Teléfono:", cliente.telefono || "");
            if (nuevoTelefono === null) return;
            cliente.nombre = nuevoNombre.trim();
            cliente.telefono = nuevoTelefono.trim();
            guardarDatos();
            mostrarClientes();
            cargarOpcionesVenta();
        });
        const eliminar = document.createElement("button");
        eliminar.className = "boton-eliminar";
        eliminar.textContent = "Eliminar";
        eliminar.addEventListener("click", () => {
            if (!confirm("¿Quieres eliminar a " + cliente.nombre + "? Sus ventas históricas se conservarán.")) return;
            clientes = clientes.filter(c => c.id !== cliente.id);
            guardarDatos();
            mostrarClientes();
            cargarOpcionesVenta();
        });
        accionesCliente.append(editar, eliminar);
        tarjeta.append(nombre, telefono, resumen, accionesCliente);
        lista.appendChild(tarjeta);
    });
}

document.getElementById("guardarCliente").addEventListener("click", guardarCliente);
document.getElementById("buscarVenta").addEventListener("input", mostrarVentas);
document.getElementById("guardarGasto").addEventListener("click", guardarGasto);
document.getElementById("cancelarGasto").addEventListener("click", cerrarFormularioGasto);
document.getElementById("exportarDatos").addEventListener("click", exportarDatos);
document.getElementById("productoVenta").addEventListener("change", actualizarPrecioVenta);
document.getElementById("cantidadVenta").addEventListener("input", actualizarTotalVenta);
document.getElementById("precioVenta").addEventListener("input", actualizarTotalVenta);
document.getElementById("confirmarVenta").addEventListener("click", confirmarVenta);
document.getElementById("cancelarVenta").addEventListener("click", cerrarFormularioVenta);
document.getElementById("nuevaVentaDesdeVentas").addEventListener("click", abrirNuevaVenta);
document.getElementById("gastoDesdeMas").addEventListener("click", abrirFormularioGasto);
document.getElementById("productosDesdeMas").addEventListener("click", () => cambiarVista("productos"));


/* GASTOS Y HERRAMIENTAS */
function abrirFormularioGasto() {
    cambiarVista("mas");
    document.getElementById("formularioGasto").hidden = false;
    document.getElementById("conceptoGasto").focus();
}
function cerrarFormularioGasto() {
    document.getElementById("formularioGasto").hidden = true;
    document.getElementById("conceptoGasto").value = "";
    document.getElementById("montoGasto").value = "";
}
function guardarGasto() {
    const concepto = document.getElementById("conceptoGasto").value.trim();
    const campoMonto = document.getElementById("montoGasto").value;
    const monto = Number(campoMonto);
    if (!concepto) { alert("Escribe el concepto del gasto."); return; }
    if (campoMonto === "" || !Number.isFinite(monto) || monto <= 0) {
        alert("Ingresa un monto válido."); return;
    }
    movimientos.unshift({
        id: Date.now(), tipo: "gasto", concepto, monto,
        fecha: new Date().toLocaleDateString("es-PE")
    });
    guardarDatos();
    cerrarFormularioGasto();
    actualizarPanel();
    mostrarGastos();
    alert("Gasto registrado correctamente.");
}
function mostrarGastos() {
    const lista = document.getElementById("listaGastos");
    const gastos = movimientos.filter(m => m.tipo === "gasto");
    const total = gastos.reduce((suma, gasto) => suma + Number(gasto.monto || 0), 0);
    document.getElementById("resumenCantidadGastos").textContent = gastos.length;
    document.getElementById("resumenTotalGastos").textContent = formato(total);
    lista.innerHTML = "";
    if (!gastos.length) {
        lista.innerHTML = '<div class="vacio"><p>Aún no tienes gastos.</p><small>Los gastos que registres aparecerán aquí.</small></div>';
        return;
    }
    gastos.forEach(gasto => {
        const item = document.createElement("div");
        item.className = "movimiento";
        const titulo = document.createElement("strong");
        titulo.textContent = gasto.concepto;
        const fecha = document.createElement("small");
        fecha.textContent = gasto.fecha;
        const monto = document.createElement("b");
        monto.textContent = "-" + formato(Number(gasto.monto || 0));
        monto.style.color = "#e16c5c";
        item.append(titulo, fecha, monto);
        lista.appendChild(item);
    });
}
function exportarDatos() {
    const copia = {
        fechaExportacion: new Date().toISOString(),
        productos, clientes, movimientos
    };
    const archivo = new Blob([JSON.stringify(copia, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "mi-negocio-respaldo-" + new Date().toISOString().slice(0,10) + ".json";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
}

/* INICIAR APLICACION */

actualizarPanel();
mostrarProductos();
cambiarVista("inicio");
