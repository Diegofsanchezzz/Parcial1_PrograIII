const URL_API = "https://examenesutn.vercel.app/api/PersonaCiudadanoExtranjero";
let personas = [];
let modo = "alta";
let personaSeleccionada = null;

document.addEventListener("DOMContentLoaded", () => {
  obtenerPersonas();

  document.getElementById("btn-agregar").addEventListener("click", mostrarFormularioAlta);
  document.getElementById("btn-cancelar").addEventListener("click", cancelarABM);
  document.getElementById("btn-aceptar").addEventListener("click", aceptarABM);
  document.getElementById("tipo").addEventListener("change", actualizarCamposExtra);
});

async function obtenerPersonas() {
  mostrarSpinner(true);
  try {
    const res = await fetch(URL_API);
    const data = await res.json();
    personas = data.map(p => {
      if (p.dni !== undefined) return new Ciudadano(p.id, p.nombre, p.apellido, p.fechaNacimiento, p.dni);
      return new Extranjero(p.id, p.nombre, p.apellido, p.fechaNacimiento, p.paisOrigen);
    });
    mostrarTabla();
  } catch (e) {
    alert("Error al obtener datos");
  } finally {
    mostrarSpinner(false);
  }
}

function mostrarTabla() {
  const tbody = document.getElementById("tabla-personas");
  tbody.innerHTML = "";

  personas.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.nombre}</td>
      <td>${p.apellido}</td>
      <td>${p.fechaNacimiento}</td>
      <td>${p instanceof Ciudadano ? p.dni : "N/A"}</td>
      <td>${p instanceof Extranjero ? p.paisOrigen : "N/A"}</td>
      <td><button class="btn btn-warning btn-sm" onclick="modificar(${p.id})">Modificar</button></td>
      <td><button class="btn btn-danger btn-sm" onclick="eliminar(${p.id})">Eliminar</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function mostrarFormularioAlta() {
  modo = "alta";
  personaSeleccionada = null;
  document.getElementById("titulo-abm").textContent = "Alta";
  document.getElementById("form-lista").classList.add("d-none");
  document.getElementById("form-abm").classList.remove("d-none");
  document.getElementById("form-persona").reset();
  actualizarCamposExtra();
}

function cancelarABM() {
  document.getElementById("form-abm").classList.add("d-none");
  document.getElementById("form-lista").classList.remove("d-none");
}

function actualizarCamposExtra() {
  const tipo = document.getElementById("tipo").value;
  const extra = document.getElementById("extraCampos");
  extra.innerHTML = "";

  if (tipo === "ciudadano") {
    extra.innerHTML = `<label>DNI:</label><input type="number" id="dni" class="form-control" required>`;
  } else {
    extra.innerHTML = `<label>País Origen:</label><input type="text" id="paisOrigen" class="form-control" required>`;
  }
}

async function aceptarABM() {
  const nombre = document.getElementById("nombre").value.trim();
  const apellido = document.getElementById("apellido").value.trim();
  const fecha = document.getElementById("fechaNacimiento").value;
  const tipo = document.getElementById("tipo").value;
  const id = document.getElementById("id").value;

  if (!nombre || !apellido || !fecha) {
    alert("Complete todos los campos obligatorios");
    return;
  }

  mostrarSpinner(true);

  let cuerpo = { nombre, apellido, fechaNacimiento: Number(fecha) };
  if (tipo === "ciudadano") cuerpo.dni = Number(document.getElementById("dni").value);
  else cuerpo.paisOrigen = document.getElementById("paisOrigen").value;

  let metodo = "";
  let url = URL_API;

  if (modo === "alta") {
    metodo = "POST";
  } else if (modo === "modificacion") {
    metodo = "PUT";
    cuerpo.id = Number(id);
  }

  try {
    const res = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo)
    });

    if (res.ok) {
      if (modo === "alta") {
        const nuevoID = Math.max(...personas.map(p => p.id)) + 1;
        if (tipo === "ciudadano") {
          personas.push(new Ciudadano(nuevoID, nombre, apellido, fecha, cuerpo.dni));
        } else {
          personas.push(new Extranjero(nuevoID, nombre, apellido, fecha, cuerpo.paisOrigen));
        }
      } else if (modo === "modificacion") {
        const idx = personas.findIndex(p => p.id == id);
        if (idx !== -1) {
          if (tipo === "ciudadano") {
            personas[idx] = new Ciudadano(Number(id), nombre, apellido, fecha, cuerpo.dni);
          } else {
            personas[idx] = new Extranjero(Number(id), nombre, apellido, fecha, cuerpo.paisOrigen);
          }
        }
      }

      mostrarTabla();
      cancelarABM();
      alert("Operación realizada correctamente");
    } else {
      alert("Error en la operación");
    }
  } catch (e) {
    alert("Error de conexión");
  } finally {
    mostrarSpinner(false);
  }
}

function modificar(id) {
  const p = personas.find(x => x.id === id);
  if (!p) return;

  modo = "modificacion";
  personaSeleccionada = p;

  document.getElementById("titulo-abm").textContent = "Modificación";
  document.getElementById("form-lista").classList.add("d-none");
  document.getElementById("form-abm").classList.remove("d-none");

  document.getElementById("id").value = p.id;
  document.getElementById("nombre").value = p.nombre;
  document.getElementById("apellido").value = p.apellido;
  document.getElementById("fechaNacimiento").value = p.fechaNacimiento;

  const tipoSelect = p instanceof Ciudadano ? "ciudadano" : "extranjero";
  document.getElementById("tipo").value = tipoSelect;
  actualizarCamposExtra();

  if (tipoSelect === "ciudadano") document.getElementById("dni").value = p.dni;
  else document.getElementById("paisOrigen").value = p.paisOrigen;
}

async function eliminar(id) {
  if (!confirm("¿Desea eliminar este registro?")) return;
  mostrarSpinner(true);
  try {
    const res = await fetch(URL_API, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: Number(id) })
    });

    if (res.ok || res.status === 404) {
      personas = personas.filter(p => p.id !== id);
      mostrarTabla();
      alert("Elemento eliminado correctamente");
    } else {
      alert("Error al eliminar");
    }
  } catch (e) {

    personas = personas.filter(p => p.id !== id);
    mostrarTabla();
    alert("Elemento eliminado (sin conexión a API, simulado)");
  } finally {
    mostrarSpinner(false);
  }
}

function mostrarSpinner(visible) {
  document.getElementById("spinner").classList.toggle("d-none", !visible);
}
