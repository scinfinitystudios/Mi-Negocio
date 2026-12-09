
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
        id: Date.now(), tipo, concepto: concepto.trim(), monto,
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
        monto.textContent = (m.tipo === "venta" ? "+" : "-") + formato(m.monto);
        monto.style.color = m.tipo === "venta" ? "#16a36a" : "#e16c5c";
        elemento.append(titulo, fecha, monto);
        lista.appendChild(elemento);
    });
}

/* NAVEGACION */
function cambiarVista(nombre) {
    document.querySelectorAll(".vista").forEach(vista => { vista.hidden = true; });
    const destino = document.getElementById(nombre + "View");
    if (destino) destino.hidden = false;
    document.querySelectorAll(".nav-item").forEach(boton => {
        boton.classList.toggle("activo", boton.dataset.seccion === nombre);
    });
    if (nombre === "productos") mostrarProductos();
    if (nombre === "ventas") mostrarVentas();
    if (nombre === "clientes") mostrarClientes();
    if (nombre === "mas") { mostrarGastos(); actualizarReporteGanancias(); }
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
        !Number.isFinite(costo) || !Number.isFinite(precio) ||
        !Number.isInteger(cantidad) || costo < 0 || precio <= 0 || cantidad < 0
    ) {
        alert("Revisa los precios y la cantidad ingresada.");
        return;
    }
    productos.push({
        id: Date.now(), nombre, costo, precio, cantidad,
        cantidadInicial: cantidad,
        costoUnitario: cantidad > 0 ? costo / cantidad : 0
    });
    guardarDatos();
    cerrarFormulario();
    mostrarProductos();
    alert("Producto agregado correctamente.");
}
function editarProducto(producto, tarjeta) {
    const editorExistente = tarjeta.querySelector(".editor-producto");
    if (editorExistente) {
        editorExistente.remove();
        return;
    }

    const formulario = document.createElement("form");
    formulario.className = "formulario-producto editor-producto";

    const titulo = document.createElement("h3");
    titulo.textContent = "Editar producto";
    formulario.appendChild(titulo);

    const campos = [
        { clave: "nombre", etiqueta: "Nombre del producto", tipo: "text", valor: producto.nombre },
        { clave: "costo", etiqueta: "Compra total del lote (S/)", tipo: "number", valor: producto.costo, minimo: "0", paso: "0.01" },
        { clave: "precio", etiqueta: "Precio de venta por unidad (S/)", tipo: "number", valor: producto.precio, minimo: "0.01", paso: "0.01" },
        { clave: "cantidad", etiqueta: "Existencias actuales", tipo: "number", valor: producto.cantidad, minimo: "0", paso: "1" }
    ];
    const entradas = {};

    campos.forEach(campo => {
        const etiqueta = document.createElement("label");
        etiqueta.textContent = campo.etiqueta;
        const entrada = document.createElement("input");
        entrada.type = campo.tipo;
        entrada.value = campo.valor ?? "";
        entrada.required = true;
        if (campo.minimo !== undefined) entrada.min = campo.minimo;
        if (campo.paso !== undefined) entrada.step = campo.paso;
        entradas[campo.clave] = entrada;
        formulario.append(etiqueta, entrada);
    });

    const botones = document.createElement("div");
    botones.className = "botones-formulario";
    const guardar = document.createElement("button");
    guardar.type = "submit";
    guardar.className = "boton-principal";
    guardar.textContent = "Guardar cambios";
    const cancelar = document.createElement("button");
    cancelar.type = "button";
    cancelar.className = "boton-secundario";
    cancelar.textContent = "Cancelar";
    cancelar.addEventListener("click", () => formulario.remove());
    botones.append(guardar, cancelar);
    formulario.appendChild(botones);

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const nuevoNombre = entradas.nombre.value.trim();
        const nuevoCosto = Number(entradas.costo.value);
        const nuevoPrecio = Number(entradas.precio.value);
        const nuevoStock = Number(entradas.cantidad.value);

        if (!nuevoNombre || entradas.costo.value.trim() === "" ||
            entradas.precio.value.trim() === "" || entradas.cantidad.value.trim() === "" ||
            !Number.isFinite(nuevoCosto) || !Number.isFinite(nuevoPrecio) ||
            !Number.isInteger(nuevoStock) || nuevoCosto < 0 ||
            nuevoPrecio <= 0 || nuevoStock < 0) {
            alert("Revisa los datos. El precio debe ser mayor que cero y las existencias un número entero no negativo.");
            return;
        }

        producto.nombre = nuevoNombre;
        producto.costo = nuevoCosto;
        producto.precio = nuevoPrecio;
        producto.cantidad = nuevoStock;
        guardarDatos();
        mostrarProductos();
        cargarOpcionesVenta();
        alert("Producto actualizado correctamente.");
    });

    tarjeta.appendChild(formulario);
    formulario.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function obtenerCostoUnitario(producto) {
    if (Number.isFinite(Number(producto.costoUnitario)) && producto.costoUnitario !== undefined) {
        return Number(producto.costoUnitario);
    }
    const cantidadBase = Number(producto.cantidadInicial ?? producto.cantidad);
    return cantidadBase > 0 ? Number(producto.costo) / cantidadBase : 0;
}
function mostrarProductos() {
    const lista = document.getElementById("listaProductos");
    document.getElementById("totalProductos").textContent = productos.length;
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
        precio.textContent = formato(Number(producto.precio));
        cabecera.append(nombre, precio);
        const detalles = document.createElement("div");
        detalles.className = "producto-detalles";
        detalles.textContent = "Compra del lote: " + formato(Number(producto.costo)) +
            " · Existencias: " + producto.cantidad;
        const cantidadLote = Number(producto.cantidadInicial ?? producto.cantidad);
        const gananciaTotal = Number(producto.precio) * cantidadLote - Number(producto.costo);
        const resultadoVenta = Number(producto.precio) * cantidadLote;
        const ganancia = document.createElement("div");
        ganancia.className = "producto-detalles";
        const lineaGanancia = document.createElement("div");
        lineaGanancia.textContent = "Ganancia total: " + formato(gananciaTotal);
        const lineaResultado = document.createElement("div");
        lineaResultado.textContent = "Resultado de vender " + cantidadLote + " unidades: " + formato(resultadoVenta);
        ganancia.append(lineaGanancia, lineaResultado);
        const stock = document.createElement("span");
        stock.className = "stock-etiqueta";
        if (producto.cantidad <= 5) {
            stock.classList.add("stock-alerta");
            stock.textContent = producto.cantidad === 0 ? "Sin existencias" : "Stock bajo";
        } else {
            stock.textContent = "Stock disponible";
        }
        const accionesProducto = document.createElement("div");
        accionesProducto.className = "acciones-cliente";
        const editar = document.createElement("button");
        editar.className = "boton-secundario";
        editar.textContent = "Editar";
        editar.addEventListener("click", () => editarProducto(producto, tarjeta));
        const eliminar = document.createElement("button");
        eliminar.className = "boton-eliminar";
        eliminar.textContent = "Eliminar producto";
        eliminar.addEventListener("click", () => {
            if (!confirm("¿Quieres eliminar " + producto.nombre + "?")) return;
            productos = productos.filter(p => p.id !== producto.id);
            guardarDatos();
            mostrarProductos();
            cargarOpcionesVenta();
        });
        accionesProducto.append(editar, eliminar);
        tarjeta.append(cabecera, detalles, ganancia, stock, accionesProducto);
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
function normalizarNombreProducto(nombre) {
    return (nombre || "").trim().toLocaleLowerCase("es")
        .normalize("NFD").replace(/[\\u0300-\\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");
}
function cargarOpcionesVenta() {
    const selectorProducto = document.getElementById("productoVenta");
    const seleccionAnterior = selectorProducto.value;
    const nombresPermitidos = [
        "Agua", "Marciano", "Maltin Power", "Coca Cola", "Inca Kola",
        "Concordia", "Guaraná", "Sporade", "Cifrut", "Volt"
    ];
    selectorProducto.innerHTML = '<option value="">Selecciona un producto</option>';
    nombresPermitidos.forEach(nombre => {
        const producto = productos.find(p =>
            normalizarNombreProducto(p.nombre) === normalizarNombreProducto(nombre)
        );
        const opcion = document.createElement("option");
        if (!producto) {
            opcion.value = "";
            opcion.textContent = nombre + " · Regístralo en Productos";
            opcion.disabled = true;
        } else {
            opcion.value = String(producto.id);
            opcion.textContent = nombre + (producto.cantidad > 0
                ? " · Stock: " + producto.cantidad : " · Sin existencias");
            opcion.disabled = producto.cantidad <= 0;
        }
        selectorProducto.appendChild(opcion);
    });
    if ([...selectorProducto.options].some(opcion =>
        opcion.value === seleccionAnterior && !opcion.disabled
    )) selectorProducto.value = seleccionAnterior;
    actualizarPrecioVenta();
}
function actualizarPrecioVenta() {
    const idProducto = Number(document.getElementById("productoVenta").value);
    const producto = productos.find(p => p.id === idProducto);
    const campoPrecio = document.getElementById("precioVenta");
    const ayuda = document.getElementById("ayudaPrecioVenta");
    if (!producto) {
        campoPrecio.value = "";
        campoPrecio.readOnly = false;
        campoPrecio.placeholder = "Selecciona un producto";
        ayuda.textContent = "El precio registrado se cargará automáticamente.";
        actualizarTotalVenta();
        return;
    }
    campoPrecio.readOnly = true;
    campoPrecio.value = Number(producto.precio).toFixed(2);
    campoPrecio.placeholder = "Precio registrado";
    ayuda.textContent = "Precio registrado para " + producto.nombre + ".";
    actualizarTotalVenta();
}
function actualizarTotalVenta() {
    const cantidad = Number(document.getElementById("cantidadVenta").value);
    const precioTexto = document.getElementById("precioVenta").value;
    const precio = Number(precioTexto);
    const total = precioTexto !== "" && Number.isFinite(precio) &&
        Number.isInteger(cantidad) && cantidad > 0 && precio > 0 ? precio * cantidad : 0;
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
    const idProducto = Number(document.getElementById("productoVenta").value);
    const cantidad = Number(document.getElementById("cantidadVenta").value);
    const precioTexto = document.getElementById("precioVenta").value;
    const precio = Number(precioTexto);
    const producto = productos.find(p => p.id === idProducto);
    if (!producto) { alert("Selecciona un producto."); return; }
    if (!Number.isInteger(cantidad) || cantidad < 1) {
        alert("Ingresa una cantidad válida."); return;
    }
    if (cantidad > producto.cantidad) {
        alert("No hay suficiente stock. Disponible: " + producto.cantidad); return;
    }
    if (precioTexto === "" || !Number.isFinite(precio) || precio <= 0) {
        alert("El producto no tiene un precio registrado válido.");
        return;
    }
    const monto = precio * cantidad;
    const ahora = new Date();
    const fecha = ahora.toLocaleDateString("es-PE");
    const ventaId = Date.now();
    producto.cantidad -= cantidad;
    movimientos.unshift({
        id: ventaId, tipo: "venta",
        concepto: producto.nombre + " × " + cantidad,
        productoId: producto.id, productoNombre: producto.nombre,
        cantidad, precioUnitario: precio,
        costoUnitarioVenta: obtenerCostoUnitario(producto),
        monto, fecha, fechaHora: ahora.toISOString()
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
document.getElementById("btnProducto").addEventListener("click", () => cambiarVista("productos"));
document.getElementById("btnCliente").addEventListener("click", () => cambiarVista("clientes"));
document.getElementById("abrirFormulario").addEventListener("click", abrirFormulario);
document.getElementById("guardarProducto").addEventListener("click", guardarProducto);
document.getElementById("cancelarProducto").addEventListener("click", cerrarFormulario);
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
        const ver = document.createElement("button");
        ver.type = "button";
        ver.className = "boton-secundario boton-ver-comprobante";
        ver.textContent = "Ver comprobante";
        ver.addEventListener("click", () => mostrarComprobante(v));
        item.append(titulo, fecha, monto, ver);
        lista.appendChild(item);
    });
}

function mostrarComprobante(venta) {
    const panel = document.getElementById("comprobanteVenta");
    const contenido = document.getElementById("contenidoComprobante");
    contenido.innerHTML = "";

    const encabezado = document.createElement("div");
    encabezado.className = "comprobante-encabezado";
    const titulo = document.createElement("h2");
    titulo.textContent = "MI NEGOCIO";
    const subtitulo = document.createElement("p");
    subtitulo.textContent = "Comprobante de venta";
    encabezado.append(titulo, subtitulo);

    const numero = document.createElement("p");
    numero.className = "comprobante-numero";
    numero.textContent = "Operación: " + String(venta.id ?? "—");
    const fecha = document.createElement("p");
    const fechaTexto = venta.fechaHora
        ? new Date(venta.fechaHora).toLocaleString("es-PE")
        : (venta.fecha || "Fecha no disponible");
    fecha.textContent = "Fecha: " + fechaTexto;

    const tabla = document.createElement("div");
    tabla.className = "comprobante-linea";
    const producto = document.createElement("strong");
    producto.textContent = venta.productoNombre || venta.concepto || "Venta";
    const detalle = document.createElement("span");
    const cantidad = Number(venta.cantidad || 1);
    const precio = Number(venta.precioUnitario ?? (Number(venta.monto || 0) / cantidad));
    detalle.textContent = cantidad + " × " + formato(precio);
    const total = document.createElement("div");
    total.className = "comprobante-total";
    const etiquetaTotal = document.createElement("span");
    etiquetaTotal.textContent = "TOTAL";
    const importeTotal = document.createElement("strong");
    importeTotal.textContent = formato(Number(venta.monto || 0));
    tabla.append(producto, detalle);
    total.append(etiquetaTotal, importeTotal);
    const nota = document.createElement("p");
    nota.className = "comprobante-nota";
    nota.textContent = "Gracias por tu compra.";
    contenido.append(encabezado, numero, fecha, tabla, total, nota);
    panel.hidden = false;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function cerrarComprobante() {
    document.getElementById("comprobanteVenta").hidden = true;
}

function guardarCliente() {
    const nombre = document.getElementById("nombreCliente").value.trim();
    const telefono = document.getElementById("telefonoCliente").value.trim();
    if (!nombre) { alert("Escribe el nombre del cliente."); return; }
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
document.getElementById("cerrarComprobante").addEventListener("click", cerrarComprobante);
document.getElementById("imprimirComprobante").addEventListener("click", () => window.print());
document.getElementById("periodoReporte").addEventListener("change", actualizarReporteGanancias);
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
const botonProductosDesdeMas = document.getElementById("productosDesdeMas");
if (botonProductosDesdeMas) {
    botonProductosDesdeMas.addEventListener("click", () => cambiarVista("productos"));
}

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
function fechaMovimiento(movimiento) {
    if (movimiento.fechaHora) {
        const fecha = new Date(movimiento.fechaHora);
        return Number.isNaN(fecha.getTime()) ? null : new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    }
    if (!movimiento.fecha) return null;
    const partes = movimiento.fecha.split(/[\/.-]/);
    if (partes.length !== 3) return null;
    const [dia, mes, anio] = partes.map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function actualizarReporteGanancias() {
    const periodo = document.getElementById("periodoReporte").value;
    const hoy = new Date();
    const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    if (periodo === "semana") {
        const diaSemana = (inicio.getDay() + 6) % 7;
        inicio.setDate(inicio.getDate() - diaSemana);
    } else if (periodo === "mes") {
        inicio.setDate(1);
    }
    const fin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
    const delPeriodo = movimientos.filter(m => {
        const fecha = fechaMovimiento(m);
        return fecha && fecha >= inicio && fecha < fin;
    });
    const ventas = delPeriodo.filter(m => m.tipo === "venta");
    const gastos = delPeriodo.filter(m => m.tipo === "gasto");
    const totalVentas = ventas.reduce((s, v) => s + Number(v.monto || 0), 0);
    const totalGastos = gastos.reduce((s, g) => s + Number(g.monto || 0), 0);
    let costoMercaderia = 0;
    let ventasEstimadas = false;

    ventas.forEach(venta => {
        const cantidad = Number(venta.cantidad || 1);
        let costoUnitario = venta.costoUnitarioVenta;
        if (!Number.isFinite(Number(costoUnitario)) || costoUnitario === undefined) {
            const producto = productos.find(p => p.id === venta.productoId);
            costoUnitario = producto ? obtenerCostoUnitario(producto) : 0;
            ventasEstimadas = true;
        }
        costoMercaderia += Number(costoUnitario || 0) * cantidad;
    });

    const gananciaBruta = totalVentas - costoMercaderia;
    const gananciaNeta = gananciaBruta - totalGastos;
    document.getElementById("reporteVentas").textContent = formato(totalVentas);
    document.getElementById("reporteCosto").textContent = formato(costoMercaderia);
    document.getElementById("reporteBruta").textContent = formato(gananciaBruta);
    document.getElementById("reporteGastos").textContent = formato(totalGastos);
    const neta = document.getElementById("reporteNeta");
    neta.textContent = formato(gananciaNeta);
    neta.style.color = gananciaNeta >= 0 ? "var(--green)" : "#d65e4e";
    document.getElementById("reporteDetalle").textContent =
        ventas.length + " ventas y " + gastos.length + " gastos en el período seleccionado.";
    document.getElementById("reporteAviso").hidden = !ventasEstimadas;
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
    const copia = { fechaExportacion: new Date().toISOString(), productos, clientes, movimientos };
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
