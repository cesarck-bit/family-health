document.getElementById("btn-agregar").addEventListener("click", () => {
  location.hash = "persona/nueva";
});

function mostrarFormularioPersona(personaId) {
  const existente = personaId === null ? null : personas.find(p => p.id === personaId);
  if (personaId !== null && !existente) { location.hash = ""; return; }

  pestanaActiva = "Resumen";
  personaActualId = personaId;
  mostrarVista("vista-cita");
  configurarEncabezado(
    existente ? "Editar datos" : "Nueva persona",
    "← Cancelar",
    existente ? "persona/" + personaId : ""
  );

  const p = existente || { nombre: "", fechaNacimiento: "", cedula: "", ebais: "", alergias: "" };

  const vista = document.getElementById("vista-cita");
  vista.innerHTML = "";
  const form = el("form");

  const nombre = inputTexto("text", p.nombre);
  nombre.required = true;
  const fechaNacimiento = inputTexto("date", p.fechaNacimiento);
  const cedula = inputTexto("text", p.cedula);
  const ebais = inputTexto("text", p.ebais);
  const alergias = areaTexto(p.alergias);

  const bloque = el("div", "bloque");
  bloque.append(
    el("h3", "", "Datos de la persona"),
    campo("Nombre *", nombre),
    campo("Fecha de nacimiento", fechaNacimiento),
    campo("Cédula", cedula),
    campo("EBAIS o clínica asignada", ebais),
    campo("Alergias", alergias)
  );

  const acciones = el("div", "acciones");
  const guardar = el("button", "btn-primario", "Guardar");
  guardar.type = "submit";
  acciones.append(guardar, boton("Cancelar", "btn-secundario", () => { location.hash = destinoVolver; }));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const nuevosDatos = {
      nombre: nombre.value.trim(),
      fechaNacimiento: fechaNacimiento.value,
      cedula: cedula.value.trim(),
      ebais: ebais.value.trim(),
      alergias: alergias.value.trim()
    };
    if (existente) {
      Object.assign(existente, nuevosDatos);
      location.hash = "persona/" + personaId;
    } else {
      const nueva = { id: siguienteId(personas), ...nuevosDatos };
      personas.push(nueva);
      location.hash = "persona/" + nueva.id;
    }
  });

  form.append(bloque, acciones);
  vista.append(form);
}