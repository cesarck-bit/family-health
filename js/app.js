

const PESTANAS = ["Resumen", "Citas", "Medicamentos", "Diagnósticos"];
let pestanaActiva = "Resumen";

// ---------- Utilidades ----------
function el(tag, clase, texto) {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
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
  document.getElementById("titulo").textContent = "Salud Familia";
  document.getElementById("btn-volver").hidden = true;
  document.getElementById("vista-persona").hidden = true;
  document.getElementById("vista-inicio").hidden = false;

  const contenedor = document.getElementById("lista-personas");
  contenedor.innerHTML = "";
  personas.forEach(p => contenedor.appendChild(crearTarjeta(p)));
}

// ---------- Vista persona ----------
function contenidoResumen(persona) {
  const frag = document.createDocumentFragment();

  const datos = el("div", "bloque");
  datos.append(el("h3", "", "Datos básicos"));
  datos.append(
    dato("Fecha de nacimiento", formatearSoloFecha(persona.fechaNacimiento) + " (" + calcularEdad(persona.fechaNacimiento) + " años)"),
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

  frag.append(datos, alergias, diag);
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
  contenido.append(pestanaActiva === "Resumen" ? contenidoResumen(persona) : contenidoPendiente(pestanaActiva));
}

function mostrarPersona(id) {
  const persona = personas.find(p => p.id === id);
  if (!persona) { location.hash = ""; return; }

  pestanaActiva = "Resumen";
  document.getElementById("titulo").textContent = persona.nombre;
  document.getElementById("btn-volver").hidden = false;
  document.getElementById("vista-inicio").hidden = true;
  document.getElementById("vista-persona").hidden = false;
  mostrarPestana(persona);
}

// ---------- Navegación ----------
function navegar() {
  const partes = location.hash.slice(1).split("/");
  if (partes[0] === "persona" && partes[1]) {
    mostrarPersona(Number(partes[1]));
  } else {
    mostrarInicio();
  }
}

document.getElementById("btn-volver").addEventListener("click", () => { location.hash = ""; });
window.addEventListener("hashchange", navegar);
navegar();



