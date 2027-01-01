

const PESTANAS = ["Resumen", "Citas", "Medicamentos", "Diagnósticos"];
const ESTADOS_CITA = { proxima: "Próxima", realizada: "Realizada", cancelada: "Cancelada" };
let pestanaActiva = "Resumen";
let personaActualId = null;
let destinoVolver = "";

// ---------- Utilidades ----------
function el(tag, clase, texto) {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function boton(texto, clase, accion) {
  const b = el("button", clase, texto);
  b.type = "button";
  b.addEventListener("click", accion);
  return b;
}

function proximaCita(personaId) {
  const ahora = new Date();
  return citas
    .filter(c => c.personaId === personaId && c.estado === "proxima" && new Date(c.fecha) >= ahora)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))[0] || null;
}

function formatearFecha(iso) {
  const fecha = new Date(iso);
  const dia = fecha.toLocaleDateString("es-CR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const hora = fecha.toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" });
  return dia + ", " + hora;
}

function formatearSoloFecha(iso) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-CR", { day: "numeric", month: "long", year: "numeric" });
}

function calcularEdad(iso) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  const hoy = new Date();
  let edad = hoy.getFullYear() - anio;
  if (hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia)) edad--;
  return edad;
}

function dato(etiqueta, valor) {
  const p = el("p", "dato");
  p.append(el("span", "etiqueta", etiqueta), document.createTextNode(valor || "—"));
  return p;
}

function siguienteId(lista) {
  return lista.reduce((max, x) => Math.max(max, x.id), 0) + 1;
}

function mostrarVista(id) {
  ["vista-inicio", "vista-persona", "vista-cita"].forEach(v => {
    document.getElementById(v).hidden = (v !== id);
  });
}

function configurarEncabezado(titulo, textoVolver, destino) {
  document.getElementById("titulo").textContent = titulo;
  const btn = document.getElementById("btn-volver");
  btn.hidden = (destino === null);
  btn.textContent = textoVolver;
  destinoVolver = destino;
}

// ---------- Vista inicio ----------
function crearTarjeta(persona) {
  const tarjeta = el("article", "tarjeta");
  tarjeta.addEventListener("click", () => { location.hash = "persona/" + persona.id; });

  const cita = proximaCita(persona.id);
  const detalle = cita
    ? el("p", "proxima-cita", formatearFecha(cita.fecha) + " · " + cita.especialidad + " · " + cita.lugar)
    : el("p", "sin-cita", "Sin citas próximas");

  tarjeta.append(el("h2", "", persona.nombre), el("p", "etiqueta", "Próxima cita"), detalle);
  return tarjeta;
}

function mostrarInicio() {
  personaActualId = null;
  mostrarVista("vista-inicio");
  configurarEncabezado("Salud Familia", "", null);

  const contenedor = document.getElementById("lista-personas");
  contenedor.innerHTML = "";
  personas.forEach(p => contenedor.appendChild(crearTarjeta(p)));
}

// ---------- Vista persona: pestañas ----------

function contenidoResumen(persona) {
  const frag = document.createDocumentFragment();

  const datos = el("div", "bloque");
  datos.append(el("h3", "", "Datos básicos"));
  const nacimiento = persona.fechaNacimiento
    ? formatearSoloFecha(persona.fechaNacimiento) + " (" + calcularEdad(persona.fechaNacimiento) + " años)"
    : "";
  datos.append(
    dato("Fecha de nacimiento", nacimiento),
    dato("Cédula", persona.cedula),
    dato("EBAIS o clínica", persona.ebais)
  );

  const alergias = el("div", "bloque");
  alergias.append(el("h3", "", "Alergias"), el("p", "dato", persona.alergias || "Ninguna registrada"));

  const diag = el("div", "bloque");
  diag.append(el("h3", "", "Diagnósticos principales"));
  const lista = diagnosticos.filter(d => d.personaId === persona.id && d.estado !== "resuelto");
  if (lista.length === 0) {
    diag.append(el("p", "dato", "Ninguno registrado"));
  } else {
    lista.forEach(d => {
      const p = el("p", "dato", d.nombre);
      p.append(el("span", "insignia", d.estado));
      diag.append(p);
    });
  }

  const editar = boton("Editar datos", "btn-secundario", () => {
    location.hash = "persona/" + persona.id + "/editar";
  });

  const llevar = boton("Llevar a la cita", "btn-primario", () => {
    location.hash = "persona/" + persona.id + "/llevar";
  });

  frag.append(llevar, datos, alergias, diag, editar);
  return frag;
}

