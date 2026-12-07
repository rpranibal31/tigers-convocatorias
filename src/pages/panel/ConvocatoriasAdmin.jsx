import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CLUB } from '../../config'
import { api } from '../../lib/api'
import { aISO, convocados, fmtFecha } from '../../lib/formato'

const VACIO = { titulo: '', tipo: CLUB.tiposConvocatoria[0], categoria: '', fecha: '', fecha_limite: '', lugar: '', monto: '', descripcion: '' }

/** Cuenta respuestas de una convocatoria (solo de jugadores convocados) */
export function resumen(c, datos) {
  const lista = convocados(c, datos.jugadores)
  const ids = new Set(lista.map((j) => j.id))
  const rs = datos.respuestas.filter((r) => r.convocatoria_id === c.id && ids.has(r.jugador_id))
  const si = rs.filter((r) => r.asiste).length
  const no = rs.length - si
  return { total: lista.length, si, no, pend: lista.length - rs.length }
}

export default function ConvocatoriasAdmin({ datos, recargar, avisar }) {
  const [abierto, setAbierto] = useState(datos.convocatorias.length === 0)
  const [form, setForm] = useState(VACIO)
  const [guardando, setGuardando] = useState(false)
  const navigate = useNavigate()
  const campo = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

  async function crear() {
    if (!form.titulo.trim()) return avisar('Ponle un título a la convocatoria.', 'error')
    setGuardando(true)
    try {
      const monto = parseInt(form.monto, 10)
      const nueva = await api.crearConvocatoria({
        titulo: form.titulo.trim(),
        tipo: form.tipo,
        categoria: form.categoria || null,
        fecha: aISO(form.fecha),
        fecha_limite: aISO(form.fecha_limite),
        lugar: form.lugar.trim() || null,
        monto: monto > 0 ? monto : null,
        descripcion: form.descripcion.trim() || null,
      })
      setForm(VACIO)
      setAbierto(false)
      await recargar()
      avisar('Convocatoria creada. Ahora envía el mensaje al grupo de WhatsApp.')
      navigate(`/panel/convocatorias/${nueva.id}`)
    } catch (e) {
      avisar('No se pudo crear: ' + e.message, 'error')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="tarjeta mb-5">
        <button type="button" onClick={() => setAbierto(!abierto)} className="flex w-full cursor-pointer items-center justify-between text-left">
          <span className="titulo text-[26px]">Nueva convocatoria</span>
          <span className="text-tiger">{abierto ? '−' : '+'}</span>
        </button>

        {abierto && (
          <div className="mt-2">
            <label className="etiqueta" htmlFor="n-titulo">Título</label>
            <input id="n-titulo" className="campo" placeholder="Ej: Torneo Regional Metropolitano" {...campo('titulo')} />

            <div className="grid gap-x-3 sm:grid-cols-2">
              <div>
                <label className="etiqueta" htmlFor="n-tipo">Tipo</label>
                <select id="n-tipo" className="campo" {...campo('tipo')}>
                  {CLUB.tiposConvocatoria.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="n-cat">Categoría</label>
                <select id="n-cat" className="campo" {...campo('categoria')}>
                  <option value="">Todas las categorías</option>
                  {CLUB.categorias.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="n-fecha">Fecha y hora</label>
                <input id="n-fecha" type="datetime-local" className="campo" {...campo('fecha')} />
              </div>
              <div>
                <label className="etiqueta" htmlFor="n-limite">Confirmar hasta</label>
                <input id="n-limite" type="datetime-local" className="campo" {...campo('fecha_limite')} />
              </div>
              <div>
                <label className="etiqueta" htmlFor="n-lugar">Lugar</label>
                <input id="n-lugar" className="campo" placeholder="Ej: Polideportivo Maipú" {...campo('lugar')} />
              </div>
              <div>
                <label className="etiqueta" htmlFor="n-monto">Cuota en pesos (opcional)</label>
                <input id="n-monto" type="number" min="0" step="500" inputMode="numeric" className="campo" {...campo('monto')} />
              </div>
            </div>

            <label className="etiqueta" htmlFor="n-desc">Detalles</label>
            <textarea id="n-desc" className="campo min-h-24" placeholder="Hora de llegada, uniforme, transporte…" {...campo('descripcion')} />

            <button type="button" className="btn-primario mt-6 w-full" onClick={crear} disabled={guardando}>
              {guardando ? 'Creando…' : 'Crear convocatoria ↗'}
            </button>
          </div>
        )}
      </div>

      {datos.convocatorias.length === 0 && <p className="text-muted">Aún no hay convocatorias.</p>}

      <div className="grid gap-3">
        {datos.convocatorias.map((c) => {
          const s = resumen(c, datos)
          return (
            <Link key={c.id} to={`/panel/convocatorias/${c.id}`} className="tarjeta block transition-colors hover:border-tiger/60">
              <div className="flex flex-wrap gap-1.5">
                <span className="chip-base">{c.tipo}</span>
                <span className="chip-base">{c.categoria || 'Todas'}</span>
                {!c.abierta && <span className="chip-no">Cerrada</span>}
              </div>
              <h3 className="titulo mt-3 text-[28px]">{c.titulo}</h3>
              <p className="mt-1 text-sm text-muted">{fmtFecha(c.fecha, true) || 'Sin fecha'}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip-ok">✓ {s.si} van</span>
                <span className="chip-no">✕ {s.no} no van</span>
                <span className="chip-pend">⏳ {s.pend} sin responder</span>
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}
