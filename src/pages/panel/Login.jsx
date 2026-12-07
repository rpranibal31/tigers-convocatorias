import { useState } from 'react'
import { api } from '../../lib/api'

export default function Login({ onEntrar, avisar, demo }) {
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setEnviando(true)
    try {
      await api.entrar(email.trim(), clave)
      await onEntrar()
    } catch (e) {
      const credenciales = /invalid login credentials/i.test(e.message)
      avisar(credenciales ? 'Correo o contraseña incorrectos.' : 'No se pudo entrar: ' + e.message, 'error')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={entrar} className="tarjeta max-w-md">
      <h2 className="titulo text-[30px]">Entrar</h2>
      {demo && <p className="mt-2 text-sm text-gold">Modo demo: escribe cualquier correo y contraseña.</p>}
      <label className="etiqueta" htmlFor="email">Correo</label>
      <input id="email" type="email" autoComplete="username" className="campo" value={email} onChange={(e) => setEmail(e.target.value)} required={!demo} />
      <label className="etiqueta" htmlFor="clave">Contraseña</label>
      <input id="clave" type="password" autoComplete="current-password" className="campo" value={clave} onChange={(e) => setClave(e.target.value)} required={!demo} />
      <button type="submit" className="btn-primario mt-6 w-full" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar ↗'}</button>
    </form>
  )
}