function crearItemCita(c) {
  const item = el("article", "tarjeta");
  item.addEventListener("click", () => { location.hash = "persona/" + c.personaId + "/cita/" + c.id; });

  const titulo = el("p", "proxima-cita", c.especialidad);
  if (c.estado === "proxima" && new Date(c.fecha) < new Date()) {
    titulo.append(el("span", "insignia alerta", "Fecha pasada"));
  }
  if (c.estado === "cancelada") {
    titulo.append(el("span", "insignia", "Cancelada"));
  }

  item.append(titulo, el("p", "sin-cita", formatearFecha(c.fecha) + (c.lugar ? " · " + c.lugar : "")));

  if (c.documentos.length > 0) {
    const listos = c.documentos.filter(d => d.listo).length;
    item.append(el("p", "etiqueta", "Documentos: " + listos + " de " + c.documentos.length + " listos"));
  }
  return item;
}

function seccionCitas(titulo, lista, vacio) {
  const sec = el("div", "seccion");
  sec.append(el("h3", "seccion-titulo", titulo));
  if (lista.length === 0) {
    sec.append(el("p", "sin-cita", vacio));
  } else {
    lista.forEach(c => sec.append(crearItemCita(c)));
  }
  return sec;
}

function contenidoCitas(persona) {
  const frag = document.createDocumentFragment();

  frag.append(boton("+ Nueva cita", "btn-primario", () => {
    location.hash = "persona/" + persona.id + "/cita/nueva";
  }));

  const propias = citas.filter(c => c.personaId === persona.id);
  const proximas = propias
    .filter(c => c.estado === "proxima")
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  const historial = propias
    .filter(c => c.estado !== "proxima")
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  frag.append(
    seccionCitas("Próximas", proximas, "No hay citas próximas"),
    seccionCitas("Historial", historial, "Todavía no hay historial")
  );
  return frag;
}

function contenidoPendiente(nombre) {
  return el("p", "pendiente", nombre + " estará disponible en un próximo paso.");
}

function mostrarPestana(persona) {
  const barra = document.getElementById("pestanas");
  barra.innerHTML = "";
  PESTANAS.forEach(nombre => {
    const btn = el("button", "pestana" + (nombre === pestanaActiva ? " activa" : ""), nombre);
    btn.type = "button";
    btn.addEventListener("click", () => { pestanaActiva = nombre; mostrarPestana(persona); });
    barra.append(btn);
  });

  const contenido = document.getElementById("contenido-pestana");
  contenido.innerHTML = "";
  if (pestanaActiva === "Resumen") {
    contenido.append(contenidoResumen(persona));
  } else if (pestanaActiva === "Citas") {
    contenido.append(contenidoCitas(persona));
  } else if (pestanaActiva === "Medicamentos") {
    contenido.append(contenidoMedicamentos(persona));
  } else {
    contenido.append(contenidoDiagnosticos(persona));
  }
}

function mostrarPersona(id) {
  const persona = personas.find(p => p.id === id);
  if (!persona) { location.hash = ""; return; }

  if (personaActualId !== id) {
    pestanaActiva = "Resumen";
    personaActualId = id;
  }
  mostrarVista("vista-persona");
  configurarEncabezado(persona.nombre, "← Inicio", "");
  mostrarPestana(persona);
}

