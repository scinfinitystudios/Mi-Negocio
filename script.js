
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

function cargarOpcionesVenta() {
    const selectorProducto = document.getElementById("productoVenta");
    const selectorCliente = document.getElementById("clienteVenta");
    selectorProducto.innerHTML = '<option value="">Selecciona un producto</option>';
    selectorCliente.innerHTML = '<option value="">Venta sin cliente</option>';

    productos.filter(p => p.cantidad > 0).forEach(producto => {
        const opcion = document.createElement("option");
        opcion.value = String(producto.id);
        opcion.textContent = producto.nombre + " · " + formato(producto.precio) +
            " · Stock: " + producto.cantidad;
        selectorProducto.appendChild(opcion);
    });

    clientes.forEach(cliente => {
        const opcion = document.createElement("option");
        opcion.value = String(cliente.id);
        opcion.textContent = cliente.nombre;
        selectorCliente.appendChild(opcion);
    });
}

function actualizarTotalVenta() {
    const idProducto = Number(document.getElementById("productoVenta").value);
    const cantidad = Number(document.getElementById("cantidadVenta").value);
    const producto = productos.find(p => p.id === idProducto);
    const total = producto && Number.isInteger(cantidad) && cantidad > 0
        ? producto.precio * cantidad : 0;
    document.getElementById("totalVenta").textContent = formato(total);
}

function cerrarFormularioVenta() {
    document.getElementById("formularioVenta").hidden = true;
    document.getElementById("productoVenta").value = "";
    document.getElementById("cantidadVenta").value = "1";
    document.getElementById("clienteVenta").value = "";
    actualizarTotalVenta();
}

function confirmarVenta() {
    const idProducto = Number(document.getElementById("productoVenta").value);
    const cantidad = Number(document.getElementById("cantidadVenta").value);
    const idCliente = Number(document.getElementById("clienteVenta").value);
    const producto = productos.find(p => p.id === idProducto);

    if (!producto) {
        alert("Selecciona un producto.");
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

    const cliente = clientes.find(c => c.id === idCliente);
    const monto = producto.precio * cantidad;
    const fecha = new Date().toLocaleDateString("es-PE");

    producto.cantidad -= cantidad;
    movimientos.unshift({
        id: Date.now(),
        tipo: "venta",
        concepto: producto.nombre + " × " + cantidad +
            (cliente ? " · " + cliente.nombre : ""),
        productoId: producto.id,
        cantidad,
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

document.getElementById("btnGasto").addEventListener("click", () => {
    registrar("gasto");
});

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
    lista.innerHTML = "";
    if (ventas.length === 0) {
        lista.innerHTML = '<div class="vacio"><p>Aún no tienes ventas.</p><small>Las ventas que registres aparecerán aquí.</small></div>';
        return;
    }
    ventas.forEach(v => {
        const item = document.createElement("div");
        item.className = "movimiento";
        const titulo = document.createElement("strong");
        titulo.textContent = v.concepto;
        const fecha = document.createElement("small");
        fecha.textContent = v.fecha;
        const monto = document.createElement("b");
        monto.textContent = "+" + formato(v.monto);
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
        const eliminar = document.createElement("button");
        eliminar.className = "boton-eliminar";
        eliminar.textContent = "Eliminar cliente";
        eliminar.addEventListener("click", () => {
            if (!confirm("¿Quieres eliminar a " + cliente.nombre + "?")) return;
            clientes = clientes.filter(c => c.id !== cliente.id);
            guardarDatos();
            mostrarClientes();
        });
        tarjeta.append(nombre, telefono, eliminar);
        lista.appendChild(tarjeta);
    });
}

document.getElementById("guardarCliente").addEventListener("click", guardarCliente);
document.getElementById("productoVenta").addEventListener("change", actualizarTotalVenta);
document.getElementById("cantidadVenta").addEventListener("input", actualizarTotalVenta);
document.getElementById("confirmarVenta").addEventListener("click", confirmarVenta);
document.getElementById("cancelarVenta").addEventListener("click", cerrarFormularioVenta);
document.getElementById("nuevaVentaDesdeVentas").addEventListener("click", abrirNuevaVenta);
document.getElementById("gastoDesdeMas").addEventListener("click", () => registrar("gasto"));
document.getElementById("productosDesdeMas").addEventListener("click", () => cambiarVista("productos"));

/* INICIAR APLICACION */

actualizarPanel();
mostrarProductos();
cambiarVista("inicio");
