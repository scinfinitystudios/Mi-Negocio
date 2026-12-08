
let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];
let productos = JSON.parse(localStorage.getItem("productos")) || [];

function guardarDatos() {
    localStorage.setItem("movimientos", JSON.stringify(movimientos));
    localStorage.setItem("productos", JSON.stringify(productos));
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

    if (nombre === "productos") {
        mostrarProductos();
    }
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

/* BOTONES PRINCIPALES */

document.getElementById("btnVenta").addEventListener("click", () => {
    registrar("venta");
});

document.getElementById("btnGasto").addEventListener("click", () => {
    registrar("gasto");
});

document.getElementById("btnProducto").addEventListener("click", () => {
    cambiarVista("productos");
});

document.getElementById("btnCliente").addEventListener("click", () => {
    alert("El módulo de clientes lo construiremos próximamente.");
});

document.getElementById("abrirFormulario").addEventListener("click", abrirFormulario);

document.getElementById("guardarProducto").addEventListener("click", guardarProducto);

document.getElementById("cancelarProducto").addEventListener("click", cerrarFormulario);

/* MENU INFERIOR */

document.querySelectorAll(".nav-item").forEach(boton => {
    boton.addEventListener("click", () => {
        const seccion = boton.dataset.seccion;

        if (seccion === "inicio" || seccion === "productos") {
            cambiarVista(seccion);
        } else {
            alert("El módulo de " + seccion + " estará disponible próximamente.");
        }
    });
});

/* INICIAR APLICACION */

actualizarPanel();
mostrarProductos();
cambiarVista("inicio");
