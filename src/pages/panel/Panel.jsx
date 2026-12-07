import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { api, MODO_DEMO } from '../../lib/api'
import { Aviso, Cargando } from '../../components/ui'
import Login from './Login'
import ConvocatoriasAdmin from './ConvocatoriasAdmin'
import DetalleConvocatoria from './DetalleConvocatoria'
import Jugadores from './Jugadores'

export default function Panel() {
  const [estado, setEstado] = useState('cargando') // cargando | login | listo
  const [datos, setDatos] = useState({ jugadores: [], convocatorias: [], respuestas: [] })
  const [mensaje, setMensaje] = useState(null)
  const temporizador = useRef(null)

  /** Muestra un aviso temporal arriba del panel */
  const avisar = useCallback((texto, tipo = 'ok') => {
    setMensaje({ texto, tipo })
    window.scrollTo({ top: 0, behavior: 'smooth' })
    clearTimeout(temporizador.current) // que un aviso viejo no borre uno nuevo
    temporizador.current = setTimeout(() => setMensaje(null), 4000)
  }, [])

  const recargar = useCallback(async () => {
    try {
      setDatos(await api.cargarTodo())
    } catch (e) {
      avisar('Error al cargar datos: ' + e.message, 'error')
    }
  }, [avisar])

  const iniciar = useCallback(async () => {
    try {
      const sesion = await api.sesion()
      if (!sesion) return setEstado('login')
      if (!(await api.esAdmin())) {
        await api.salir()
        setEstado('login')
        return avisar('Este correo no tiene permiso de administrador. Agrégalo a la tabla "admins" en Supabase.', 'error')
      }
    } catch (e) {
      setEstado('login')
      return avisar(e.message, 'error')
    }
    await recargar()
    setEstado('listo')
  }, [recargar, avisar])

  useEffect(() => { iniciar() }, [iniciar])
  useEffect(() => () => clearTimeout(temporizador.current), [])

  async function salir() {
    await api.salir()
    setEstado('login')
  }

  const tab = ({ isActive }) =>
    `btn btn-chico border ${isActive ? 'border-tiger bg-tiger text-white' : 'border-white/20 text-[#c9c8c3] hover:border-white/50'}`

  const props = { datos, recargar, avisar }

  return (
    <div className="mx-auto w-[min(900px,100%-32px)] py-8 md:py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Solo cuerpo técnico</p>
          <h1 className="titulo mt-3 text-[clamp(44px,8vw,72px)]">Panel<span className="text-tiger">.</span></h1>
        </div>
        {estado === 'listo' && (
          <button type="button" onClick={salir} className="btn-borde btn-chico">Cerrar sesión</button>
        )}
      </div>

      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}

      {estado === 'cargando' && <Cargando />}
      {estado === 'login' && <Login onEntrar={iniciar} avisar={avisar} demo={MODO_DEMO} />}

      {estado === 'listo' && (
        <>
          <nav className="mb-6 flex gap-2">
            <NavLink to="/panel" end className={tab}>Convocatorias</NavLink>
            <NavLink to="/panel/jugadores" className={tab}>Jugadores ({datos.jugadores.filter((j) => j.activo).length})</NavLink>
          </nav>
          <Routes>
            <Route index element={<ConvocatoriasAdmin {...props} />} />
            <Route path="convocatorias/:id" element={<DetalleConvocatoria {...props} />} />
            <Route path="jugadores" element={<Jugadores {...props} />} />
          </Routes>
        </>
      )}
    </div>
  )
}
