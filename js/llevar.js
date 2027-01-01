
function mostrarLlevarCita(personaId) {
  const persona = personas.find(p => p.id === personaId);
  if (!persona) { location.hash = ""; return; }

  pestanaActiva = "Resumen";
  personaActualId = personaId;
  mostrarVista("vista-cita");
  configurarEncabezado("Llevar a la cita", "← Resumen", "persona/" + personaId);

  const vista = document.getElementById("vista-cita");
  vista.innerHTML = "";

  // Encabezado de la hoja
  const hoja = el("div", "hoja");
  hoja.append(el("h2", "hoja-nombre", persona.nombre));
  const edad = persona.fechaNacimiento ? calcularEdad(persona.fechaNacimiento) + " años" : "";
  const linea = [edad, persona.cedula ? "Cédula " + persona.cedula : "", persona.ebais]
    .filter(Boolean)
    .join(" · ");
  if (linea) hoja.append(el("p", "dato", linea));
  hoja.append(el("p", "etiqueta", "Generado el " +
    new Date().toLocaleDateString("es-CR", { day: "numeric", month: "long", year: "numeric" })));

  // Alergias
  const alergias = el("div", "bloque");
  alergias.append(el("h3", "", "Alergias"), el("p", "dato", persona.alergias || "Ninguna registrada"));

  // Diagnósticos activos y controlados
  const diag = el("div", "bloque");
  diag.append(el("h3", "", "Diagnósticos"));
  const vigentes = diagnosticos.filter(d => d.personaId === persona.id && d.estado !== "resuelto");
  if (vigentes.length === 0) {
    diag.append(el("p", "dato", "Ninguno registrado"));
  } else {
    vigentes.forEach(d => {
      const p = el("p", "dato");
      p.append(el("strong", "", d.nombre), el("span", "insignia", ESTADOS_DIAG[d.estado]));
      const detalle = [d.fecha ? "Desde " + formatearSoloFecha(d.fecha) : "", d.notas].filter(Boolean).join(" · ");
      if (detalle) p.append(el("span", "etiqueta", detalle));
      diag.append(p);
    });
  }

  // Medicamentos actuales
  const meds = el("div", "bloque");
  meds.append(el("h3", "", "Medicamentos actuales"));
  const actuales = medicamentos.filter(m => m.personaId === persona.id && m.estado === "actual");
  if (actuales.length === 0) {
    meds.append(el("p", "dato", "Ninguno registrado"));
  } else {
    actuales.forEach(m => {
      const p = el("p", "dato");
      p.append(el("strong", "", m.nombre));
      const detalle = [m.dosis, m.horario].filter(Boolean).join(" · ") + (m.paraQue ? " — " + m.paraQue : "");
      if (detalle) p.append(el("span", "etiqueta", detalle));
      meds.append(p);
    });
  }

  const acciones = el("div", "acciones no-imprimir");
  acciones.append(boton("Imprimir o guardar como PDF", "btn-primario", () => window.print()));

  vista.append(hoja, alergias, diag, meds, acciones);
}
