
const usuariosIniciales = [
  { usuario: "duenio1", clave: "1234", rol: "dueno" },
  { usuario: "duenio2", clave: "1234", rol: "dueno" },
  { usuario: "duenio3", clave: "1234", rol: "dueno" },
  { usuario: "duenio4", clave: "1234", rol: "dueno" },
  { usuario: "duenio5", clave: "1234", rol: "dueno" },
  { usuario: "user1", clave: "1234", rol: "vendedor" },
  { usuario: "user2", clave: "1234", rol: "vendedor" },
  { usuario: "user3", clave: "1234", rol: "vendedor" },
  { usuario: "user4", clave: "1234", rol: "vendedor" },
  { usuario: "user5", clave: "1234", rol: "vendedor" },
  { usuario: "user6", clave: "1234", rol: "vendedor" },
  { usuario: "user7", clave: "1234", rol: "vendedor" },
  { usuario: "user8", clave: "1234", rol: "vendedor" },
  { usuario: "user9", clave: "1234", rol: "vendedor" },
  { usuario: "user10", clave: "1234", rol: "vendedor" },
];

if (!localStorage.getItem("usuarios")) {
  localStorage.setItem("usuarios", JSON.stringify(usuariosIniciales));
}

let usuarioActual = null;

function login() {
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;
  const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
  const encontrado = usuarios.find(u => u.usuario === user && u.clave === pass);

  if (encontrado) {
    usuarioActual = encontrado;
    document.getElementById("login-container").style.display = "none";
    document.getElementById("app").style.display = "block";
    document.getElementById("info-usuario").innerText = "Bienvenido, " + usuarioActual.usuario;
    if (usuarioActual.rol === "dueno") {
      document.getElementById("guardar-dia").style.display = "inline-block";
      document.getElementById("borrar-historial").style.display = "inline-block";
    }
    cargarHistorial();
  } else {
    document.getElementById("login-error").innerText = "Credenciales incorrectas";
  }
}

function registrarVenta() {
  const user = document.getElementById("inputUser").value;
  const prod = document.getElementById("inputProducto").value;
  const precioUnit = document.getElementById("inputPrecioUnit").value;
  const precioTotal = document.getElementById("inputTotal").value;
  const fecha = new Date().toLocaleString();

  const fila = { user, prod, precioUnit, precioTotal, fecha };
  const historial = JSON.parse(localStorage.getItem("historialVentas") || "[]");
  historial.push(fila);
  localStorage.setItem("historialVentas", JSON.stringify(historial));
  cargarHistorial();
}

function cargarHistorial() {
  const historial = JSON.parse(localStorage.getItem("historialVentas") || "[]");
  const cuerpo = document.querySelector("#tablaVentas tbody");
  cuerpo.innerHTML = "";
  historial.forEach(item => {
    const fila = `<tr>
      <td>${item.user}</td>
      <td>${item.prod}</td>
      <td>${item.precioUnit}</td>
      <td>${item.precioTotal}</td>
      <td>${item.fecha}</td>
    </tr>`;
    cuerpo.innerHTML += fila;
  });
}

function exportarExcel() {
  const data = JSON.parse(localStorage.getItem("historialVentas") || "[]");
  let csv = "Usuario,Producto,Precio Unitario,Precio Total,Fecha\n";
  data.forEach(d => {
    csv += `${d.user},${d.prod},${d.precioUnit},${d.precioTotal},${d.fecha}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ventas.csv";
  a.click();
}

function guardarDia() {
  alert("Día guardado correctamente (simulado).");
}

function borrarHistorial() {
  if (confirm("¿Seguro que deseas borrar todo el historial?")) {
    localStorage.removeItem("historialVentas");
    cargarHistorial();
  }
}
