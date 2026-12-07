// =====================================================================
//  Capa de datos. Todas las pantallas usan SOLO estas funciones.
//  - Con .env configurado -> usa Supabase.
//  - Sin .env             -> MODO DEMO (datos de prueba en el navegador).
// =====================================================================
import { createClient } from '@supabase/supabase-js'
import { demoApi } from './demo'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const MODO_DEMO = !url || !key

const db = MODO_DEMO ? null : createClient(url, key)

/** Lanza el error de Supabase con un mensaje legible */
const ok = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

const supabaseApi = {
  // ---------- público (apoderados) ----------
  async convocatoriasAbiertas() {
    return ok(await db.from('convocatorias').select('*').eq('abierta', true).order('fecha', { ascending: true }))
  },
  async convocatoria(id) {
    return ok(await db.from('convocatorias').select('*').eq('id', id).maybeSingle())
  },
  async jugadoresConvocados(convId) {
    return ok(await db.rpc('jugadores_convocados', { p_conv: convId }))
  },
  async responder({ convId, jugadorId, asiste, comentario, pago }) {
    return ok(await db.rpc('responder', {
      p_conv: convId, p_jugador: jugadorId, p_asiste: asiste, p_comentario: comentario, p_pago: pago,
    }))
  },

  // ---------- sesión ----------
  async sesion() {
    const { data } = await db.auth.getSession()
    return data.session
  },
  async entrar(email, clave) {
    ok(await db.auth.signInWithPassword({ email, password: clave }))
  },
  async salir() {
    await db.auth.signOut()
  },
  async esAdmin() {
    const data = ok(await db.from('admins').select('email'))
    return data.length > 0
  },

  // ---------- panel ----------
  async cargarTodo() {
    const [jugadores, convocatorias, respuestas] = await Promise.all([
      db.from('jugadores').select('*').order('nombre'),
      db.from('convocatorias').select('*').order('fecha', { ascending: false, nullsFirst: true }),
      db.from('respuestas').select('*'),
    ])
    return { jugadores: ok(jugadores), convocatorias: ok(convocatorias), respuestas: ok(respuestas) }
  },
  async crearConvocatoria(fila) {
    return ok(await db.from('convocatorias').insert(fila).select().single())
  },
  async actualizarConvocatoria(id, cambios) {
    ok(await db.from('convocatorias').update(cambios).eq('id', id))
  },
  async eliminarConvocatoria(id) {
    ok(await db.from('convocatorias').delete().eq('id', id))
  },
  async guardarJugador(fila, id) {
    ok(id ? await db.from('jugadores').update(fila).eq('id', id) : await db.from('jugadores').insert(fila))
  },
  async actualizarRespuesta(convId, jugadorId, cambios) {
    ok(await db.from('respuestas').update(cambios).eq('convocatoria_id', convId).eq('jugador_id', jugadorId))
  },
}

export const api = MODO_DEMO ? demoApi : supabaseApi
