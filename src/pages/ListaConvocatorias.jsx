import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { fmtFecha } from '../lib/formato'
import { Aviso, Cargando, Contenedor, Encabezado } from '../components/ui'

export default function ListaConvocatorias() {
  const [lista, setLista] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.convocatoriasAbiertas().then(setLista).catch((e) => setError(e.message))
  }, [])

  return (
    <Contenedor>
      <Encabezado eyebrow="Manada Tigers" titulo={<>Convoca&shy;torias<span className="text-tiger">.</span></>}>
        Revisa las competencias y actividades abiertas y confirma si tu hijo o hija participa.
      </Encabezado>

      {error && <Aviso tipo="error">No se pudieron cargar las convocatorias: {error}</Aviso>}
      {!lista && !error && <Cargando />}
      {lista?.length === 0 && <Aviso>No hay convocatorias abiertas por ahora.</Aviso>}

      <div className="grid gap-3">
        {lista?.map((c) => (
          <Link
            key={c.id}
            to={`/convocatorias/${c.id}`}
            className="tarjeta group flex items-center justify-between gap-4 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-tiger/60"
          >
            <div>
              <div className="flex flex-wrap gap-1.5">
                <span className="chip-base">{c.tipo}</span>
                <span className="chip-base">{c.categoria || 'Todas'}</span>
              </div>
              <h2 className="titulo mt-3 text-[30px]">{c.titulo}</h2>
              <p className="mt-1 text-sm text-muted">{fmtFecha(c.fecha)}</p>
            </div>
            <span className="text-2xl text-tiger transition-transform group-hover:translate-x-1">→</span>
          </Link>
        ))}
      </div>
    </Contenedor>
  )
}
