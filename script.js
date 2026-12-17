
let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];
let productos = JSON.parse(localStorage.getItem("productos")) || [];
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];
let movimientosCapital = JSON.parse(localStorage.getItem("movimientosCapital")) || [];
let tipoMovimientoCapital = "aporte";

function guardarDatos() {
    localStorage.setItem("movimientos", JSON.stringify(movimientos));
    localStorage.setItem("productos", JSON.stringify(productos));
    localStorage.setItem("clientes", JSON.stringify(clientes));
    localStorage.setItem("movimientosCapital", JSON.stringify(movimientosCapital));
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
    actualizarSaldoCapital();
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
        const esIngreso = m.tipo === "venta" || m.tipo === "aporte";
        const etiquetaTipo = m.tipo === "aporte" ? "Dinero agregado: " :
            m.tipo === "retiro" ? "Dinero retirado: " : "";
        if (etiquetaTipo) titulo.textContent = etiquetaTipo + (m.concepto || "");
        const monto = document.createElement("b");
        monto.textContent = (esIngreso ? "+" : "-") + formato(Number(m.monto || 0));
        monto.style.color = esIngreso ? "#16a36a" : "#e16c5c";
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
    actualizarResumenProducto();
    document.getElementById("nombreProducto").focus();
}
function actualizarResumenProducto() {
    const costoCampo = document.getElementById("costoProducto").value;
    const precioCampo = document.getElementById("precioProducto").value;
    const cantidadCampo = document.getElementById("cantidadProducto").value;
    const costo = Number(costoCampo);
    const precio = Number(precioCampo);
    const cantidad = Number(cantidadCampo);
    const datosValidos = costoCampo !== "" && precioCampo !== "" && cantidadCampo !== "" &&
        Number.isFinite(costo) && Number.isFinite(precio) && Number.isInteger(cantidad) &&
        costo >= 0 && precio >= 0 && cantidad >= 0;
    const inversion = datosValidos ? costo : 0;
    const venta = datosValidos ? precio * cantidad : 0;
    const ganancia = venta - inversion;
    document.getElementById("resumenInversionProducto").textContent = formato(inversion);
    document.getElementById("resumenVentaProducto").textContent = formato(venta);
    const campoGanancia = document.getElementById("resumenGananciaProducto");
    campoGanancia.textContent = formato(ganancia);
    campoGanancia.style.color = ganancia >= 0 ? "var(--green)" : "#d65e4e";
}
function cerrarFormulario() {
    document.getElementById("formularioProducto").hidden = true;
    document.getElementById("nombreProducto").value = "";
    document.getElementById("costoProducto").value = "";
    document.getElementById("precioProducto").value = "";
    document.getElementById("cantidadProducto").value = "";
    actualizarResumenProducto();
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
    // La compra del lote se paga con el saldo disponible de Mi dinero.
    const saldoDisponible = saldoCapitalActual();
    if (costo > saldoDisponible) {
        alert("No tienes suficiente dinero disponible. Agrega dinero en Mi dinero antes de registrar esta compra.\n\nDisponible: " +
            formato(saldoDisponible) + "\nCompra: " + formato(costo));
        return;
    }

    const fechaCompra = new Date().toLocaleDateString("es-PE");
    const idCompra = Date.now();
    productos.push({
        id: idCompra, nombre, costo, precio, cantidad,
        cantidadInicial: cantidad,
        costoUnitario: cantidad > 0 ? costo / cantidad : 0
    });

    // Registrar la compra en el saldo de capital y en los movimientos generales.
    if (costo > 0) {
        movimientosCapital.unshift({
            id: idCompra,
            tipo: "compra",
            concepto: "Compra de inventario: " + nombre,
            monto: costo,
            fecha: fechaCompra
        });
        movimientos.unshift({
            id: idCompra,
            tipo: "gasto",
            esCompraInventario: true,
            productoId: idCompra,
            concepto: "Compra de inventario: " + nombre,
            monto: costo,
            fecha: fechaCompra
        });
    }

    guardarDatos();
    cerrarFormulario();
    mostrarProductos();
    actualizarPanel();
    alert("Producto agregado correctamente. La compra se descontó de Mi dinero y quedó registrada en Movimientos.");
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
    guardar.type = "button";
    guardar.className = "boton-principal";
    guardar.textContent = "Guardar cambios";
    const cancelar = document.createElement("button");
    cancelar.type = "button";
    cancelar.className = "boton-secundario";
    cancelar.textContent = "Cancelar";
    cancelar.addEventListener("click", () => formulario.remove());
    botones.append(guardar, cancelar);
    formulario.appendChild(botones);

    guardar.addEventListener("click", () => {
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

        const productoActual = productos.find(p => p.id === producto.id);
        if (!productoActual) {
            alert("No se encontró el producto. Actualiza la página e inténtalo de nuevo.");
            return;
        }

        productoActual.nombre = nuevoNombre;
        productoActual.costo = nuevoCosto;
        productoActual.precio = nuevoPrecio;
        productoActual.cantidad = nuevoStock;

        // Al editar, el costo ingresado corresponde al nuevo lote/cantidad indicada.
        productoActual.cantidadInicial = nuevoStock;
        productoActual.costoUnitario = nuevoStock > 0 ? nuevoCosto / nuevoStock : 0;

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
        editar.className = "boton-secundario boton-editar-cliente";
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
    cargarOpcionesClientes();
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
    if (!selectorProducto) return;

    // Leer el inventario más reciente guardado en este navegador.
    try {
        const productosGuardados = JSON.parse(localStorage.getItem("productos") || "[]");
        if (Array.isArray(productosGuardados)) productos = productosGuardados;
    } catch (error) {
        console.error("No se pudieron leer los productos guardados:", error);
    }

    // Compatibilidad con productos antiguos que no tenían identificador.
    let datosActualizados = false;
    productos.forEach((producto, indice) => {
        if (!producto || typeof producto !== "object") return;
        if (producto.id == null || producto.id === "") {
            producto.id = Date.now() + indice;
            datosActualizados = true;
        }
    });
    if (datosActualizados) guardarDatos();

    const seleccionAnterior = selectorProducto.value;
    selectorProducto.innerHTML = '<option value="">Selecciona un producto</option>';

    productos.forEach(producto => {
        if (!producto || !producto.nombre) return;
        const opcion = document.createElement("option");
        opcion.value = String(producto.id);
        opcion.textContent = producto.nombre + (Number(producto.cantidad) > 0
            ? " · Stock: " + producto.cantidad : " · Sin existencias");
        opcion.disabled = Number(producto.cantidad) <= 0;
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
    document.getElementById("clienteVenta").value = "";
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
    const clienteIdTexto = document.getElementById("clienteVenta").value;
    const clienteSeleccionado = clienteIdTexto ? clientes.find(c => c.id === Number(clienteIdTexto)) : null;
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
        clienteId: clienteSeleccionado ? clienteSeleccionado.id : null,
        clienteNombre: clienteSeleccionado ? clienteSeleccionado.nombre : "",
        monto, fecha, fechaHora: ahora.toISOString()
    });
    guardarDatos();
    cerrarFormularioVenta();
    actualizarPanel();
    mostrarProductos();
    mostrarVentas();
    mostrarClientes();
    alert("Venta registrada. Se actualizaron las existencias.");
}

/* BOTONES PRINCIPALES */
document.getElementById("btnVenta").addEventListener("click", abrirNuevaVenta);
document.getElementById("btnGasto").addEventListener("click", abrirFormularioGasto);
document.getElementById("btnProducto").addEventListener("click", () => cambiarVista("productos"));
document.getElementById("btnCliente").addEventListener("click", () => cambiarVista("clientes"));
document.getElementById("abrirAgregarDinero").addEventListener("click", () => abrirFormularioCapital("aporte"));
document.getElementById("abrirRetirarDinero").addEventListener("click", () => abrirFormularioCapital("retiro"));
document.getElementById("guardarCapital").addEventListener("click", guardarMovimientoCapital);
document.getElementById("cancelarCapital").addEventListener("click", cerrarFormularioCapital);
document.getElementById("abrirFormulario").addEventListener("click", abrirFormulario);
document.getElementById("guardarProducto").addEventListener("click", guardarProducto);
document.getElementById("cancelarProducto").addEventListener("click", cerrarFormulario);
document.getElementById("costoProducto").addEventListener("input", actualizarResumenProducto);
document.getElementById("precioProducto").addEventListener("input", actualizarResumenProducto);
document.getElementById("cantidadProducto").addEventListener("input", actualizarResumenProducto);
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
    const direccion = document.getElementById("direccionCliente").value.trim();
    const notas = document.getElementById("notasCliente").value.trim();
    if (!nombre) { alert("Escribe el nombre del cliente."); return; }
    clientes.push({ id: Date.now(), nombre, telefono, direccion, notas, fechaRegistro: new Date().toISOString() });
    guardarDatos();
    ["nombreCliente","telefonoCliente","direccionCliente","notasCliente"].forEach(id => document.getElementById(id).value = "");
    cerrarFormularioCliente();
    mostrarClientes();
    cargarOpcionesClientes();
    alert("Cliente guardado correctamente.");
}
function cargarOpcionesClientes() {
    const selector = document.getElementById("clienteVenta");
    if (!selector) return;

    // Leer los datos más recientes guardados en este navegador.
    try {
        const clientesGuardados = JSON.parse(localStorage.getItem("clientes") || "[]");
        if (Array.isArray(clientesGuardados)) clientes = clientesGuardados;
    } catch (error) {
        console.error("No se pudieron leer los clientes guardados:", error);
    }

    // Compatibilidad con clientes antiguos que no tenían identificador.
    let datosActualizados = false;
    clientes.forEach((cliente, indice) => {
        if (!cliente || typeof cliente !== "object") return;
        if (cliente.id == null || cliente.id === "") {
            cliente.id = Date.now() + indice;
            datosActualizados = true;
        }
    });
    if (datosActualizados) guardarDatos();

    const seleccionado = selector.value;
    selector.innerHTML = '<option value="">Venta sin cliente</option>';

    clientes.forEach(cliente => {
        if (!cliente || !cliente.nombre) return;
        const opcion = document.createElement("option");
        opcion.value = String(cliente.id);
        opcion.textContent = cliente.nombre;
        selector.appendChild(opcion);
    });

    if ([...selector.options].some(o => o.value === seleccionado)) {
        selector.value = seleccionado;
    }
}
function abrirFormularioCliente() {
    const formulario = document.getElementById("formularioCliente");
    if (!formulario) return;
    formulario.hidden = false;
    formulario.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("nombreCliente").focus();
}

function cerrarFormularioCliente() {
    const formulario = document.getElementById("formularioCliente");
    if (formulario) formulario.hidden = true;
    ["nombreCliente", "telefonoCliente", "direccionCliente", "notasCliente"].forEach(id => {
        const campo = document.getElementById(id);
        if (campo) campo.value = "";
    });
}

function mostrarClientes() {
    const lista = document.getElementById("listaClientes");
    const busqueda = (document.getElementById("buscarCliente")?.value || "").trim().toLocaleLowerCase("es");
    const filtrados = clientes.filter(c => (c.nombre || "").toLocaleLowerCase("es").includes(busqueda) || (c.telefono || "").includes(busqueda));
    const conCompras = clientes.filter(c => movimientos.some(m => m.tipo === "venta" && m.clienteId === c.id)).length;
    document.getElementById("totalClientes").textContent = clientes.length;
    document.getElementById("clientesConCompras").textContent = conCompras;
    lista.innerHTML = "";
    if (!filtrados.length) {
        lista.innerHTML = '<div class="vacio"><p>' + (clientes.length ? 'No se encontraron clientes.' : 'Aún no tienes clientes.') + '</p><small>' + (clientes.length ? 'Prueba con otro nombre o teléfono.' : 'Agrega tu primer cliente usando el formulario.') + '</small></div>';
        return;
    }
    filtrados.forEach(cliente => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "producto-card cliente-card";
        const nombre = document.createElement("div");
        nombre.className = "producto-nombre";
        nombre.textContent = cliente.nombre;
        const datos = document.createElement("div");
        datos.className = "producto-detalles";
        datos.textContent = [cliente.telefono ? "Teléfono: " + cliente.telefono : "Sin teléfono", cliente.direccion ? "Zona: " + cliente.direccion : ""].filter(Boolean).join(" · ");
        const compras = movimientos.filter(m => m.tipo === "venta" && m.clienteId === cliente.id);
        const total = compras.reduce((s,v) => s + Number(v.monto || 0), 0);
        const ultima = compras.slice().sort((a,b) => new Date(b.fechaHora || b.id || 0) - new Date(a.fechaHora || a.id || 0))[0];
        const promedio = compras.length ? total / compras.length : 0;
        const resumen = document.createElement("div");
        resumen.className = "producto-detalles";
        resumen.textContent = "Compras: " + compras.length + " · Total: " + formato(total) + " · Promedio: " + formato(promedio) + (ultima ? " · Última: " + ultima.fecha : "");
        tarjeta.append(nombre, datos, resumen);
        if (cliente.notas) {
            const nota = document.createElement("p");
            nota.className = "texto-ayuda cliente-notas";
            nota.textContent = "Notas: " + cliente.notas;
            tarjeta.appendChild(nota);
        }
        const acciones = document.createElement("div");
        acciones.className = "acciones-cliente";
        if (cliente.telefono) {
            const limpio = cliente.telefono.replace(/[^0-9+]/g, "");
            const llamar = document.createElement("a");
            llamar.className = "boton-secundario enlace-cliente";
            llamar.href = "tel:" + limpio;
            llamar.textContent = "Llamar";
            const whatsapp = document.createElement("a");
            whatsapp.className = "boton-secundario enlace-cliente";
            whatsapp.href = "https://wa.me/" + limpio.replace(/\D/g, "");
            whatsapp.target = "_blank";
            whatsapp.rel = "noopener";
            whatsapp.textContent = "WhatsApp";
            acciones.append(llamar, whatsapp);
        }
        const historial = document.createElement("button");
        historial.className = "boton-secundario boton-historial-cliente";
        historial.textContent = "Ver historial";
        historial.addEventListener("click", () => {
            const existente = tarjeta.querySelector(".historial-cliente");
            if (existente) { existente.remove(); historial.textContent = "Ver historial"; return; }
            const panel = document.createElement("div");
            panel.className = "historial-cliente";
            if (!compras.length) {
                panel.textContent = "Este cliente todavía no tiene compras registradas.";
            } else {
                compras.slice().sort((a,b) => new Date(b.fechaHora || b.id || 0) - new Date(a.fechaHora || a.id || 0)).forEach(v => {
                    const fila = document.createElement("div");
                    fila.className = "historial-cliente-fila";
                    fila.textContent = (v.productoNombre || v.concepto || "Venta") + " · " + (v.cantidad || 1) + " ud. · " + v.fecha + " · " + formato(Number(v.monto || 0));
                    panel.appendChild(fila);
                });
            }
            tarjeta.appendChild(panel);
            historial.textContent = "Ocultar historial";
        });
        const editar = document.createElement("button");
        editar.className = "boton-secundario";
        editar.textContent = "Editar";
        editar.addEventListener("click", () => {
            const nuevoNombre = prompt("Nombre del cliente:", cliente.nombre);
            if (nuevoNombre === null) return;
            if (!nuevoNombre.trim()) { alert("El nombre no puede estar vacío."); return; }
            const nuevoTelefono = prompt("Teléfono:", cliente.telefono || "");
            if (nuevoTelefono === null) return;
            const nuevaDireccion = prompt("Dirección o zona:", cliente.direccion || "");
            if (nuevaDireccion === null) return;
            const nuevasNotas = prompt("Notas:", cliente.notas || "");
            if (nuevasNotas === null) return;
            Object.assign(cliente, {nombre:nuevoNombre.trim(), telefono:nuevoTelefono.trim(), direccion:nuevaDireccion.trim(), notas:nuevasNotas.trim()});
            guardarDatos(); mostrarClientes(); cargarOpcionesClientes();
        });
        const eliminar = document.createElement("button");
        eliminar.className = "boton-eliminar";
        eliminar.textContent = "Eliminar";
        eliminar.addEventListener("click", () => {
            if (!confirm("¿Quieres eliminar a " + cliente.nombre + "? Sus ventas históricas se conservarán.")) return;
            clientes = clientes.filter(c => c.id !== cliente.id);
            guardarDatos(); mostrarClientes(); cargarOpcionesClientes();
        });
        acciones.append(historial, editar, eliminar);
        tarjeta.appendChild(acciones);
        lista.appendChild(tarjeta);
    });
}
document.getElementById("guardarCliente").addEventListener("click", guardarCliente);
document.getElementById("abrirFormularioCliente").addEventListener("click", abrirFormularioCliente);
document.getElementById("cancelarFormularioCliente").addEventListener("click", cerrarFormularioCliente);
document.getElementById("buscarCliente").addEventListener("input", mostrarClientes);
document.getElementById("buscarVenta").addEventListener("input", mostrarVentas);
document.getElementById("cerrarComprobante").addEventListener("click", cerrarComprobante);
document.getElementById("imprimirComprobante").addEventListener("click", () => window.print());
document.getElementById("periodoReporte").addEventListener("change", actualizarReporteGanancias);
document.getElementById("imprimirReporte").addEventListener("click", imprimirReporteGanancias);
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
    const valor = movimiento.fechaHora || movimiento.fecha;
    if (!valor) return null;

    // Interpretar YYYY-MM-DD como fecha local para evitar desfases de zona horaria.
    if (typeof valor === "string") {
        const iso = valor.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})/);
        if (iso) {
            const fecha = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
            return Number.isNaN(fecha.getTime()) ? null : fecha;
        }
    }

    const fechaCompleta = new Date(valor);
    if (movimiento.fechaHora && !Number.isNaN(fechaCompleta.getTime())) {
        return new Date(fechaCompleta.getFullYear(), fechaCompleta.getMonth(), fechaCompleta.getDate());
    }

    const partes = String(valor).split(/[\\/.-]/).map(Number);
    if (partes.length !== 3 || partes.some(numero => !Number.isFinite(numero))) return null;
    let dia, mes, anio;
    if (partes[0] > 31) [anio, mes, dia] = partes;
    else [dia, mes, anio] = partes;
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia
        ? fecha : null;
}

