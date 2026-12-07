// MODO DEMO: imita a Supabase guardando todo en localStorage.
// Sirve para probar la app sin configurar nada. Para borrar los datos de prueba:
// abre la consola del navegador y ejecuta  localStorage.removeItem('tigers-demo')

const CLAVE = 'tigers-demo'
const espera = () => new Promise((r) => setTimeout(r, 150))
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))
const enDias = (d, h = 18) => {
  const f = new Date()
  f.setDate(f.getDate() + d)
  f.setHours(h, 0, 0, 0)
  return f.toISOString()
}

function semilla() {
  const j = (nombre, categoria, apoderado, telefono) => ({ id: uid(), nombre, categoria, apoderado, telefono, activo: true })
  const jugadores = [
    j('Agustina Muñoz', 'Sub 13', 'Carolina Pérez', '+56 9 1234 5678'),
    j('Benjamín Rojas', 'Sub 13', 'Pedro Rojas', '987654321'),
    j('Catalina Díaz', 'Sub 13', 'Andrea Fuentes', '+56 9 8765 4321'),
    j('Diego Soto', 'Sub 13', 'Marcela Soto', null),
    j('Emilia Vargas', 'Sub 9', 'Jorge Vargas', '+56 9 5555 1111'),
    j('Felipe Herrera', 'Sub 9', 'Daniela Herrera', '+56 9 4444 2222'),
    j('Gaspar Contreras', 'Sub 9', 'Paula Contreras', '+56 9 3333 3333'),
    j('Isidora Reyes', 'Escuelita', 'Camila Reyes', '+56 9 2222 4444'),
  ]
  const torneo = {
    id: uid(), titulo: 'Torneo Regional Metropolitano', tipo: 'Competencia', categoria: 'Sub 13',
    fecha: enDias(12, 10), fecha_limite: enDias(7, 23), lugar: 'Polideportivo Maipú',
    descripcion: 'Llegar 45 minutos antes con uniforme completo y patines revisados.\nHabrá transporte desde la cancha a las 8:30.',
    monto: 5000, abierta: true, creado: new Date().toISOString(),
  }
  const amistoso = {
    id: uid(), titulo: 'Amistoso vs. Halcones', tipo: 'Partido amistoso', categoria: 'Sub 9',
    fecha: enDias(5, 11), fecha_limite: null, lugar: 'Cancha de Patinaje Parque Amengual, Pudahuel',
    descripcion: 'Partido de práctica. Traer colación.', monto: null, abierta: true, creado: new Date().toISOString(),
  }
  const r = (conv, jug, asiste, extra = {}) => ({
    convocatoria_id: conv.id, jugador_id: jug.id, asiste, comentario: null,
    pago_informado: false, pago_confirmado: false, actualizado: new Date().toISOString(), ...extra,
  })
  const respuestas = [
    r(torneo, jugadores[0], true, { pago_informado: true, pago_confirmado: true }),
    r(torneo, jugadores[1], true, { pago_informado: true, comentario: 'Llega con su tía' }),
    r(torneo, jugadores[2], false, { comentario: 'Está de viaje ese fin de semana' }),
    r(amistoso, jugadores[4], true),
  ]
  return { jugadores, convocatorias: [torneo, amistoso], respuestas, sesion: null }
}

function leer() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE))
    if (d) return d
  } catch { /* sin almacenamiento: se usa memoria */ }
  const d = semilla()
  guardar(d)
  return d
}
let memoria = null
function guardar(d) {
  memoria = d
  try { localStorage.setItem(CLAVE, JSON.stringify(d)) } catch { /* ignorar */ }
}
const datos = () => memoria || leer()

const convocadosDe = (d, c) => d.jugadores.filter((j) => j.activo && (!c.categoria || j.categoria === c.categoria))

export const demoApi = {
  async convocatoriasAbiertas() {
    await espera()
    return datos().convocatorias.filter((c) => c.abierta).sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''))
  },
  async convocatoria(id) {
    await espera()
    return datos().convocatorias.find((c) => c.id === id) || null
  },
  async jugadoresConvocados(convId) {
    await espera()
    const d = datos()
    const c = d.convocatorias.find((x) => x.id === convId)
    if (!c) return []
    return convocadosDe(d, c)
      .map((j) => ({ id: j.id, nombre: j.nombre, respondio: d.respuestas.some((r) => r.convocatoria_id === convId && r.jugador_id === j.id) }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
  },
  async responder({ convId, jugadorId, asiste, comentario, pago }) {
    await espera()
    const d = datos()
    const c = d.convocatorias.find((x) => x.id === convId)
    if (!c) throw new Error('La convocatoria no existe')
    if (!c.abierta) throw new Error('La convocatoria ya está cerrada')
    if (c.fecha_limite && new Date() > new Date(c.fecha_limite)) throw new Error('El plazo para confirmar ya venció')
    if (!convocadosDe(d, c).some((j) => j.id === jugadorId)) throw new Error('Este jugador no está en esta convocatoria')
    const previa = d.respuestas.find((r) => r.convocatoria_id === convId && r.jugador_id === jugadorId)
    const fila = {
      convocatoria_id: convId, jugador_id: jugadorId, asiste,
      comentario: (comentario || '').trim().slice(0, 300) || null,
      pago_informado: !!pago || !!previa?.pago_informado, pago_confirmado: previa?.pago_confirmado || false,
      actualizado: new Date().toISOString(),
    }
    d.respuestas = d.respuestas.filter((r) => r !== previa).concat(fila)
    guardar(d)
  },

  async sesion() { return datos().sesion },
  async entrar(email) {
    await espera()
    const d = datos()
    d.sesion = { email: email || 'demo@tigers.cl' }
    guardar(d)
  },
  async salir() {
    const d = datos()
    d.sesion = null
    guardar(d)
  },
  async esAdmin() { return true },

  async cargarTodo() {
    await espera()
    const d = datos()
    return {
      jugadores: [...d.jugadores].sort((a, b) => a.nombre.localeCompare(b.nombre)),
      convocatorias: [...d.convocatorias].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')),
      respuestas: [...d.respuestas],
    }
  },
  async crearConvocatoria(fila) {
    const d = datos()
    const nueva = { id: uid(), abierta: true, creado: new Date().toISOString(), ...fila }
    d.convocatorias.push(nueva)
    guardar(d)
    return nueva
  },
  async actualizarConvocatoria(id, cambios) {
    const d = datos()
    d.convocatorias = d.convocatorias.map((c) => (c.id === id ? { ...c, ...cambios } : c))
    guardar(d)
  },
  async eliminarConvocatoria(id) {
    const d = datos()
    d.convocatorias = d.convocatorias.filter((c) => c.id !== id)
    d.respuestas = d.respuestas.filter((r) => r.convocatoria_id !== id)
    guardar(d)
  },
  async guardarJugador(fila, id) {
    const d = datos()
    if (id) d.jugadores = d.jugadores.map((j) => (j.id === id ? { ...j, ...fila } : j))
    else d.jugadores.push({ id: uid(), activo: true, ...fila })
    guardar(d)
  },
  async actualizarRespuesta(convId, jugadorId, cambios) {
    const d = datos()
    d.respuestas = d.respuestas.map((r) =>
      r.convocatoria_id === convId && r.jugador_id === jugadorId ? { ...r, ...cambios } : r)
    guardar(d)
  },
}
