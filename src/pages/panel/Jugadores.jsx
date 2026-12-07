import { useState } from 'react'
import { CLUB } from '../../config'
import { api } from '../../lib/api'
import { telWa } from '../../lib/formato'

const VACIO = { nombre: '', categoria: '', apoderado: '', telefono: '' }

export default function Jugadores({ datos, recargar, avisar }) {
  const [form, setForm] = useState(VACIO)
  const [editando, setEditando] = useState(null) // jugador en edición o null
  const [guardando, setGuardando] = useState(false)
  const campo = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

  function editar(j) {
    setEditando(j)
    setForm({ nombre: j.nombre, categoria: j.categoria || '', apoderado: j.apoderado || '', telefono: j.telefono || '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  function cancelar() {
    setEditando(null)
    setForm(VACIO)
  }

  async function guardar() {
    if (!form.nombre.trim()) return avisar('Falta el nombre del jugador.', 'error')
    setGuardando(true)
    try {
      await api.guardarJugador({
        nombre: form.nombre.trim(),
        categoria: form.categoria || null,
        apoderado: form.apoderado.trim() || null,
        telefono: form.telefono.trim() || null,
      }, editando?.id)
      avisar(editando ? 'Jugador actualizado.' : 'Jugador agregado.')
      cancelar()
      await recargar()
    } catch (e) {
      avisar('No se pudo guardar: ' + e.message, 'error')
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarActivo() {
    try {
      await api.guardarJugador({ activo: !editando.activo }, editando.id)
      cancelar()
      await recargar()
    } catch (e) {
      avisar(e.message, 'error')
    }
  }

  // Agrupar por categoría, en el orden del config
  const grupos = {}
  datos.jugadores.forEach((j) => (grupos[j.categoria || 'Sin categoría'] ??= []).push(j))
  const orden = [...CLUB.categorias, ...Object.keys(grupos).filter((k) => !CLUB.categorias.includes(k))].filter((k) => grupos[k])

  return (
    <>
      <div className="tarjeta mb-5">
        <h2 className="titulo text-[26px]">{editando ? 'Editar jugador' : '+ Agregar jugador'}</h2>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <div>
            <label className="etiqueta" htmlFor="j-nombre">Nombre del jugador/a</label>
            <input id="j-nombre" className="campo" {...campo('nombre')} />
          </div>
          <div>
            <label className="etiqueta" htmlFor="j-cat">Categoría</label>
            <select id="j-cat" className="campo" {...campo('categoria')}>
              <option value="">Sin categoría</option>
              {CLUB.categorias.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="etiqueta" htmlFor="j-apod">Apoderado/a</label>
            <input id="j-apod" className="campo" {...campo('apoderado')} />
          </div>
          <div>
            <label className="etiqueta" htmlFor="j-tel">WhatsApp del apoderado</label>
            <input id="j-tel" type="tel" className="campo" placeholder="+56 9 1234 5678" {...campo('telefono')} />
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="btn-primario" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
          {editando && (
            <>
              <button type="button" className="btn-borde" onClick={cancelar}>Cancelar</button>
              <button type="button" className="btn-borde" onClick={cambiarActivo}>{editando.activo ? 'Marcar inactivo' : 'Reactivar'}</button>
            </>
          )}
        </div>
      </div>

      {datos.jugadores.length === 0 && <p className="text-muted">Agrega a los jugadores con el WhatsApp de su apoderado.</p>}

      {orden.map((cat) => (
        <section key={cat} className="tarjeta mb-4">
          <h3 className="titulo text-[26px]">{cat} <span className="text-tiger">({grupos[cat].filter((j) => j.activo).length})</span></h3>
          <ul className="mt-2 divide-y divide-white/10">
            {grupos[cat].map((j) => (
              <li key={j.id} className={`flex items-center justify-between gap-3 py-3 ${j.activo ? '' : 'opacity-45'}`}>
                <div className="min-w-0">
                  <p className="font-semibold">{j.nombre}{!j.activo && ' (inactivo)'}</p>
                  <p className="text-xs text-muted">
                    {j.apoderado || 'Sin apoderado'} · {j.telefono || 'sin teléfono'}
                    {j.telefono && !telWa(j.telefono) && <span className="text-gold"> ⚠ revisar número</span>}
                  </p>
                </div>
                <button type="button" className="btn-borde btn-chico shrink-0" onClick={() => editar(j)}>Editar</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
