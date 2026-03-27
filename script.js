const STORAGE_KEY = "feriaHistoriaData";

const defaultState = {
  evento: {
    nombre: "",
    fecha: "",
    meta: 0,
  },
  inventario: [],
  ventas: [],
  gastos: [],
  tareas: [],
};

let state = loadState();

const refs = {
  ingresos: document.getElementById("ingresos"),
  gastos: document.getElementById("gastos"),
  ganancia: document.getElementById("ganancia"),
  inventarioTotal: document.getElementById("inventario-total"),
  eventoNombre: document.getElementById("evento-nombre"),
  eventoFecha: document.getElementById("evento-fecha"),
  eventoMeta: document.getElementById("evento-meta"),
  eventoResumen: document.getElementById("evento-resumen"),
  tablaInventario: document.getElementById("tabla-inventario"),
  tablaVentas: document.getElementById("tabla-ventas"),
  tablaGastos: document.getElementById("tabla-gastos"),
  selectVentaProducto: document.getElementById("venta-producto"),
  listaTareas: document.getElementById("lista-tareas"),
};

document.getElementById("form-evento").addEventListener("submit", onGuardarEvento);
document.getElementById("form-inventario").addEventListener("submit", onAgregarInventario);
document.getElementById("form-venta").addEventListener("submit", onAgregarVenta);
document.getElementById("form-gasto").addEventListener("submit", onAgregarGasto);
document.getElementById("form-tarea").addEventListener("submit", onAgregarTarea);
document.getElementById("btn-exportar-json").addEventListener("click", exportarJSON);
document.getElementById("btn-exportar-csv").addEventListener("click", exportarCSVVentas);
document.getElementById("btn-limpiar").addEventListener("click", reiniciarTodo);

renderAll();

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaultState);

  try {
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      evento: {
        ...structuredClone(defaultState.evento),
        ...(parsed.evento || {}),
      },
      inventario: Array.isArray(parsed.inventario) ? parsed.inventario : [],
      ventas: Array.isArray(parsed.ventas) ? parsed.ventas : [],
      gastos: Array.isArray(parsed.gastos) ? parsed.gastos : [],
      tareas: Array.isArray(parsed.tareas) ? parsed.tareas : [],
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "USD" }).format(value || 0);
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function nowIso() {
  return new Date().toISOString();
}

function onGuardarEvento(e) {
  e.preventDefault();
  state.evento.nombre = refs.eventoNombre.value.trim();
  state.evento.fecha = refs.eventoFecha.value;
  state.evento.meta = Number(refs.eventoMeta.value) || 0;
  saveAndRender();
}

function onAgregarInventario(e) {
  e.preventDefault();
  const nombre = document.getElementById("inv-nombre").value.trim();
  const cantidad = Number(document.getElementById("inv-cantidad").value);
  const costo = Number(document.getElementById("inv-costo").value);
  const precio = Number(document.getElementById("inv-precio").value);

  if (!nombre || cantidad <= 0 || costo < 0 || precio < 0) return;

  const existente = state.inventario.find((item) => item.nombre.toLowerCase() === nombre.toLowerCase());
  if (existente) {
    existente.cantidad += cantidad;
    existente.costo = costo;
    existente.precio = precio;
  } else {
    state.inventario.push({
      id: crypto.randomUUID(),
      nombre,
      cantidad,
      costo,
      precio,
    });
  }

  e.target.reset();
  saveAndRender();
}

function onAgregarVenta(e) {
  e.preventDefault();
  const productoId = document.getElementById("venta-producto").value;
  const cantidad = Number(document.getElementById("venta-cantidad").value);
  const cliente = document.getElementById("venta-cliente").value.trim();
  const nota = document.getElementById("venta-nota").value.trim();

  const producto = state.inventario.find((item) => item.id === productoId);
  if (!producto || cantidad <= 0 || cantidad > producto.cantidad) {
    alert("Cantidad inválida o inventario insuficiente.");
    return;
  }

  producto.cantidad -= cantidad;

  state.ventas.unshift({
    id: crypto.randomUUID(),
    fecha: nowIso(),
    productoId: producto.id,
    producto: producto.nombre,
    cantidad,
    total: cantidad * producto.precio,
    cliente,
    nota,
  });

  e.target.reset();
  saveAndRender();
}

function onAgregarGasto(e) {
  e.preventDefault();
  const concepto = document.getElementById("gasto-concepto").value.trim();
  const monto = Number(document.getElementById("gasto-monto").value);
  const fecha = document.getElementById("gasto-fecha").value;

  if (!concepto || monto < 0 || !fecha) return;

  state.gastos.unshift({
    id: crypto.randomUUID(),
    concepto,
    monto,
    fecha,
  });

  e.target.reset();
  document.getElementById("gasto-fecha").value = todayDate();
  saveAndRender();
}

function onAgregarTarea(e) {
  e.preventDefault();
  const texto = document.getElementById("tarea-texto").value.trim();
  const fecha = document.getElementById("tarea-fecha").value;

  if (!texto || !fecha) return;

  state.tareas.push({
    id: crypto.randomUUID(),
    texto,
    fecha,
    done: false,
  });

  e.target.reset();
  document.getElementById("tarea-fecha").value = todayDate();
  saveAndRender();
}

function toggleTarea(id) {
  const tarea = state.tareas.find((item) => item.id === id);
  if (!tarea) return;
  tarea.done = !tarea.done;
  saveAndRender();
}