function esCompraInventarioMovimiento(movimiento) {
    return Boolean(movimiento.esCompraInventario) ||
        /^Compra de inventario:/i.test(String(movimiento.concepto || "").trim());
}

function obtenerRangoReporte(periodo, referencia = new Date()) {
    const dia = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate());
    let inicio;
    let fin;
    if (periodo === "dia") {
        inicio = dia;
        fin = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + 1);
    } else if (periodo === "semana") {
        const desplazamiento = (dia.getDay() + 6) % 7;
        inicio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() - desplazamiento);
        fin = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 7);
    } else {
        inicio = new Date(dia.getFullYear(), dia.getMonth(), 1);
        fin = new Date(dia.getFullYear(), dia.getMonth() + 1, 1);
    }
    return { inicio, fin };
}

function obtenerResumenPeriodo(inicio, fin) {
    const operaciones = movimientos.filter(m => {
        const fecha = fechaMovimiento(m);
        return fecha && fecha >= inicio && fecha < fin;
    });
    const ventas = operaciones.filter(m => m.tipo === "venta");
    // Las compras de inventario se muestran en Gastos, pero su costo se reconoce
    // al vender la mercadería para evitar duplicarlo en la ganancia neta.
    const comprasInventario = operaciones.filter(m => m.tipo === "gasto" && esCompraInventarioMovimiento(m));
    const gastos = operaciones.filter(m => m.tipo === "gasto" && !esCompraInventarioMovimiento(m));
    const totalVentas = ventas.reduce((s, v) => s + Number(v.monto || 0), 0);
    const totalGastos = gastos.reduce((s, g) => s + Number(g.monto || 0), 0);
    const totalComprasInventario = comprasInventario.reduce((s, compra) => s + Number(compra.monto || 0), 0);
    let costoMercaderia = 0;
    let ventasEstimadas = false;
    let costosNoDisponibles = false;
    ventas.forEach(venta => {
        const cantidad = Number(venta.cantidad || 1);
        let costoUnitario = venta.costoUnitarioVenta;
        if (costoUnitario === undefined || costoUnitario === null || !Number.isFinite(Number(costoUnitario))) {
            const producto = productos.find(p => String(p.id) === String(venta.productoId));
            if (producto) {
                costoUnitario = obtenerCostoUnitario(producto);
                ventasEstimadas = true;
            } else {
                costoUnitario = 0;
                costosNoDisponibles = true;
            }
        }
        costoMercaderia += Number(costoUnitario || 0) * cantidad;
    });
    const gananciaBruta = totalVentas - costoMercaderia;
    return {
        operaciones, ventas, gastos, comprasInventario, totalVentas, totalGastos,
        totalComprasInventario, costoMercaderia, gananciaBruta,
        gananciaNeta: gananciaBruta - totalGastos, ventasEstimadas, costosNoDisponibles
    };
}

