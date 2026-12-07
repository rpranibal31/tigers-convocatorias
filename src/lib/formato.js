import { CLUB } from '../config'

const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1)

export const fmtFecha = (iso, corto = false) =>
  iso
    ? mayuscula(new Date(iso).toLocaleString('es-CL', corto
        ? { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
        : { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))
    : ''

export const fmtPesos = (n) => '$' + Number(n).toLocaleString('es-CL')

/** datetime-local ("2026-12-20T15:00") -> ISO, o null */
export const aISO = (v) => (v ? new Date(v).toISOString() : null)

/** Teléfono chileno -> formato wa.me (569XXXXXXXX). null si no es válido. */
export function telWa(tel) {
  let d = String(tel || '').replace(/\D/g, '')
  if (d.length === 8) d = '569' + d
  else if (d.length === 9 && d.startsWith('9')) d = '56' + d
  return d.length >= 10 ? d : null
}

export const waLink = (tel, texto) => `https://wa.me/${tel || ''}?text=${encodeURIComponent(texto)}`

export const linkConvocatoria = (id) => `${window.location.origin}${import.meta.env.BASE_URL}convocatorias/${id}`

/** Jugadores activos que corresponden a la categoría de la convocatoria */
export const convocados = (conv, jugadores) =>
  jugadores.filter((j) => j.activo && (!conv.categoria || j.categoria === conv.categoria))

export function mensajeAnuncio(c) {
  return [
    `📢 *${c.titulo}*`,
    c.categoria ? `🏑 Categoría: ${c.categoria}` : null,
    c.fecha ? `📅 ${fmtFecha(c.fecha, true)}` : null,
    c.lugar ? `📍 ${c.lugar}` : null,
    c.descripcion ? `\n${c.descripcion}\n` : null,
    c.monto ? `💰 Cuota: ${fmtPesos(c.monto)}` : null,
    c.fecha_limite ? `⏰ Confirmar antes del ${fmtFecha(c.fecha_limite, true)}` : null,
    `\n👉 *Confirma aquí si participa:*\n${linkConvocatoria(c.id)}`,
    `\n🐯 ${CLUB.nombre}`,
  ].filter(Boolean).join('\n')
}

export function mensajeRecordatorio(c, j) {
  const saludo = j.apoderado ? `Hola ${j.apoderado.split(' ')[0]}! 👋` : 'Hola! 👋'
  return (
    `${saludo} Te recordamos confirmar si *${j.nombre}* participa en *${c.titulo}*` +
    (c.fecha ? ` (${fmtFecha(c.fecha, true)})` : '') +
    `.\n\nResponde aquí, toma 10 segundos:\n${linkConvocatoria(c.id)}\n\n¡Gracias! 🐯 ${CLUB.nombre}`
  )
}
