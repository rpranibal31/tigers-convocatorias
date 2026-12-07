// Piezas pequeñas reutilizables

export function Contenedor({ children, className = '' }) {
  return <div className={`mx-auto w-[min(760px,100%-32px)] py-10 md:py-16 ${className}`}>{children}</div>
}

export function Encabezado({ eyebrow, titulo, children }) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="titulo mt-4 text-[clamp(44px,9vw,80px)]">{titulo}</h1>
      {children && <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-muted">{children}</p>}
    </div>
  )
}

export function Aviso({ tipo = 'info', children }) {
  const estilos = {
    info: 'border-white/10 bg-white/[0.03] text-cream',
    ok: 'border-ok/30 bg-ok/10 text-[#9be9a8]',
    error: 'border-no/30 bg-no/10 text-[#ffb3ae]',
  }
  return <div className={`my-4 rounded-sm border px-4 py-3 text-[14px] leading-relaxed ${estilos[tipo]}`}>{children}</div>
}

export function Cargando() {
  return <p className="eyebrow animate-pulse py-10">Cargando…</p>
}

export function Conteos({ si, no, pend }) {
  const caja = 'rounded-sm bg-ink py-3 text-center'
  const num = 'titulo block text-[40px] leading-none'
  const lbl = 'mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-muted'
  return (
    <div className="my-5 grid grid-cols-3 gap-2">
      <div className={caja}><b className={`${num} text-ok`}>{si}</b><span className={lbl}>Van</span></div>
      <div className={caja}><b className={`${num} text-no`}>{no}</b><span className={lbl}>No van</span></div>
      <div className={caja}><b className={`${num} text-gold`}>{pend}</b><span className={lbl}>Sin responder</span></div>
    </div>
  )
}