function mostrarGraficoReporte(resumen, inicio, fin) {
    const contenedor = document.getElementById("graficoReporte");
    const titulo = document.getElementById("tituloGraficoReporte");
    contenedor.innerHTML = "";
    const limiteGrafico = new Date();
    limiteGrafico.setHours(0,0,0,0);
    limiteGrafico.setDate(limiteGrafico.getDate() + 1);
    const finGrafico = fin < limiteGrafico ? fin : limiteGrafico;
    const dias = Math.max(1, Math.round((finGrafico - inicio) / 86400000));
    const paso = dias <= 1 ? 1 : dias <= 7 ? 1 : Math.ceil(dias / 10);
    const barras = [];
    for (let i = 0; i < dias; i += paso) {
        const desde = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
        const hasta = new Date(inicio.getFullYear(), inicio.getMonth(), Math.min(i + paso, dias) + inicio.getDate());
        const delDia = resumen.operaciones.filter(m => {
            const fecha = fechaMovimiento(m);
            return fecha && fecha >= desde && fecha < hasta;
        });
        barras.push({
            etiqueta: desde.toLocaleDateString("es-PE", {day:"2-digit", month:"short"}),
            ventas: delDia.filter(m => m.tipo === "venta").reduce((s,m) => s + Number(m.monto || 0),0),
            gastos: delDia.filter(m => m.tipo === "gasto" && !esCompraInventarioMovimiento(m)).reduce((s,m) => s + Number(m.monto || 0),0),
            compras: delDia.filter(m => m.tipo === "gasto" && esCompraInventarioMovimiento(m)).reduce((s,m) => s + Number(m.monto || 0),0)
        });
    }
    titulo.textContent = dias === 1 ? "Actividad de hoy" : "Ventas, gastos y compras por día";
    const maximo = Math.max(1, ...barras.flatMap(b => [b.ventas,b.gastos,b.compras]));
    barras.forEach(dato => {
        const grupo = document.createElement("div");
        grupo.className = "grafico-columna";
        const columnas = document.createElement("div");
        columnas.className = "grafico-barras";
        [["ventas",dato.ventas],["gastos",dato.gastos],["compras",dato.compras]].forEach(([tipo,valor]) => {
            const barra = document.createElement("span");
            barra.className = "barra-" + tipo;
            barra.style.height = Math.max(valor > 0 ? 4 : 0, (valor / maximo) * 100) + "%";
            barra.title = (tipo === "ventas" ? "Ventas: " : tipo === "compras" ? "Compras de inventario: " : "Gastos: ") + formato(valor);
            columnas.appendChild(barra);
        });
        const etiqueta = document.createElement("small");
        etiqueta.textContent = dato.etiqueta;
        grupo.append(columnas,etiqueta);
        contenedor.appendChild(grupo);
    });
}