function borrarTarea(id) {
  state.tareas = state.tareas.filter((item) => item.id !== id);
  saveAndRender();
}

function borrarInventario(id) {
  state.inventario = state.inventario.filter((item) => item.id !== id);
  saveAndRender();
}

function renderEvento() {
  refs.eventoNombre.value = state.evento.nombre;
  refs.eventoFecha.value = state.evento.fecha;
  refs.eventoMeta.value = state.evento.meta || "";

  const ventas = state.ventas.reduce((acc, v) => acc + v.total, 0);
  const progreso = state.evento.meta > 0 ? (ventas / state.evento.meta) * 100 : 0;

  if (!state.evento.nombre && !state.evento.fecha && !state.evento.meta) {
    refs.eventoResumen.textContent = "Completa los datos de tu evento para ver mejor tu avance.";
    return;
  }

  refs.eventoResumen.textContent = `${state.evento.nombre || "Proyecto"} · Fecha: ${state.evento.fecha || "sin definir"} · Meta: ${money(state.evento.meta)} · Avance: ${progreso.toFixed(1)}%`;
}

function renderInventario() {
  refs.tablaInventario.innerHTML = "";
  refs.selectVentaProducto.innerHTML = '<option value="">Selecciona producto</option>';

  state.inventario.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.nombre}</td>
      <td>${item.cantidad}</td>
      <td>${money(item.costo)}</td>
      <td>${money(item.precio)}</td>
      <td>${money(item.costo * item.cantidad)}</td>
      <td><button type="button" data-remove-inv="${item.id}">Eliminar</button></td>
    `;
    refs.tablaInventario.appendChild(tr);

    if (item.cantidad > 0) {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = `${item.nombre} (Stock: ${item.cantidad})`;
      refs.selectVentaProducto.appendChild(option);
    }
  });
}

function renderVentas() {
  refs.tablaVentas.innerHTML = "";
  state.ventas.forEach((venta) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${new Date(venta.fecha).toLocaleString()}</td>
      <td>${venta.producto}</td>
      <td>${venta.cantidad}</td>
      <td>${money(venta.total)}</td>
      <td>${venta.cliente || "-"}</td>
      <td>${venta.nota || "-"}</td>
    `;
    refs.tablaVentas.appendChild(tr);
  });
}

function renderGastos() {
  refs.tablaGastos.innerHTML = "";
  state.gastos.forEach((gasto) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${gasto.fecha}</td>
      <td>${gasto.concepto}</td>
      <td>${money(gasto.monto)}</td>
    `;
    refs.tablaGastos.appendChild(tr);
  });
}

function renderTareas() {
  refs.listaTareas.innerHTML = "";
  state.tareas
    .slice()
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .forEach((tarea) => {
      const li = document.createElement("li");
      li.className = `todo-item ${tarea.done ? "done" : ""}`;
      li.innerHTML = `
        <span>${tarea.texto} · ${tarea.fecha}</span>
        <div class="todo-actions">
          <button type="button" data-toggle-tarea="${tarea.id}">${tarea.done ? "Reabrir" : "Completar"}</button>
          <button type="button" class="danger" data-delete-tarea="${tarea.id}">Borrar</button>
        </div>
      `;
      refs.listaTareas.appendChild(li);
    });
}

function renderResumen() {
  const ingresos = state.ventas.reduce((acc, v) => acc + v.total, 0);
  const gastos = state.gastos.reduce((acc, g) => acc + g.monto, 0);
  const ganancia = ingresos - gastos;
  const inventarioTotal = state.inventario.reduce((acc, i) => acc + i.cantidad, 0);

  refs.ingresos.textContent = money(ingresos);
  refs.gastos.textContent = money(gastos);
  refs.ganancia.textContent = money(ganancia);
  refs.inventarioTotal.textContent = String(inventarioTotal);
}

function exportarJSON() {
  downloadFile("feria-historia-backup.json", JSON.stringify(state, null, 2), "application/json");
}

function exportarCSVVentas() {
  const header = ["fecha", "producto", "cantidad", "total", "cliente", "nota"];
  const rows = state.ventas.map((v) => [v.fecha, v.producto, v.cantidad, v.total, v.cliente, v.nota]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");

  downloadFile("ventas-feria-historia.csv", csv, "text/csv;charset=utf-8");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function reiniciarTodo() {
  const ok = confirm("¿Seguro que quieres borrar todo el contenido guardado?");
  if (!ok) return;

  state = structuredClone(defaultState);
  saveAndRender();
}

function saveAndRender() {
  saveState();
  renderAll();
}

function renderAll() {
  renderEvento();
  renderInventario();
  renderVentas();
  renderGastos();
  renderTareas();
  renderResumen();

  document.getElementById("gasto-fecha").value ||= todayDate();
  document.getElementById("tarea-fecha").value ||= todayDate();
}

document.addEventListener("click", (e) => {
  const invId = e.target.getAttribute("data-remove-inv");
  if (invId) {
    borrarInventario(invId);
    return;
  }

  const toggleId = e.target.getAttribute("data-toggle-tarea");
  if (toggleId) {
    toggleTarea(toggleId);
    return;
  }

  const deleteId = e.target.getAttribute("data-delete-tarea");
  if (deleteId) {
    borrarTarea(deleteId);
  }
});
