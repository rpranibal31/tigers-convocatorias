import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CLUB } from '../config'
import { api } from '../lib/api'
import { fmtFecha, fmtPesos } from '../lib/formato'
import { Aviso, Cargando, Contenedor } from '../components/ui'

const recordar = (k, v) => { try { localStorage.setItem(k, v) } catch { /* sin almacenamiento */ } }
const recordado = (k) => { try { return localStorage.getItem(k) } catch { return null } }

export default function Responder() {
  const { id } = useParams()
  const [conv, setConv] = useState(undefined)
  const [jugadores, setJugadores] = useState([])
  const [error, setError] = useState(null)

  const [jugadorId, setJugadorId] = useState('')
  const [asiste, setAsiste] = useState(null)
  const [comentario, setComentario] = useState('')
  const [pago, setPago] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const cargarJugadores = useCallback(async () => {
    const lista = await api.jugadoresConvocados(id)
    setJugadores(lista)
    return lista
  }, [id])

  useEffect(() => {
    ;(async () => {
      try {
        const c = await api.convocatoria(id)
        setConv(c)
        if (!c) return
        const lista = await cargarJugadores()
        const previo = recordado('tigers-jugador')
        if (previo && lista.some((j) => j.id === previo)) setJugadorId(previo)
      } catch (e) {
        setError(e.message)
      }
    })()
  }, [id, cargarJugadores])

  // Al cambiar de jugador (ej: hermanos) se limpia el formulario
  function cambiarJugador(nuevo) {
    setJugadorId(nuevo)
    setAsiste(null)
    setComentario('')
    setPago(false)
    setResultado(null)
  }

  async function enviar() {
    setEnviando(true)
    setResultado(null)
    try {
      await api.responder({ convId: id, jugadorId, asiste, comentario, pago: asiste && pago })
      recordar('tigers-jugador', jugadorId)
      const nombre = jugadores.find((j) => j.id === jugadorId)?.nombre
      setResultado({
        tipo: 'ok',
        texto: asiste
          ? `¡Listo! Quedó registrado que ${nombre} participa. 🐯`
          : `Listo, quedó registrado que ${nombre} no participa. Gracias por avisar.`,
      })
      await cargarJugadores()
    } catch (e) {
      setResultado({ tipo: 'error', texto: 'No se pudo guardar: ' + e.message })
    } finally {
      setEnviando(false)
    }
  }

  if (error) return <Contenedor><Aviso tipo="error">{error}</Aviso></Contenedor>
  if (conv === undefined) return <Contenedor><Cargando /></Contenedor>
  if (conv === null)
    return (
      <Contenedor>
        <Aviso tipo="error">No encontramos esta convocatoria. Revisa el link.</Aviso>
        <Link to="/convocatorias" className="btn-borde">Ver convocatorias abiertas</Link>
      </Contenedor>
    )

  const respondieron = jugadores.filter((j) => j.respondio).length
  const vencida = conv.fecha_limite && new Date(conv.fecha_limite) < new Date()
  const cerrada = !conv.abierta || vencida

  return (
    <Contenedor>
      <Link to="/convocatorias" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted hover:text-white">← Convocatorias</Link>

      {/* ---- Información ---- */}
      <section className="mt-6">
        <p className="eyebrow">{conv.tipo} · {conv.categoria || 'Todas las categorías'}</p>
        <h1 className="titulo mt-4 text-[clamp(44px,9vw,76px)]">{conv.titulo}<span className="text-tiger">.</span></h1>

        <dl className="mt-6 grid gap-3 text-[15px] sm:grid-cols-2">
          {conv.fecha && <Dato titulo="Cuándo"><span>{fmtFecha(conv.fecha)}</span></Dato>}
          {conv.lugar && <Dato titulo="Dónde">{conv.lugar}</Dato>}
          {conv.monto > 0 && <Dato titulo="Cuota">{fmtPesos(conv.monto)}</Dato>}
          {conv.fecha_limite && <Dato titulo="Confirmar antes del"><span>{fmtFecha(conv.fecha_limite)}</span></Dato>}
        </dl>
        {conv.descripcion && <p className="mt-5 whitespace-pre-line leading-relaxed text-[#c9c8c3]">{conv.descripcion}</p>}

        <div className="mt-6">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-tiger transition-all" style={{ width: jugadores.length ? `${(respondieron / jugadores.length) * 100}%` : 0 }} />
          </div>
          <p className="mt-2 text-xs text-muted">{respondieron} de {jugadores.length} jugadores han respondido</p>
        </div>
      </section>

      {/* ---- Formulario ---- */}
      <section className="tarjeta mt-8">
        {cerrada ? (
          <Aviso>Esta convocatoria ya no recibe respuestas. Si necesitas cambiar algo, escríbele al entrenador.</Aviso>
        ) : (
          <>
            <h2 className="titulo text-[32px]">Tu respuesta</h2>

            <label className="etiqueta" htmlFor="jugador">¿Quién es tu hijo/a?</label>
            <select id="jugador" className="campo" value={jugadorId} onChange={(e) => cambiarJugador(e.target.value)}>
              <option value="">Selecciona…</option>
              {jugadores.map((j) => (
                <option key={j.id} value={j.id}>{j.nombre}{j.respondio ? ' ✓ ya respondió' : ''}</option>
              ))}
            </select>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Opcion activa={asiste === true} color="ok" onClick={() => setAsiste(true)}>✓ Sí participa</Opcion>
              <Opcion activa={asiste === false} color="no" onClick={() => setAsiste(false)}>✕ No participa</Opcion>
            </div>

            {conv.monto > 0 && asiste !== false && (
              <div className="mt-5 rounded-sm border border-tiger-light/25 bg-tiger/5 p-4 text-sm leading-relaxed">
                <p className="font-bold text-tiger-light">Cuota: {fmtPesos(conv.monto)}</p>
                <p className="mt-1 text-[#c9c8c3]">{CLUB.datosTransferencia}</p>
                <label className="mt-3 flex cursor-pointer items-center gap-3 font-semibold">
                  <input type="checkbox" className="size-5 accent-tiger" checked={pago} onChange={(e) => setPago(e.target.checked)} />
                  Ya transferí la cuota
                </label>
              </div>
            )}

            <label className="etiqueta" htmlFor="comentario">Comentario (opcional)</label>
            <textarea
              id="comentario" className="campo min-h-20" maxLength={300}
              placeholder="Ej: llega más tarde, necesita transporte…"
              value={comentario} onChange={(e) => setComentario(e.target.value)}
            />

            <button type="button" className="btn-primario mt-6 w-full" disabled={!jugadorId || asiste === null || enviando} onClick={enviar}>
              {enviando ? 'Enviando…' : 'Enviar respuesta ↗'}
            </button>

            {resultado && (
              <Aviso tipo={resultado.tipo}>
                {resultado.texto}
                {resultado.tipo === 'ok' && ' Si cambian los planes, vuelve a este link y cambia tu respuesta.'}
              </Aviso>
            )}
          </>
        )}
      </section>
    </Contenedor>
  )
}

function Dato({ titulo, children }) {
  return (
    <div className="border-l-2 border-tiger pl-3">
      <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{titulo}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  )
}

function Opcion({ activa, color, onClick, children }) {
  const activo = color === 'ok' ? 'border-ok bg-ok text-ink' : 'border-no bg-no text-ink'
  const inactivo = color === 'ok' ? 'border-ok/40 text-ok hover:bg-ok/10' : 'border-no/40 text-no hover:bg-no/10'
  return (
    <button type="button" onClick={onClick} aria-pressed={activa}
      className={`btn min-h-16 border-2 text-[13px] ${activa ? activo : inactivo}`}>
      {children}
    </button>
  )
}