function mostrarListaReporte(contenedorId, elementos, vacio, tipo) {
    const contenedor = document.getElementById(contenedorId);
    contenedor.innerHTML = "";
    if (!elementos.length) {
        const mensaje = document.createElement("p");
        mensaje.className = "texto-ayuda";
        mensaje.textContent = vacio;
        contenedor.appendChild(mensaje);
        return;
    }
    elementos.forEach((dato, indice) => {
        const fila = document.createElement("div");
        fila.className = "reporte-fila";
        const nombre = document.createElement("span");
        nombre.textContent = (tipo === "producto" ? (indice + 1) + ". " : "") + dato.nombre;
        const valor = document.createElement("strong");
        valor.textContent = tipo === "producto"
            ? dato.cantidad + " un. · " + formato(dato.total)
            : formato(dato.total);
        fila.append(nombre,valor);
        contenedor.appendChild(fila);
    });
}

function actualizarReporteGanancias() {
    const periodo = document.getElementById("periodoReporte").value;
    const hoy = new Date();
    const rango = obtenerRangoReporte(periodo, hoy);
    const resumen = obtenerResumenPeriodo(rango.inicio, rango.fin);
    let inicioAnterior;
    let finAnterior = new Date(rango.inicio);
    if (periodo === "dia") {
        inicioAnterior = new Date(rango.inicio.getFullYear(), rango.inicio.getMonth(), rango.inicio.getDate() - 1);
    } else if (periodo === "semana") {
        inicioAnterior = new Date(rango.inicio.getFullYear(), rango.inicio.getMonth(), rango.inicio.getDate() - 7);
    } else {
        inicioAnterior = new Date(rango.inicio.getFullYear(), rango.inicio.getMonth() - 1, 1);
    }
    const anterior = obtenerResumenPeriodo(inicioAnterior, finAnterior);

    document.getElementById("reporteVentas").textContent = formato(resumen.totalVentas);
    document.getElementById("reporteCosto").textContent = formato(resumen.costoMercaderia);
    document.getElementById("reporteComprasInventario").textContent = formato(resumen.totalComprasInventario);
    document.getElementById("reporteBruta").textContent = formato(resumen.gananciaBruta);
    document.getElementById("reporteGastos").textContent = formato(resumen.totalGastos);
    const neta = document.getElementById("reporteNeta");
    neta.textContent = formato(resumen.gananciaNeta);
    neta.style.color = resumen.gananciaNeta >= 0 ? "var(--green)" : "#d65e4e";
    document.getElementById("reporteDetalle").textContent =
        resumen.ventas.length + " ventas, " + resumen.comprasInventario.length +
        " compras de inventario y " + resumen.gastos.length + " gastos operativos en el período seleccionado.";
    const avisoReporte = document.getElementById("reporteAviso");
    avisoReporte.hidden = !resumen.ventasEstimadas && !resumen.costosNoDisponibles;
    if (resumen.costosNoDisponibles) {
        avisoReporte.textContent = "Hay ventas antiguas cuyo producto ya no existe en el inventario y no guardaron el costo de ese momento. Su costo no puede calcularse con precisión.";
    } else {
        avisoReporte.textContent = "Algunas ventas antiguas no guardan el costo unitario de ese momento. Su costo se estima con el costo actual registrado del producto.";
    }

    document.getElementById("reporteAnterior").textContent = formato(anterior.gananciaNeta);
    const variacion = document.getElementById("reporteVariacion");
    const diferencia = resumen.gananciaNeta - anterior.gananciaNeta;
    const porcentaje = anterior.gananciaNeta !== 0
        ? (diferencia / Math.abs(anterior.gananciaNeta)) * 100 : null;
    variacion.textContent = (diferencia > 0 ? "+" : "") + formato(diferencia) +
        (porcentaje === null ? " vs. período anterior" : " (" + (porcentaje > 0 ? "+" : "") + porcentaje.toFixed(1) + "%)");
    variacion.classList.toggle("variacion-positiva", diferencia >= 0);
    variacion.classList.toggle("variacion-negativa", diferencia < 0);

    mostrarGraficoReporte(resumen, rango.inicio, rango.fin);

    const porProducto = new Map();
    resumen.ventas.forEach(venta => {
        const nombre = venta.productoNombre || venta.concepto || "Producto";
        const actual = porProducto.get(nombre) || {nombre, cantidad:0, total:0};
        actual.cantidad += Number(venta.cantidad || 1);
        actual.total += Number(venta.monto || 0);
        porProducto.set(nombre, actual);
    });
    const topProductos = [...porProducto.values()]
        .sort((a,b) => b.cantidad - a.cantidad || b.total - a.total).slice(0,5);
    mostrarListaReporte("productosTopReporte", topProductos, "Todavía no hay ventas de productos en este período.", "producto");

    const porGasto = new Map();
    resumen.gastos.forEach(gasto => {
        const nombre = (gasto.concepto || "Otros").trim() || "Otros";
        porGasto.set(nombre, (porGasto.get(nombre) || 0) + Number(gasto.monto || 0));
    });
    const topGastos = [...porGasto.entries()]
        .map(([nombre,total]) => ({nombre,total}))
        .sort((a,b) => b.total - a.total);
    mostrarListaReporte("gastosDetalleReporte", topGastos, "No hay gastos operativos registrados en este período.", "gasto");

    const comprasPorProducto = new Map();
    resumen.comprasInventario.forEach(compra => {
        const nombre = (compra.concepto || "Compra de inventario").replace(/^Compra de inventario:\s*/i, "").trim();
        comprasPorProducto.set(nombre, (comprasPorProducto.get(nombre) || 0) + Number(compra.monto || 0));
    });
    const listaCompras = [...comprasPorProducto.entries()]
        .map(([nombre,total]) => ({nombre,total}))
        .sort((a,b) => b.total - a.total);
    mostrarListaReporte("comprasInventarioReporte", listaCompras, "No hay compras de inventario en este período.", "gasto");
}

