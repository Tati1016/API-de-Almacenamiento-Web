const CLAVE_GASTOS = "gastosPersonales";

const CATEGORIAS = [
    "Comida",
    "Transporte",
    "Entretenimiento",
    "Servicios",
    "Otros"
];

const formularioGasto = document.querySelector("#formularioGasto");
const descripcionGasto = document.querySelector("#descripcionGasto");
const montoGasto = document.querySelector("#montoGasto");
const categoriaGasto = document.querySelector("#categoriaGasto");
const mensajeFormulario = document.querySelector("#mensajeFormulario");
const totalGastadoHoy = document.querySelector("#totalGastadoHoy");
const totalGastadoMes = document.querySelector("#totalGastadoMes");
const resumenCategorias = document.querySelector("#resumenCategorias");
const listaGastos = document.querySelector("#listaGastos");

const gastos = cargarGastos();

function cargarGastos() {
    const gastosGuardados = localStorage.getItem(CLAVE_GASTOS);

    if (!gastosGuardados) {
        return [];
    }

    try {
        const datosGuardados = JSON.parse(gastosGuardados);

        return Array.isArray(datosGuardados) ? datosGuardados : [];
    } catch {
        return [];
    }
}

function guardarGastos() {
    localStorage.setItem(CLAVE_GASTOS, JSON.stringify(gastos));
}

function esGastoDeHoy(gasto) {
    const fechaGasto = new Date(gasto.fecha);
    const fechaActual = new Date();

    return (
        fechaGasto.getDate() === fechaActual.getDate() &&
        fechaGasto.getMonth() === fechaActual.getMonth() &&
        fechaGasto.getFullYear() === fechaActual.getFullYear()
    );
}

function esGastoDelMesActual(gasto) {
    const fechaGasto = new Date(gasto.fecha);
    const fechaActual = new Date();

    return (
        fechaGasto.getMonth() === fechaActual.getMonth() &&
        fechaGasto.getFullYear() === fechaActual.getFullYear()
    );
}

function sumarMontos(listaDeGastos) {
    return listaDeGastos.reduce(function (totalAcumulado, gasto) {
        return totalAcumulado + Number(gasto.monto);
    }, 0);
}

function formatearPesos(monto) {
    return `$${monto.toLocaleString("es-CO")}`;
}

function formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function mostrarTotalesPorCategoria() {
    resumenCategorias.replaceChildren();

    CATEGORIAS.forEach(function (categoria) {
        const gastosDeCategoria = gastos.filter(function (gasto) {
            return gasto.categoria === categoria;
        });

        const totalCategoria = sumarMontos(gastosDeCategoria);

        const filaCategoria = document.createElement("div");
        const nombreCategoria = document.createElement("span");
        const valorCategoria = document.createElement("span");

        filaCategoria.className = "fila-categoria";
        nombreCategoria.textContent = categoria;
        valorCategoria.textContent = formatearPesos(totalCategoria);

        filaCategoria.append(nombreCategoria, valorCategoria);
        resumenCategorias.appendChild(filaCategoria);
    });
}

function mostrarListaGastos() {
    listaGastos.replaceChildren();

    if (gastos.length === 0) {
        const mensajeSinGastos = document.createElement("li");

        mensajeSinGastos.className = "sin-gastos";
        mensajeSinGastos.textContent = "No hay gastos registrados.";

        listaGastos.appendChild(mensajeSinGastos);
        return;
    }

    gastos.forEach(function (gasto, indice) {
        const elementoGasto = document.createElement("li");
        const informacionGasto = document.createElement("div");
        const descripcion = document.createElement("strong");
        const detallesGasto = document.createElement("span");
        const accionesGasto = document.createElement("div");
        const monto = document.createElement("span");
        const botonEliminar = document.createElement("button");

        elementoGasto.className = "item-gasto";
        informacionGasto.className = "informacion-gasto";
        detallesGasto.className = "detalles-gasto";
        accionesGasto.className = "acciones-gasto";
        monto.className = "monto-gasto";
        botonEliminar.className = "boton-eliminar";

        descripcion.textContent = gasto.descripcion;
        detallesGasto.textContent = `${gasto.categoria} · ${formatearFecha(gasto.fecha)}`;
        monto.textContent = formatearPesos(gasto.monto);
        botonEliminar.textContent = "Eliminar";
        botonEliminar.type = "button";

        botonEliminar.addEventListener("click", function () {
            eliminarGasto(indice);
        });

        informacionGasto.append(descripcion, detallesGasto);
        accionesGasto.append(monto, botonEliminar);
        elementoGasto.append(informacionGasto, accionesGasto);
        listaGastos.appendChild(elementoGasto);
    });
}

function actualizarInterfaz() {
    const gastosDeHoy = gastos.filter(esGastoDeHoy);
    const gastosDelMes = gastos.filter(esGastoDelMesActual);

    totalGastadoHoy.textContent = formatearPesos(sumarMontos(gastosDeHoy));
    totalGastadoMes.textContent = formatearPesos(sumarMontos(gastosDelMes));

    mostrarTotalesPorCategoria();
    mostrarListaGastos();
}

function validarGasto(descripcion, monto, categoria) {
    if (descripcion === "") {
        return "Escribe una descripción para el gasto.";
    }

    if (!Number.isFinite(monto) || monto <= 0) {
        return "El monto debe ser mayor que cero.";
    }

    if (!CATEGORIAS.includes(categoria)) {
        return "Selecciona una categoría.";
    }

    return "";
}

function agregarGasto(evento) {
    evento.preventDefault();

    const descripcion = descripcionGasto.value.trim();
    const monto = Number(montoGasto.value);
    const categoria = categoriaGasto.value;
    const mensajeError = validarGasto(descripcion, monto, categoria);

    mensajeFormulario.textContent = "";

    if (mensajeError !== "") {
        mensajeFormulario.textContent = mensajeError;
        return;
    }

    const nuevoGasto = {
        descripcion: descripcion,
        monto: monto,
        categoria: categoria,
        fecha: new Date().toISOString()
    };

    gastos.push(nuevoGasto);

    guardarGastos();
    actualizarInterfaz();

    formularioGasto.reset();
    descripcionGasto.focus();

    mensajeFormulario.textContent = "Gasto agregado correctamente.";
}

function eliminarGasto(indice) {
    gastos.splice(indice, 1);

    guardarGastos();
    actualizarInterfaz();

    mensajeFormulario.textContent = "Gasto eliminado correctamente.";
}

formularioGasto.addEventListener("submit", agregarGasto);

actualizarInterfaz();