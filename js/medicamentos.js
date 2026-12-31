
const ESTADOS_MED = { actual: "Actual", anterior: "Anterior" };

// Se reutiliza también en diagnosticos.js
function seccionRegistros(titulo, lista, vacio, crearItem) {
  const sec = el("div", "seccion");
  sec.append(el("h3", "seccion-titulo", titulo));
  if (lista.length === 0) {
    sec.append(el("p", "sin-cita", vacio));
  } else {
    lista.forEach(r => sec.append(crearItem(r)));
  }
  return sec;
}

function crearItemMedicamento(m) {
  const item = el("article", "tarjeta");
  item.addEventListener("click", () => {
    location.hash = "persona/" + m.personaId + "/medicamento/" + m.id + "/editar";
  });

  item.append(el("p", "proxima-cita", m.nombre));
  const resumen = [m.dosis, m.horario].filter(Boolean).join(" · ");
  if (resumen) item.append(el("p", "sin-cita", resumen));
  if (m.paraQue) item.append(dato("Para qué", m.paraQue));
  if (m.recetadoPor) item.append(dato("Recetado por", m.recetadoPor));
  if (m.desde) item.append(dato("Desde", formatearSoloFecha(m.desde)));
  if (m.proximaReceta) item.append(dato("Próxima receta o retiro", formatearSoloFecha(m.proximaReceta)));
  return item;
}

function contenidoMedicamentos(persona) {
  const frag = document.createDocumentFragment();

  frag.append(boton("+ Nuevo medicamento", "btn-primario", () => {
    location.hash = "persona/" + persona.id + "/medicamento/nuevo";
  }));

  const propios = medicamentos
    .filter(m => m.personaId === persona.id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  frag.append(
    seccionRegistros("Actuales", propios.filter(m => m.estado === "actual"), "No hay medicamentos actuales", crearItemMedicamento),
    seccionRegistros("Anteriores", propios.filter(m => m.estado === "anterior"), "No hay medicamentos anteriores", crearItemMedicamento)
  );
  return frag;
}

function mostrarFormularioMedicamento(personaId, medId) {
  const persona = personas.find(p => p.id === personaId);
  const existente = medId === null ? null : medicamentos.find(m => m.id === medId && m.personaId === personaId);
  if (!persona || (medId !== null && !existente)) {
    location.hash = persona ? "persona/" + personaId : "";
    return;
  }

  pestanaActiva = "Medicamentos";
  personaActualId = personaId;
  mostrarVista("vista-cita");
  configurarEncabezado(existente ? "Editar medicamento" : "Nuevo medicamento", "← Cancelar", "persona/" + personaId);

  const m = existente || {
    nombre: "", dosis: "", horario: "", paraQue: "", recetadoPor: "",
    desde: "", proximaReceta: "", estado: "actual"
  };

  const vista = document.getElementById("vista-cita");
  vista.innerHTML = "";
  const form = el("form");

  const nombre = inputTexto("text", m.nombre);
  nombre.required = true;
  const dosis = inputTexto("text", m.dosis);
  const horario = inputTexto("text", m.horario);
  const paraQue = inputTexto("text", m.paraQue);
  const recetadoPor = inputTexto("text", m.recetadoPor);
  const desde = inputTexto("date", m.desde);
  const proximaReceta = inputTexto("date", m.proximaReceta);
  const estado = el("select");
  Object.keys(ESTADOS_MED).forEach(clave => {
    const op = el("option", "", ESTADOS_MED[clave]);
    op.value = clave;
    estado.append(op);
  });
  estado.value = m.estado;

  const bloque = el("div", "bloque");
  bloque.append(
    el("h3", "", "Datos del medicamento"),
    campo("Nombre *", nombre),
    campo("Dosis", dosis),
    campo("Horario", horario),
    campo("Para qué es", paraQue),
    campo("Recetado por", recetadoPor),
    campo("Desde cuándo", desde),
    campo("Próxima receta o retiro en farmacia", proximaReceta),
    campo("Estado", estado)
  );

  const acciones = el("div", "acciones");
  const guardar = el("button", "btn-primario", "Guardar");
  guardar.type = "submit";
  acciones.append(guardar, boton("Cancelar", "btn-secundario", () => { location.hash = "persona/" + personaId; }));
  if (existente) {
    acciones.append(boton("Eliminar", "btn-peligro", () => {
      if (confirm("¿Eliminar este medicamento?")) {
        medicamentos.splice(medicamentos.indexOf(existente), 1);
        location.hash = "persona/" + personaId;
      }
    }));
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const nuevosDatos = {
      nombre: nombre.value.trim(),
      dosis: dosis.value.trim(),
      horario: horario.value.trim(),
      paraQue: paraQue.value.trim(),
      recetadoPor: recetadoPor.value.trim(),
      desde: desde.value,
      proximaReceta: proximaReceta.value,
      estado: estado.value
    };
    if (existente) {
      Object.assign(existente, nuevosDatos);
    } else {
      medicamentos.push({ id: siguienteId(medicamentos), personaId: personaId, ...nuevosDatos });
    }
    location.hash = "persona/" + personaId;
  });

  form.append(bloque, acciones);
  vista.append(form);
}