// ---------- Detalle de cita ----------
function mostrarCita(personaId, citaId) {
  const persona = personas.find(p => p.id === personaId);
  const cita = citas.find(c => c.id === citaId && c.personaId === personaId);
  if (!persona || !cita) { location.hash = persona ? "persona/" + personaId : ""; return; }

  pestanaActiva = "Citas";
  personaActualId = personaId;
  mostrarVista("vista-cita");
  configurarEncabezado(persona.nombre, "← Citas", "persona/" + personaId);

  const vista = document.getElementById("vista-cita");
  vista.innerHTML = "";

  const datos = el("div", "bloque");
  datos.append(el("h3", "", cita.especialidad));
  datos.append(
    dato("Estado", ESTADOS_CITA[cita.estado]),
    dato("Fecha y hora", formatearFecha(cita.fecha)),
    dato("Lugar", cita.lugar),
    dato("Médico", cita.medico),
    dato("Motivo", cita.motivo),
    dato("Notas antes de la cita", cita.notasAntes)
  );

  const docs = el("div", "bloque");
  docs.append(el("h3", "", "Documentos a presentar"));
  if (cita.documentos.length === 0) docs.append(el("p", "dato", "Ninguno"));
  cita.documentos.forEach(d => {
    const fila = el("label", "doc-fila");
    const check = el("input");
    check.type = "checkbox";
    check.checked = d.listo;
    const nombre = el("span", d.listo ? "doc-hecho" : "", d.nombre);
    check.addEventListener("change", () => {
      d.listo = check.checked;
      nombre.className = d.listo ? "doc-hecho" : "";
    });
    fila.append(check, nombre);
    docs.append(fila);
  });

  const despues = el("div", "bloque");
  despues.append(
    el("h3", "", "Después de la cita"),
    dato("Qué dijo el médico", cita.queDijo),
    dato("Cambios de medicamento", cita.cambiosMedicamento),
    dato("Siguiente cita", cita.siguienteCita ? formatearFecha(cita.siguienteCita) : "")
  );

  const acciones = el("div", "acciones");
  acciones.append(boton("Editar", "btn-primario", () => {
    location.hash = "persona/" + personaId + "/cita/" + citaId + "/editar";
  }));
  if (cita.estado === "proxima") {
    acciones.append(boton("Marcar como realizada", "btn-secundario", () => {
      cita.estado = "realizada";
      mostrarCita(personaId, citaId);
    }));
    acciones.append(boton("Cancelar cita", "btn-secundario", () => {
      cita.estado = "cancelada";
      mostrarCita(personaId, citaId);
    }));
  }
  acciones.append(boton("Eliminar", "btn-peligro", () => {
    if (confirm("¿Eliminar esta cita?")) {
      citas.splice(citas.indexOf(cita), 1);
      location.hash = "persona/" + personaId;
    }
  }));

  vista.append(datos, docs, despues, acciones);
}

// ---------- Formulario de cita (nueva o editar) ----------
function campo(etiqueta, input) {
  const label = el("label", "campo");
  label.append(el("span", "etiqueta", etiqueta), input);
  return label;
}

function inputTexto(tipo, valor) {
  const i = el("input");
  i.type = tipo;
  i.value = valor || "";
  return i;
}

function areaTexto(valor) {
  const t = el("textarea");
  t.rows = 3;
  t.value = valor || "";
  return t;
}

