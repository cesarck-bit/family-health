
const ESTADOS_DIAG = { activo: "Activo", controlado: "Controlado", resuelto: "Resuelto" };

function crearItemDiagnostico(d) {
  const item = el("article", "tarjeta");
  item.addEventListener("click", () => {
    location.hash = "persona/" + d.personaId + "/diagnostico/" + d.id + "/editar";
  });

  const titulo = el("p", "proxima-cita", d.nombre);
  titulo.append(el("span", "insignia", ESTADOS_DIAG[d.estado]));
  item.append(titulo);
  if (d.fecha) item.append(dato("Fecha", formatearSoloFecha(d.fecha)));
  if (d.notas) item.append(dato("Notas", d.notas));
  return item;
}

function contenidoDiagnosticos(persona) {
  const frag = document.createDocumentFragment();

  frag.append(boton("+ Nuevo diagnóstico", "btn-primario", () => {
    location.hash = "persona/" + persona.id + "/diagnostico/nuevo";
  }));

  const propios = diagnosticos
    .filter(d => d.personaId === persona.id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const vigentes = propios
    .filter(d => d.estado !== "resuelto")
    .sort((a, b) => (a.estado === "activo" ? 0 : 1) - (b.estado === "activo" ? 0 : 1));

  frag.append(
    seccionRegistros("Activos y controlados", vigentes, "No hay diagnósticos vigentes", crearItemDiagnostico),
    seccionRegistros("Resueltos", propios.filter(d => d.estado === "resuelto"), "No hay diagnósticos resueltos", crearItemDiagnostico)
  );
  return frag;
}

function mostrarFormularioDiagnostico(personaId, diagId) {
  const persona = personas.find(p => p.id === personaId);
  const existente = diagId === null ? null : diagnosticos.find(d => d.id === diagId && d.personaId === personaId);
  if (!persona || (diagId !== null && !existente)) {
    location.hash = persona ? "persona/" + personaId : "";
    return;
  }

  pestanaActiva = "Diagnósticos";
  personaActualId = personaId;
  mostrarVista("vista-cita");
  configurarEncabezado(existente ? "Editar diagnóstico" : "Nuevo diagnóstico", "← Cancelar", "persona/" + personaId);

  const d = existente || { nombre: "", fecha: "", estado: "activo", notas: "" };

  const vista = document.getElementById("vista-cita");
  vista.innerHTML = "";
  const form = el("form");

  const nombre = inputTexto("text", d.nombre);
  nombre.required = true;
  const fecha = inputTexto("date", d.fecha);
  const estado = el("select");
  Object.keys(ESTADOS_DIAG).forEach(clave => {
    const op = el("option", "", ESTADOS_DIAG[clave]);
    op.value = clave;
    estado.append(op);
  });
  estado.value = d.estado;
  const notas = areaTexto(d.notas);

  const bloque = el("div", "bloque");
  bloque.append(
    el("h3", "", "Datos del diagnóstico"),
    campo("Nombre *", nombre),
    campo("Fecha", fecha),
    campo("Estado", estado),
    campo("Notas", notas)
  );

  const acciones = el("div", "acciones");
  const guardar = el("button", "btn-primario", "Guardar");
  guardar.type = "submit";
  acciones.append(guardar, boton("Cancelar", "btn-secundario", () => { location.hash = "persona/" + personaId; }));
  if (existente) {
    acciones.append(boton("Eliminar", "btn-peligro", () => {
      if (confirm("¿Eliminar este diagnóstico?")) {
        diagnosticos.splice(diagnosticos.indexOf(existente), 1);
        location.hash = "persona/" + personaId;
      }
    }));
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const nuevosDatos = {
      nombre: nombre.value.trim(),
      fecha: fecha.value,
      estado: estado.value,
      notas: notas.value.trim()
    };
    if (existente) {
      Object.assign(existente, nuevosDatos);
    } else {
      diagnosticos.push({ id: siguienteId(diagnosticos), personaId: personaId, ...nuevosDatos });
    }
    location.hash = "persona/" + personaId;
  });

  form.append(bloque, acciones);
  vista.append(form);
}
