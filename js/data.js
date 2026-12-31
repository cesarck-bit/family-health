
// DATOS DE PRUEBA INVENTADOS. Los datos reales irán en Supabase.
const personas = [
  { id: 1, nombre: "Persona Uno", fechaNacimiento: "1990-05-10", cedula: "1-1111-1111", ebais: "EBAIS de prueba", alergias: "" },
  { id: 2, nombre: "Persona Dos", fechaNacimiento: "1960-03-22", cedula: "2-2222-2222", ebais: "EBAIS de prueba", alergias: "Penicilina" },
  { id: 3, nombre: "Persona Tres", fechaNacimiento: "1962-11-02", cedula: "3-3333-3333", ebais: "EBAIS de prueba", alergias: "" }
];

const citas = [
  {
    id: 1, personaId: 2, fecha: "2027-01-12T09:30", lugar: "Clínica de prueba", especialidad: "Cardiología",
    medico: "Dr. de prueba", motivo: "Control de rutina", notasAntes: "Llevar la lista de medicamentos",
    estado: "proxima",
    documentos: [
      { nombre: "Referencia", listo: true },
      { nombre: "Cédula", listo: false },
      { nombre: "Exámenes anteriores", listo: false }
    ],
    queDijo: "", cambiosMedicamento: "", siguienteCita: ""
  },
  {
    id: 2, personaId: 2, fecha: "2027-02-20T14:00", lugar: "Hospital de prueba", especialidad: "Laboratorio",
    medico: "", motivo: "Exámenes de sangre", notasAntes: "Ir en ayunas",
    estado: "proxima",
    documentos: [{ nombre: "Orden de laboratorio", listo: false }],
    queDijo: "", cambiosMedicamento: "", siguienteCita: ""
  },
  {
    id: 3, personaId: 1, fecha: "2026-11-05T08:00", lugar: "EBAIS de prueba", especialidad: "Medicina general",
    medico: "Dra. de prueba", motivo: "Chequeo general", notasAntes: "",
    estado: "realizada",
    documentos: [{ nombre: "Cédula", listo: true }],
    queDijo: "Todo en orden, control en 6 meses", cambiosMedicamento: "Ninguno", siguienteCita: "2027-05-05T08:00"
  },
  {
    id: 4, personaId: 2, fecha: "2026-09-10T10:00", lugar: "EBAIS de prueba", especialidad: "Medicina general",
    medico: "Dr. de prueba", motivo: "Consulta de seguimiento", notasAntes: "",
    estado: "realizada",
    documentos: [],
    queDijo: "Se mantiene el tratamiento", cambiosMedicamento: "Ninguno", siguienteCita: ""
  }
];

const diagnosticos = [
  { id: 1, personaId: 2, nombre: "Diagnóstico de prueba A", fecha: "2024-06-01", estado: "activo", notas: "" },
  { id: 2, personaId: 2, nombre: "Diagnóstico de prueba B", fecha: "2022-03-15", estado: "controlado", notas: "" }
];