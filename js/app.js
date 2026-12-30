

function proximaCita(personaId) {
  const ahora = new Date();
  const futuras = citas
    .filter(c => c.personaId === personaId && c.estado === "proxima" && new Date(c.fecha) >= ahora)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  return futuras[0] || null;
}

function formatearFecha(iso) {
  const fecha = new Date(iso);
  const dia = fecha.toLocaleDateString("es-CR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const hora = fecha.toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" });
  return dia + ", " + hora;
}

function crearTarjeta(persona) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  const titulo = document.createElement("h2");
  titulo.textContent = persona.nombre;

  const etiqueta = document.createElement("p");
  etiqueta.className = "etiqueta";
  etiqueta.textContent = "Próxima cita";

  const detalle = document.createElement("p");
  const cita = proximaCita(persona.id);
  if (cita) {
    detalle.className = "proxima-cita";
    detalle.textContent = formatearFecha(cita.fecha) + " · " + cita.especialidad + " · " + cita.lugar;
  } else {
    detalle.className = "sin-cita";
    detalle.textContent = "Sin citas próximas";
  }

  tarjeta.append(titulo, etiqueta, detalle);
  return tarjeta;
}

function mostrarPersonas() {
  const contenedor = document.getElementById("lista-personas");
  contenedor.innerHTML = "";
  personas.forEach(p => contenedor.appendChild(crearTarjeta(p)));
}

mostrarPersonas();