function mostrarFormularioCita(personaId, citaId) {
  const persona = personas.find(p => p.id === personaId);
  const existente = citaId === null ? null : citas.find(c => c.id === citaId && c.personaId === personaId);
  if (!persona || (citaId !== null && !existente)) {
    location.hash = persona ? "persona/" + personaId : "";
    return;
  }

  pestanaActiva = "Citas";
  personaActualId = personaId;
  mostrarVista("vista-cita");
  configurarEncabezado(
    existente ? "Editar cita" : "Nueva cita",
    "← Cancelar",
    existente ? "persona/" + personaId + "/cita/" + citaId : "persona/" + personaId
  );

  const c = existente || {
    fecha: "", lugar: "", especialidad: "", medico: "", motivo: "", notasAntes: "",
    estado: "proxima", documentos: [], queDijo: "", cambiosMedicamento: "", siguienteCita: ""
  };
  const docs = c.documentos.map(d => ({ nombre: d.nombre, listo: d.listo }));

  const vista = document.getElementById("vista-cita");
  vista.innerHTML = "";
  const form = el("form");

  // Datos de la cita
  const fecha = inputTexto("datetime-local", c.fecha);
  fecha.required = true;
  const especialidad = inputTexto("text", c.especialidad);
  especialidad.required = true;
  const lugar = inputTexto("text", c.lugar);
  const medico = inputTexto("text", c.medico);
  const motivo = inputTexto("text", c.motivo);
  const notasAntes = areaTexto(c.notasAntes);
  const estado = el("select");
  Object.keys(ESTADOS_CITA).forEach(clave => {
    const op = el("option", "", ESTADOS_CITA[clave]);
    op.value = clave;
    estado.append(op);
  });
  estado.value = c.estado;

  const bloqueDatos = el("div", "bloque");
  bloqueDatos.append(
    el("h3", "", "Datos de la cita"),
    campo("Fecha y hora *", fecha),
    campo("Especialidad *", especialidad),
    campo("Lugar", lugar),
    campo("Médico", medico),
    campo("Motivo", motivo),
    campo("Notas antes de la cita", notasAntes),
    campo("Estado", estado)
  );

  // Documentos a presentar
  const bloqueDocs = el("div", "bloque");
  bloqueDocs.append(el("h3", "", "Documentos a presentar"));
  const listaDocs = el("div");

  function dibujarDocs() {
    listaDocs.innerHTML = "";
    docs.forEach((d, i) => {
      const fila = el("div", "doc-fila");
      const check = el("input");
      check.type = "checkbox";
      check.checked = d.listo;
      check.title = "Listo";
      check.addEventListener("change", () => { d.listo = check.checked; });
      const nombre = inputTexto("text", d.nombre);
      nombre.placeholder = "Nombre del documento";
      nombre.addEventListener("input", () => { d.nombre = nombre.value; });
      const quitar = boton("✕", "btn-quitar", () => { docs.splice(i, 1); dibujarDocs(); });
      quitar.setAttribute("aria-label", "Quitar documento");
      fila.append(check, nombre, quitar);
      listaDocs.append(fila);
    });
  }
  dibujarDocs();

  bloqueDocs.append(
    listaDocs,
    boton("+ Agregar documento", "btn-secundario", () => {
      docs.push({ nombre: "", listo: false });
      dibujarDocs();
    })
  );

  // Después de la cita
  const queDijo = areaTexto(c.queDijo);
  const cambios = areaTexto(c.cambiosMedicamento);
  const siguiente = inputTexto("datetime-local", c.siguienteCita);

  const bloqueDespues = el("div", "bloque");
  bloqueDespues.append(
    el("h3", "", "Después de la cita"),
    campo("Qué dijo el médico", queDijo),
    campo("Cambios de medicamento", cambios),
    campo("Fecha de la siguiente cita", siguiente)
  );

  // Botones
  const acciones = el("div", "acciones");
  const guardar = el("button", "btn-primario", "Guardar");
  guardar.type = "submit";
  acciones.append(guardar, boton("Cancelar", "btn-secundario", () => { location.hash = destinoVolver; }));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const nuevosDatos = {
      fecha: fecha.value,
      especialidad: especialidad.value.trim(),
      lugar: lugar.value.trim(),
      medico: medico.value.trim(),
      motivo: motivo.value.trim(),
      notasAntes: notasAntes.value.trim(),
      estado: estado.value,
      documentos: docs
        .map(d => ({ nombre: d.nombre.trim(), listo: d.listo }))
        .filter(d => d.nombre !== ""),
      queDijo: queDijo.value.trim(),
      cambiosMedicamento: cambios.value.trim(),
      siguienteCita: siguiente.value
    };

    if (existente) {
      Object.assign(existente, nuevosDatos);
      location.hash = "persona/" + personaId + "/cita/" + citaId;
    } else {
      citas.push({ id: siguienteId(citas), personaId: personaId, ...nuevosDatos });
      location.hash = "persona/" + personaId;
    }
  });

  form.append(bloqueDatos, bloqueDocs, bloqueDespues, acciones);
  vista.append(form);
}

// ---------- Navegación ----------
function navegar() {
  const p = location.hash.slice(1).split("/");
  if (p[0] === "persona" && p[1]) {
    if (p[1] === "nueva") return mostrarFormularioPersona(null);
    const personaId = Number(p[1]);
    if (p[2] === "editar") return mostrarFormularioPersona(personaId);
     if (p[2] === "llevar") return mostrarLlevarCita(personaId);
    if (p[2] === "cita") {
      if (p[3] === "nueva") return mostrarFormularioCita(personaId, null);
      const citaId = Number(p[3]);
      if (p[4] === "editar") return mostrarFormularioCita(personaId, citaId);
      return mostrarCita(personaId, citaId);
    }
    if (p[2] === "medicamento") {
      if (p[3] === "nuevo") return mostrarFormularioMedicamento(personaId, null);
      if (p[4] === "editar") return mostrarFormularioMedicamento(personaId, Number(p[3]));
    }
    if (p[2] === "diagnostico") {
      if (p[3] === "nuevo") return mostrarFormularioDiagnostico(personaId, null);
      if (p[4] === "editar") return mostrarFormularioDiagnostico(personaId, Number(p[3]));
    }
    return mostrarPersona(personaId);
  }
  mostrarInicio();
}

document.getElementById("btn-volver").addEventListener("click", () => { location.hash = destinoVolver; });
window.addEventListener("hashchange", navegar);
navegar();