function imprimirReporteGanancias() {
    window.print();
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
    const copia = { fechaExportacion: new Date().toISOString(), productos, clientes, movimientos, movimientosCapital };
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

/* MI DINERO: aportes y retiros separados de ventas y gastos */
function saldoCapitalActual() {
    // Saldo de caja: aportes + ventas - retiros - compras de inventario - gastos.
    const saldoAportesYRetiros = movimientosCapital.reduce((saldo, movimiento) => {
        const monto = Number(movimiento.monto || 0);
        if (movimiento.tipo === "aporte") return saldo + monto;
        return saldo - monto;
    }, 0);

    const totalVentas = movimientos
        .filter(movimiento => movimiento.tipo === "venta")
        .reduce((total, movimiento) => total + Number(movimiento.monto || 0), 0);

    const totalGastos = movimientos
        .filter(movimiento => movimiento.tipo === "gasto" && !movimiento.esCompraInventario)
        .reduce((total, movimiento) => total + Number(movimiento.monto || 0), 0);

    return saldoAportesYRetiros + totalVentas - totalGastos;
}

function actualizarSaldoCapital() {
    const elemento = document.getElementById("saldoCapital");
    if (elemento) elemento.textContent = formato(saldoCapitalActual());
}

function abrirFormularioCapital(tipo) {
    tipoMovimientoCapital = tipo;
    const formulario = document.getElementById("formularioCapital");
    document.getElementById("tituloFormularioCapital").textContent =
        tipo === "aporte" ? "Agregar dinero" : "Retirar dinero";
    document.getElementById("guardarCapital").textContent =
        tipo === "aporte" ? "Guardar aporte" : "Confirmar retiro";
    document.getElementById("conceptoCapital").value = "";
    document.getElementById("montoCapital").value = "";
    formulario.hidden = false;
    document.getElementById("conceptoCapital").focus();
}

function cerrarFormularioCapital() {
    document.getElementById("formularioCapital").hidden = true;
    document.getElementById("conceptoCapital").value = "";
    document.getElementById("montoCapital").value = "";
}

function guardarMovimientoCapital() {
    const concepto = document.getElementById("conceptoCapital").value.trim();
    const campoMonto = document.getElementById("montoCapital").value;
    const monto = Number(campoMonto);
    if (!concepto) {
        alert("Escribe el concepto del movimiento.");
        return;
    }
    if (campoMonto === "" || !Number.isFinite(monto) || monto <= 0) {
        alert("Ingresa un monto válido.");
        return;
    }
    if (tipoMovimientoCapital === "retiro" && monto > saldoCapitalActual()) {
        alert("El retiro no puede superar el dinero agregado disponible.");
        return;
    }
    const idMovimiento = Date.now();
    const fechaMovimientoCapital = new Date().toLocaleDateString("es-PE");
    movimientosCapital.unshift({
        id: idMovimiento,
        tipo: tipoMovimientoCapital,
        concepto,
        monto,
        fecha: fechaMovimientoCapital
    });
    // Duplicado de visualización para que aportes y retiros aparezcan en Inicio.
    movimientos.unshift({
        id: idMovimiento,
        tipo: tipoMovimientoCapital,
        concepto,
        monto,
        fecha: fechaMovimientoCapital
    });
    guardarDatos();
    cerrarFormularioCapital();
    actualizarPanel();
    alert(tipoMovimientoCapital === "aporte"
        ? "Dinero agregado correctamente."
        : "Retiro registrado correctamente.");
}

/* INICIAR APLICACION */
actualizarPanel();
actualizarSaldoCapital();
mostrarProductos();
cargarOpcionesClientes();
cambiarVista("inicio");
