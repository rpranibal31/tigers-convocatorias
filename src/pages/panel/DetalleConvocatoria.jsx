import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../lib/api'
import {
  convocados, fmtFecha, fmtPesos, linkConvocatoria, mensajeAnuncio, mensajeRecordatorio, telWa, waLink,
} from '../../lib/formato'
import { Conteos } from '../../components/ui'
import { resumen } from './ConvocatoriasAdmin'

export default function DetalleConvocatoria({ datos, recargar, avisar }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const c = datos.convocatorias.find((x) => x.id === id)

  if (!c) {
    return (
      <div className="tarjeta">
        <p>Esta convocatoria no existe o fue eliminada.</p>
        <Link to="/panel" className="btn-borde btn-chico mt-4">← Volver</Link>
      </div>
    )
  }

  const s = resumen(c, datos)
  const rs = new Map(datos.respuestas.filter((r) => r.convocatoria_id === id).map((r) => [r.jugador_id, r]))
  const lista = convocados(c, datos.jugadores)
  const pendientes = lista.filter((j) => !rs.has(j.id))
  const van = lista.filter((j) => rs.get(j.id)?.asiste)
  const noVan = lista.filter((j) => rs.has(j.id) && !rs.get(j.id).asiste)
  const recaudado = c.monto ? van.filter((j) => rs.get(j.id).pago_confirmado).length * c.monto : 0

  async function accion(fn, okMsg) {
    try {
      await fn()
      await recargar()
      if (okMsg) avisar(okMsg)
      return true
    } catch (e) {
      avisar(e.message, 'error')
      return false
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensajeAnuncio(c))
      avisar('Mensaje copiado. Pégalo en el grupo de WhatsApp.')
    } catch {
      window.prompt('Copia este texto:', mensajeAnuncio(c))
    }
  }

  async function eliminar() {
    if (!window.confirm(`¿Eliminar "${c.titulo}" y todas sus respuestas? No se puede deshacer.`)) return
    if (await accion(() => api.eliminarConvocatoria(c.id), 'Convocatoria eliminada.')) navigate('/panel')
  }

  return (
    <>
      <Link to="/panel" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted hover:text-white">← Todas las convocatorias</Link>

      <section className="tarjeta mt-4">
        <div className="flex flex-wrap gap-1.5">
          <span className="chip-base">{c.tipo}</span>
          <span className="chip-base">{c.categoria || 'Todas'}</span>
          {c.abierta ? <span className="chip-ok">Abierta</span> : <span className="chip-no">Cerrada</span>}
        </div>
        <h2 className="titulo mt-3 text-[clamp(36px,6vw,52px)]">{c.titulo}<span className="text-tiger">.</span></h2>
        <div className="mt-2 space-y-1 text-sm text-muted">
          <p >📅 {fmtFecha(c.fecha) || 'Sin fecha'}{c.lugar && <span className="normal-case"> · 📍 {c.lugar}</span>}</p>
          {c.fecha_limite && <p>⏰ Confirmar hasta <span>{fmtFecha(c.fecha_limite, true)}</span></p>}
          {c.monto > 0 && <p>💰 Cuota {fmtPesos(c.monto)} · Recaudado confirmado: <b className="text-tiger-light">{fmtPesos(recaudado)}</b></p>}
        </div>

        <Conteos si={s.si} no={s.no} pend={s.pend} />

        <div className="grid gap-2 sm:grid-cols-2">
          <a className="btn-wa" target="_blank" rel="noopener noreferrer" href={waLink('', mensajeAnuncio(c))}>Enviar al grupo de WhatsApp</a>
          <button type="button" className="btn-borde" onClick={copiar}>Copiar mensaje</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className="btn-borde btn-chico"
            onClick={() => accion(() => api.actualizarConvocatoria(c.id, { abierta: !c.abierta }), c.abierta ? 'Respuestas cerradas.' : 'Convocatoria reabierta.')}>
            {c.abierta ? 'Cerrar respuestas' : 'Reabrir'}
          </button>
          <a className="btn-borde btn-chico" target="_blank" rel="noopener noreferrer" href={linkConvocatoria(c.id)}>Ver como apoderado ↗</a>
          <button type="button" className="btn btn-chico border border-no/40 text-no hover:bg-no/10" onClick={eliminar}>Eliminar</button>
        </div>
      </section>

      <Bloque titulo="Sin responder" cantidad={pendientes.length} color="text-gold"
        ayuda={pendientes.length ? 'Toca "Recordar" para mandarle un WhatsApp a ese apoderado.' : '¡Todos respondieron! 🐯'}>
        {pendientes.map((j) => {
          const tel = telWa(j.telefono)
          return (
            <Fila key={j.id} j={j}>
              {tel
                ? <a className="btn-wa btn-chico" target="_blank" rel="noopener noreferrer" href={waLink(tel, mensajeRecordatorio(c, j))}>Recordar</a>
                : <span className="text-xs text-stone">sin teléfono</span>}
            </Fila>
          )
        })}
      </Bloque>

      <Bloque titulo="Van" cantidad={van.length} color="text-ok">
        {van.map((j) => {
          const r = rs.get(j.id)
          return (
            <Fila key={j.id} j={j} comentario={r.comentario}>
              {c.monto > 0 ? (
                <div className="flex flex-col items-end gap-1.5">
                  {r.pago_confirmado ? <span className="chip-ok">Pagado</span>
                    : r.pago_informado ? <span className="chip-pend">Dice que pagó</span>
                    : <span className="chip-no">Debe cuota</span>}
                  <button type="button" className="btn-borde btn-chico"
                    onClick={() => accion(() => api.actualizarRespuesta(c.id, j.id, { pago_confirmado: !r.pago_confirmado }))}>
                    {r.pago_confirmado ? 'Desmarcar' : 'Confirmar pago'}
                  </button>
                </div>
              ) : null}
            </Fila>
          )
        })}
      </Bloque>

      <Bloque titulo="No van" cantidad={noVan.length} color="text-no">
        {noVan.map((j) => <Fila key={j.id} j={j} comentario={rs.get(j.id).comentario} />)}
      </Bloque>
    </>
  )
}

function Bloque({ titulo, cantidad, color, ayuda, children }) {
  return (
    <section className="tarjeta mt-4">
      <h3 className="titulo text-[26px]">{titulo} <span className={color}>({cantidad})</span></h3>
      {ayuda && <p className="mt-1 text-sm text-muted">{ayuda}</p>}
      {cantidad === 0 && !ayuda && <p className="mt-1 text-sm text-stone">Nadie aún.</p>}
      <ul className="mt-2 divide-y divide-white/10">{children}</ul>
    </section>
  )
}

function Fila({ j, comentario, children }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-semibold">{j.nombre}</p>
        <p className="text-xs text-muted">{j.categoria}{j.apoderado && ` · ${j.apoderado}`}</p>
        {comentario && <p className="mt-1 text-xs text-tiger-light">💬 {comentario}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </li>
  )
}
